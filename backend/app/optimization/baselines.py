from typing import List, Dict, Any
from app.schemas.api_schemas import AssetConfig, BaselineMetrics, BaselineComparison

class BaselineSimulator:
    """
    Simulates standard industry heuristic strategies to rigorously benchmark
    the predictive optimization engine.
    """

    @classmethod
    def simulate_diesel_heavy(
        cls,
        assets: AssetConfig,
        forecast_solar: List[float],
        forecast_wind: List[float],
        forecast_demand: List[float],
        initial_soc: float = 0.65
    ) -> BaselineMetrics:
        """
        Baseline 1: Traditional diesel-centric microgrid operating mode.
        Diesel generator runs continuously as spinning baseload (~60% rated capacity).
        Renewables act merely as fuel-savers; excess renewable energy is curtailed.
        Battery is largely held in standby reserve.
        """
        T = len(forecast_demand)
        fuel_price = assets.diesel_fuel_price_per_liter
        co2_factor = assets.diesel_emissions_factor
        kwh_per_liter = assets.diesel_kwh_per_liter
        diesel_base_kw = min(assets.diesel_capacity_kw * 0.65, max(forecast_demand) * 0.70)

        total_diesel_kwh = 0.0
        total_renewable_used_kwh = 0.0
        total_renewable_avail_kwh = sum(forecast_solar) + sum(forecast_wind)
        total_demand_kwh = sum(forecast_demand)

        for t in range(T):
            dem = forecast_demand[t]
            ren_avail = forecast_solar[t] + forecast_wind[t]

            # Diesel delivers baseload
            p_die = diesel_base_kw
            rem_dem = dem - p_die

            if rem_dem > 0:
                p_ren = min(ren_avail, rem_dem)
                rem_dem2 = rem_dem - p_ren
                if rem_dem2 > 0:
                    # ramp diesel up to cover remainder
                    p_die += min(rem_dem2, assets.diesel_capacity_kw - p_die)
            else:
                p_ren = 0.0  # Diesel alone covered demand, renewables curtailed

            total_diesel_kwh += p_die
            total_renewable_used_kwh += p_ren

        total_liters = total_diesel_kwh / kwh_per_liter
        total_cost = total_liters * fuel_price + (T * 40.0)  # running engine overhead
        total_co2 = total_liters * co2_factor
        ren_util = (total_renewable_used_kwh / total_renewable_avail_kwh * 100.0) if total_renewable_avail_kwh > 0 else 50.0

        return BaselineMetrics(
            name="Diesel-Heavy Baserun",
            strategy_description="Continuous diesel generator operation as spinning reserve with renewable curtailment.",
            operating_cost_inr=round(total_cost, 2),
            diesel_liters=round(total_liters, 1),
            co2_emissions_kg=round(total_co2, 1),
            renewable_utilization_pct=round(min(100.0, ren_util), 1),
            reliability_pct=100.0,
            min_battery_soc_pct=round(initial_soc * 100.0, 1),
            unserved_energy_kwh=0.0
        )

    @classmethod
    def simulate_reactive_strategy(
        cls,
        assets: AssetConfig,
        forecast_solar: List[float],
        forecast_wind: List[float],
        forecast_demand: List[float],
        initial_soc: float = 0.65
    ) -> BaselineMetrics:
        """
        Baseline 2: Renewable-first greedy reactive heuristic (no predictive lookahead).
        - Maximize renewable consumption immediately.
        - Surplus renewables charge the battery.
        - Deficit immediately discharges battery down to minimum reserve.
        - When battery hits reserve, diesel turns ON suddenly to prevent blackout.
        - Does NOT anticipate upcoming peaks, resulting in suboptimal battery depletion and diesel spiking.
        """
        T = len(forecast_demand)
        fuel_price = assets.diesel_fuel_price_per_liter
        co2_factor = assets.diesel_emissions_factor
        kwh_per_liter = assets.diesel_kwh_per_liter
        E_cap = assets.battery_capacity_kwh
        eta_ch = assets.battery_charge_efficiency
        eta_dis = assets.battery_discharge_efficiency

        soc = initial_soc
        min_soc = initial_soc
        total_diesel_kwh = 0.0
        total_renewable_used = 0.0
        total_renewable_avail = sum(forecast_solar) + sum(forecast_wind)
        total_demand = sum(forecast_demand)
        diesel_starts = 0
        diesel_is_on = False

        for t in range(T):
            dem = forecast_demand[t]
            ren = forecast_solar[t] + forecast_wind[t]

            if ren >= dem:
                # Excess renewable charges battery
                p_ren_to_load = dem
                surplus = ren - dem
                ch_power = min(surplus, assets.battery_max_charge_kw)
                # Check room in battery
                max_ch_energy = (assets.battery_max_soc - soc) * E_cap / eta_ch
                actual_ch = min(ch_power, max_ch_energy)
                soc += (actual_ch * eta_ch) / E_cap
                total_renewable_used += (p_ren_to_load + actual_ch)
                diesel_is_on = False
            else:
                # Deficit
                p_ren_to_load = ren
                total_renewable_used += p_ren_to_load
                deficit = dem - ren

                # Draw from battery down to reserve
                avail_energy = max(0.0, (soc - assets.battery_reserve_soc) * E_cap * eta_dis)
                dis_power = min(deficit, assets.battery_max_discharge_kw, avail_energy)
                soc -= dis_power / (eta_dis * E_cap)
                remaining_deficit = deficit - dis_power

                if remaining_deficit > 2.0:
                    # Diesel must start
                    if not diesel_is_on:
                        diesel_starts += 1
                        diesel_is_on = True
                    p_die = min(assets.diesel_capacity_kw, max(assets.diesel_min_load_kw, remaining_deficit))
                    total_diesel_kwh += p_die
                else:
                    diesel_is_on = False

            if soc < min_soc:
                min_soc = soc

        total_liters = total_diesel_kwh / kwh_per_liter
        total_cost = total_liters * fuel_price + (diesel_starts * 50.0)
        total_co2 = total_liters * co2_factor
        ren_util = (total_renewable_used / total_renewable_avail * 100.0) if total_renewable_avail > 0 else 80.0

        return BaselineMetrics(
            name="Reactive Strategy (Greedy)",
            strategy_description="Heuristic battery dispatch without predictive lookahead; causes reactionary diesel firing when battery is depleted.",
            operating_cost_inr=round(total_cost, 2),
            diesel_liters=round(total_liters, 1),
            co2_emissions_kg=round(total_co2, 1),
            renewable_utilization_pct=round(min(100.0, ren_util), 1),
            reliability_pct=100.0,
            min_battery_soc_pct=round(min_soc * 100.0, 1),
            unserved_energy_kwh=0.0
        )

    @classmethod
    def compute_comparison(
        cls,
        diesel_heavy: BaselineMetrics,
        reactive: BaselineMetrics,
        optimized: BaselineMetrics
    ) -> BaselineComparison:
        """
        Calculates exact delta savings of the optimized strategy versus the reactive baseline.
        """
        cost_diff = reactive.operating_cost_inr - optimized.operating_cost_inr
        cost_pct = (cost_diff / reactive.operating_cost_inr * 100.0) if reactive.operating_cost_inr > 0 else 0.0

        diesel_diff = reactive.diesel_liters - optimized.diesel_liters
        co2_diff = reactive.co2_emissions_kg - optimized.co2_emissions_kg
        co2_pct = (co2_diff / reactive.co2_emissions_kg * 100.0) if reactive.co2_emissions_kg > 0 else 0.0

        ren_boost = optimized.renewable_utilization_pct - reactive.renewable_utilization_pct

        return BaselineComparison(
            diesel_heavy=diesel_heavy,
            reactive=reactive,
            optimized=optimized,
            savings_vs_reactive_inr=round(cost_diff, 2),
            savings_vs_reactive_pct=round(cost_pct, 1),
            diesel_saved_vs_reactive_liters=round(diesel_diff, 1),
            co2_avoided_vs_reactive_kg=round(co2_diff, 1),
            co2_avoided_vs_reactive_pct=round(co2_pct, 1),
            renewable_boost_pct=round(ren_boost, 1)
        )
