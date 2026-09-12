import time
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from scipy.optimize import milp, LinearConstraint, Bounds
from app.schemas.api_schemas import AssetConfig, DispatchHour

class MicrogridMILPOptimizer:
    """
    Mixed-Integer Linear Programming (MILP) Microgrid Dispatch Optimizer.
    Formulated and solved using SciPy HiGHS backend.
    """

    def __init__(self, assets: AssetConfig):
        self.assets = assets

    def solve(
        self,
        horizon_hours: int,
        forecast_solar: List[float],
        forecast_wind: List[float],
        forecast_demand: List[float],
        critical_demand: List[float],
        flexible_demand: List[float],
        initial_soc: float = 0.65,
        objective_mode: str = "balanced",
        demand_response_enabled: bool = False
    ) -> Dict[str, Any]:
        """
        Solves the MILP dispatch problem over horizon_hours.
        Returns detailed status, metrics, and hourly dispatch schedule.
        """
        T = horizon_hours
        dt = 1.0  # 1 hour step

        # Asset shortcuts
        E_cap = max(10.0, self.assets.battery_capacity_kwh)
        eta_ch = self.assets.battery_charge_efficiency
        eta_dis = self.assets.battery_discharge_efficiency
        P_ch_max = self.assets.battery_max_charge_kw
        P_dis_max = self.assets.battery_max_discharge_kw
        soc_min = self.assets.battery_min_soc
        soc_max = self.assets.battery_max_soc
        soc_res = self.assets.battery_reserve_soc
        P_die_min = self.assets.diesel_min_load_kw
        P_die_max = self.assets.diesel_capacity_kw
        fuel_price = self.assets.diesel_fuel_price_per_liter
        co2_factor = self.assets.diesel_emissions_factor
        kwh_per_liter = max(1.0, self.assets.diesel_kwh_per_liter)

        # Objective weighting according to user-selected mode
        # Base fuel cost per kWh = fuel_price / kwh_per_liter (approx ₹28-35/kWh)
        # CO2 emissions per kWh = co2_factor / kwh_per_liter (approx 0.81 kg CO2/kWh)
        fuel_cost_per_kwh = fuel_price / kwh_per_liter

        if objective_mode == "cost":
            # Strict focus on direct monetary fuel expenditure
            lambda_fuel = 1.0
            lambda_co2 = 0.0
            reserve_penalty = 120.0
            battery_wear_cost = 0.15  # Small battery cycling degradation cost
        elif objective_mode == "carbon":
            # Heavy penalty on carbon emissions
            lambda_fuel = 0.70
            lambda_co2 = 65.0  # ₹65 per kg CO2 avoided
            reserve_penalty = 150.0
            battery_wear_cost = 0.08
        elif objective_mode == "reliability":
            # Maximum reserve protection, zero tolerance for deficits
            lambda_fuel = 0.90
            lambda_co2 = 15.0
            reserve_penalty = 800.0  # High penalty for breaching reserve SOC
            battery_wear_cost = 0.20
            # Also effectively raise reserve target for reliability mode
            soc_res = min(soc_max - 0.05, soc_res + 0.10)
        else:  # balanced
            lambda_fuel = 1.0
            lambda_co2 = 25.0  # Standard carbon price ₹25/kg
            reserve_penalty = 250.0
            battery_wear_cost = 0.12

        # -------------------------------------------------------------
        # Decision Variables Mapping:
        # For each hour t in 0..T-1, we define 10 variables:
        # 0: P_sol[t]
        # 1: P_wind[t]
        # 2: P_ch[t]
        # 3: P_dis[t]
        # 4: P_diesel[t]
        # 5: u_diesel[t]  (binary)
        # 6: P_uns_crit[t]
        # 7: P_uns_flex[t]
        # 8: P_shift[t]
        # 9: s_res[t]
        #
        # Plus T variables for SOC at end of each hour:
        # SOC[t] for t=0..T-1 (representing SOC at t+1)
        #
        # Total decision variables = 10 * T + T = 11 * T
        # -------------------------------------------------------------
        NVARS_PER_HOUR = 10
        OFFSET_SOL = 0
        OFFSET_WIND = 1
        OFFSET_CH = 2
        OFFSET_DIS = 3
        OFFSET_DIESEL = 4
        OFFSET_UDIESEL = 5
        OFFSET_UNS_CRIT = 6
        OFFSET_UNS_FLEX = 7
        OFFSET_SHIFT = 8
        OFFSET_SRES = 9

        BASE_SOC = NVARS_PER_HOUR * T
        TOTAL_VARS = BASE_SOC + T

        def idx(t: int, offset: int) -> int:
            return t * NVARS_PER_HOUR + offset

        def idx_soc(t: int) -> int:
            return BASE_SOC + t

        # Construct Objective Vector c
        c = np.zeros(TOTAL_VARS)
        integrality = np.zeros(TOTAL_VARS)

        for t in range(T):
            # Diesel generation cost + CO2 emissions cost
            c[idx(t, OFFSET_DIESEL)] = (lambda_fuel * fuel_cost_per_kwh) + (lambda_co2 * (co2_factor / kwh_per_liter))
            # Diesel startup/standby fixed hourly cost when on
            c[idx(t, OFFSET_UDIESEL)] = 35.0

            # Battery degradation / throughput cost to prevent useless micro-cycling
            c[idx(t, OFFSET_CH)] = battery_wear_cost
            c[idx(t, OFFSET_DIS)] = battery_wear_cost

            # Penalties for unserved load (extremely high for critical)
            c[idx(t, OFFSET_UNS_CRIT)] = 85000.0
            c[idx(t, OFFSET_UNS_FLEX)] = 4500.0

            # Penalty for dipping into reserve SOC
            c[idx(t, OFFSET_SRES)] = reserve_penalty

            # Binary indicator for diesel
            integrality[idx(t, OFFSET_UDIESEL)] = 1

        # Bounds
        lb = np.zeros(TOTAL_VARS)
        ub = np.zeros(TOTAL_VARS)

        for t in range(T):
            # Solar
            lb[idx(t, OFFSET_SOL)] = 0.0
            ub[idx(t, OFFSET_SOL)] = max(0.0, forecast_solar[t])

            # Wind
            lb[idx(t, OFFSET_WIND)] = 0.0
            ub[idx(t, OFFSET_WIND)] = max(0.0, forecast_wind[t])

            # Battery charge / discharge
            lb[idx(t, OFFSET_CH)] = 0.0
            ub[idx(t, OFFSET_CH)] = P_ch_max

            lb[idx(t, OFFSET_DIS)] = 0.0
            ub[idx(t, OFFSET_DIS)] = P_dis_max

            # Diesel kW and binary on/off
            lb[idx(t, OFFSET_DIESEL)] = 0.0
            ub[idx(t, OFFSET_DIESEL)] = P_die_max

            lb[idx(t, OFFSET_UDIESEL)] = 0.0
            ub[idx(t, OFFSET_UDIESEL)] = 1.0

            # Unserved load
            lb[idx(t, OFFSET_UNS_CRIT)] = 0.0
            ub[idx(t, OFFSET_UNS_CRIT)] = critical_demand[t]

            lb[idx(t, OFFSET_UNS_FLEX)] = 0.0
            ub[idx(t, OFFSET_UNS_FLEX)] = flexible_demand[t]

            # Demand shift
            if demand_response_enabled:
                max_shift = flexible_demand[t] * 0.40
                lb[idx(t, OFFSET_SHIFT)] = -max_shift
                ub[idx(t, OFFSET_SHIFT)] = max_shift
            else:
                lb[idx(t, OFFSET_SHIFT)] = 0.0
                ub[idx(t, OFFSET_SHIFT)] = 0.0

            # Reserve slack
            lb[idx(t, OFFSET_SRES)] = 0.0
            ub[idx(t, OFFSET_SRES)] = 1.0

            # SOC variables
            lb[idx_soc(t)] = soc_min
            ub[idx_soc(t)] = soc_max

        bounds = Bounds(lb, ub)

        # -------------------------------------------------------------
        # Constraints Construction
        # -------------------------------------------------------------
        # We will build rows for:
        # 1. Power Balance: T rows (equality)
        # 2. Battery SOC Dynamic Evolution: T rows (equality)
        # 3. Reserve Constraint: T rows (inequality: SOC[t] + s_res[t] >= soc_res)
        # 4. Diesel Min Generation when ON: T rows (inequality: P_diesel[t] - P_die_min * u[t] >= 0)
        # 5. Diesel Max Generation when ON: T rows (inequality: P_diesel[t] - P_die_max * u[t] <= 0)
        # 6. Demand Response conservation: 1 row (sum(P_shift) = 0) if DR enabled
        # -------------------------------------------------------------
        A_rows = []
        lhs = []
        rhs = []

        # 1. Power Balance for each t:
        # P_sol[t] + P_wind[t] + P_dis[t] + P_diesel[t] + P_uns_crit[t] + P_uns_flex[t] - P_ch[t] - P_shift[t] = P_demand[t]
        for t in range(T):
            row = np.zeros(TOTAL_VARS)
            row[idx(t, OFFSET_SOL)] = 1.0
            row[idx(t, OFFSET_WIND)] = 1.0
            row[idx(t, OFFSET_DIS)] = 1.0
            row[idx(t, OFFSET_DIESEL)] = 1.0
            row[idx(t, OFFSET_UNS_CRIT)] = 1.0
            row[idx(t, OFFSET_UNS_FLEX)] = 1.0
            row[idx(t, OFFSET_CH)] = -1.0
            row[idx(t, OFFSET_SHIFT)] = -1.0
            A_rows.append(row)
            lhs.append(forecast_demand[t])
            rhs.append(forecast_demand[t])

        # 2. Battery SOC Dynamics:
        # SOC[t] - SOC[t-1] - (eta_ch * dt / E_cap) * P_ch[t] + (dt / (eta_dis * E_cap)) * P_dis[t] = 0
        # For t = 0: SOC[0] - (eta_ch * dt / E_cap) * P_ch[0] + (dt / (eta_dis * E_cap)) * P_dis[0] = initial_soc
        ch_coef = (eta_ch * dt) / E_cap
        dis_coef = dt / (eta_dis * E_cap)

        for t in range(T):
            row = np.zeros(TOTAL_VARS)
            row[idx_soc(t)] = 1.0
            if t > 0:
                row[idx_soc(t - 1)] = -1.0
            row[idx(t, OFFSET_CH)] = -ch_coef
            row[idx(t, OFFSET_DIS)] = dis_coef
            A_rows.append(row)
            target = initial_soc if t == 0 else 0.0
            lhs.append(target)
            rhs.append(target)

        # 3. Reserve SOC Soft Constraint:
        # SOC[t] + s_res[t] >= soc_res
        for t in range(T):
            row = np.zeros(TOTAL_VARS)
            row[idx_soc(t)] = 1.0
            row[idx(t, OFFSET_SRES)] = 1.0
            A_rows.append(row)
            lhs.append(soc_res)
            rhs.append(1.0)  # upper bound can be 1.0

        # 4. Diesel Min Operating Limit when ON:
        # P_diesel[t] - P_die_min * u_diesel[t] >= 0
        for t in range(T):
            row = np.zeros(TOTAL_VARS)
            row[idx(t, OFFSET_DIESEL)] = 1.0
            row[idx(t, OFFSET_UDIESEL)] = -P_die_min
            A_rows.append(row)
            lhs.append(0.0)
            rhs.append(np.inf)

        # 5. Diesel Max Operating Limit when ON:
        # P_diesel[t] - P_die_max * u_diesel[t] <= 0
        for t in range(T):
            row = np.zeros(TOTAL_VARS)
            row[idx(t, OFFSET_DIESEL)] = 1.0
            row[idx(t, OFFSET_UDIESEL)] = -P_die_max
            A_rows.append(row)
            lhs.append(-np.inf)
            rhs.append(0.0)

        # 6. Demand Response Conservation:
        if demand_response_enabled:
            row = np.zeros(TOTAL_VARS)
            for t in range(T):
                row[idx(t, OFFSET_SHIFT)] = 1.0
            A_rows.append(row)
            lhs.append(0.0)
            rhs.append(0.0)

        A = np.array(A_rows)
        constraints = LinearConstraint(A, lhs, rhs)

        # Solve MILP using HiGHS
        start_solve_time = time.perf_counter()
        res = milp(
            c=c,
            integrality=integrality,
            bounds=bounds,
            constraints=constraints,
            options={"time_limit": 15.0, "disp": False}
        )
        solve_time_ms = (time.perf_counter() - start_solve_time) * 1000.0

        if not res.success:
            return {
                "success": False,
                "status": "INFEASIBLE" if "infeasible" in res.message.lower() else "SOLVER_ERROR",
                "message": res.message,
                "solve_time_ms": solve_time_ms
            }

        x = res.x

        # Parse schedule
        schedule: List[DispatchHour] = []
        total_diesel_kwh = 0.0
        total_unserved_kwh = 0.0
        total_crit_unserved_kwh = 0.0
        total_renewable_generated_kwh = 0.0
        total_renewable_available_kwh = sum(forecast_solar) + sum(forecast_wind)
        total_demand_kwh = sum(forecast_demand)
        min_soc = 1.0

        for t in range(T):
            p_sol = float(np.round(x[idx(t, OFFSET_SOL)], 1))
            p_wind = float(np.round(x[idx(t, OFFSET_WIND)], 1))
            p_ch = float(np.round(x[idx(t, OFFSET_CH)], 1))
            p_dis = float(np.round(x[idx(t, OFFSET_DIS)], 1))
            p_die = float(np.round(x[idx(t, OFFSET_DIESEL)], 1))
            u_die = bool(np.round(x[idx(t, OFFSET_UDIESEL)]) >= 0.5)
            p_uns_crit = float(np.round(x[idx(t, OFFSET_UNS_CRIT)], 2))
            p_uns_flex = float(np.round(x[idx(t, OFFSET_UNS_FLEX)], 2))
            p_shift = float(np.round(x[idx(t, OFFSET_SHIFT)], 1))
            soc_val = float(np.round(x[idx_soc(t)], 3))

            if soc_val < min_soc:
                min_soc = soc_val

            net_battery = p_dis - p_ch
            step_diesel_liters = p_die / kwh_per_liter
            step_cost = step_diesel_liters * fuel_price + (35.0 if u_die else 0.0)
            step_co2 = step_diesel_liters * co2_factor

            total_diesel_kwh += p_die
            total_unserved_kwh += (p_uns_crit + p_uns_flex)
            total_crit_unserved_kwh += p_uns_crit
            total_renewable_generated_kwh += (p_sol + p_wind)

            schedule.append(DispatchHour(
                hour=t,
                time_label=f"+{t}h",
                timestamp="",  # Populated with ISO string by caller
                solar_kw=p_sol,
                wind_kw=p_wind,
                battery_charge_kw=p_ch,
                battery_discharge_kw=p_dis,
                battery_net_kw=round(net_battery, 1),
                battery_soc=soc_val,
                diesel_kw=p_die,
                diesel_on=u_die,
                demand_kw=forecast_demand[t],
                flexible_shift_kw=p_shift,
                unserved_kw=round(p_uns_crit + p_uns_flex, 2),
                critical_unserved_kw=p_uns_crit,
                cost_step_inr=round(step_cost, 2),
                co2_step_kg=round(step_co2, 2)
            ))

        total_diesel_liters = total_diesel_kwh / kwh_per_liter
        total_cost_inr = total_diesel_liters * fuel_price + sum(35.0 for s in schedule if s.diesel_on)
        total_co2_kg = total_diesel_liters * co2_factor

        renewable_utilization = (
            (total_renewable_generated_kwh / total_renewable_available_kwh * 100.0)
            if total_renewable_available_kwh > 0 else 100.0
        )
        renewable_utilization = min(100.0, max(0.0, renewable_utilization))

        served_demand_kwh = max(0.0, total_demand_kwh - total_unserved_kwh)
        reliability_pct = (served_demand_kwh / total_demand_kwh * 100.0) if total_demand_kwh > 0 else 100.0
        reliability_pct = min(100.0, max(0.0, reliability_pct))

        return {
            "success": True,
            "status": "OPTIMAL",
            "solve_time_ms": round(solve_time_ms, 1),
            "total_cost_inr": round(total_cost_inr, 2),
            "total_co2_kg": round(total_co2_kg, 1),
            "diesel_liters": round(total_diesel_liters, 1),
            "renewable_utilization_pct": round(renewable_utilization, 1),
            "reliability_pct": round(reliability_pct, 2),
            "unserved_energy_kwh": round(total_unserved_kwh, 2),
            "critical_unserved_kwh": round(total_crit_unserved_kwh, 2),
            "min_battery_soc_pct": round(min_soc * 100.0, 1),
            "schedule": schedule
        }
