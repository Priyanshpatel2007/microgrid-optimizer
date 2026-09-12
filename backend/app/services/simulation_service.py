from datetime import datetime, timezone, timedelta
from typing import Dict, Any, Optional, List
from app.schemas.api_schemas import (
    AssetConfig, MicrogridPreset, MicrogridStatusResponse, KpiCardMetrics,
    LiveEnergyMixItem, PowerFlowState, OptimizationRequest, OptimizationResponse
)
from app.data.presets import PRESETS, SCENARIOS
from app.optimization.optimizer import OptimizationService
from app.services.alert_service import AlertService

class SimulationService:
    """
    Manages virtual microgrid state, real-time clock advancement,
    telemetry calculation, and automatic re-optimization cycles.
    """

    def __init__(self):
        self.active_preset_id: str = "rajpur_balanced"
        self.assets: AssetConfig = PRESETS[self.active_preset_id].assets.model_copy()
        self.active_scenario_id: str = "normal"
        self.simulated_clock: datetime = datetime(2026, 9, 12, 12, 0, 0, tzinfo=timezone.utc)
        self.last_optimized_time: datetime = self.simulated_clock
        self.optimizer_service = OptimizationService()
        self.latest_optimization: Optional[OptimizationResponse] = None
        self.current_battery_soc: float = 0.68

        # Run initial baseline optimization
        self.reoptimize(objective_mode="balanced")

    def get_active_preset(self) -> MicrogridPreset:
        preset = PRESETS[self.active_preset_id].model_copy()
        preset.assets = self.assets
        return preset

    def set_preset(self, preset_id: str):
        if preset_id in PRESETS:
            self.active_preset_id = preset_id
            self.assets = PRESETS[preset_id].assets.model_copy()
            self.reoptimize()

    def set_scenario(self, scenario_id: str) -> OptimizationResponse:
        if scenario_id in SCENARIOS:
            self.active_scenario_id = scenario_id
            if SCENARIOS[scenario_id].initial_soc_override is not None:
                self.current_battery_soc = SCENARIOS[scenario_id].initial_soc_override
            return self.reoptimize()
        return self.latest_optimization

    def reoptimize(self, objective_mode: str = "balanced") -> OptimizationResponse:
        req = OptimizationRequest(
            horizon_hours=72,
            objective_mode=objective_mode,
            scenario=self.active_scenario_id,
            initial_soc=self.current_battery_soc
        )
        self.latest_optimization = self.optimizer_service.run_optimization(
            assets=self.assets,
            request=req,
            start_time=self.simulated_clock
        )
        self.last_optimized_time = self.simulated_clock
        return self.latest_optimization

    def tick_simulation(self, minutes: int = 15):
        """
        Advances the virtual microgrid clock by N minutes and updates battery state.
        """
        self.simulated_clock += timedelta(minutes=minutes)

        # Update battery SOC based on the schedule at current hour
        if self.latest_optimization and self.latest_optimization.schedule:
            step = self.latest_optimization.schedule[0]
            net_flow = step.battery_discharge_kw - step.battery_charge_kw
            delta_hours = minutes / 60.0
            if net_flow > 0:
                # Discharging
                self.current_battery_soc = max(
                    self.assets.battery_min_soc,
                    self.current_battery_soc - (net_flow * delta_hours) / (self.assets.battery_discharge_efficiency * self.assets.battery_capacity_kwh)
                )
            else:
                # Charging
                self.current_battery_soc = min(
                    self.assets.battery_max_soc,
                    self.current_battery_soc + (abs(net_flow) * delta_hours * self.assets.battery_charge_efficiency) / self.assets.battery_capacity_kwh
                )

        # Trigger re-optimization every 2 hours of virtual time
        if (self.simulated_clock - self.last_optimized_time).total_seconds() >= 7200:
            self.reoptimize()

    def get_current_status(self) -> MicrogridStatusResponse:
        preset = self.get_active_preset()
        opt = self.latest_optimization

        # Derive immediate dispatch from the first hour of the current optimization schedule
        if opt and opt.schedule:
            step0 = opt.schedule[0]
            solar_kw = step0.solar_kw
            wind_kw = step0.wind_kw
            ch_kw = step0.battery_charge_kw
            dis_kw = step0.battery_discharge_kw
            diesel_kw = step0.diesel_kw
            demand_kw = step0.demand_kw
            unserved_kw = step0.unserved_kw
        else:
            solar_kw = 280.0
            wind_kw = 95.0
            ch_kw = 45.0
            dis_kw = 0.0
            diesel_kw = 0.0
            demand_kw = 330.0
            unserved_kw = 0.0

        # Battery net flow & status
        if dis_kw > 1.0:
            battery_kw = dis_kw
            battery_mode = "DISCHARGING"
        elif ch_kw > 1.0:
            battery_kw = -ch_kw
            battery_mode = "CHARGING"
        else:
            battery_kw = 0.0
            battery_mode = "IDLE"

        # Diesel status
        if diesel_kw > 1.0:
            diesel_status = "RUNNING"
            diesel_lph = diesel_kw / self.assets.diesel_kwh_per_liter
        else:
            diesel_status = "STANDBY" if self.active_scenario_id in ["storm", "cloudy"] else "OFF"
            diesel_lph = 0.0

        # Sub-loads
        critical_kw = round(demand_kw * 0.28, 1)
        important_kw = round(demand_kw * 0.48, 1)
        flexible_kw = round(demand_kw * 0.24, 1)

        # Bus total generation supply (must equal demand + battery charge)
        bus_supply_kw = solar_kw + wind_kw + (dis_kw if dis_kw > 0 else 0.0) + diesel_kw + unserved_kw

        # Live Energy Mix items
        total_gen = max(1.0, solar_kw + wind_kw + (dis_kw if dis_kw > 0 else 0.0) + diesel_kw)
        sol_pct = round((solar_kw / total_gen) * 100.0, 1)
        wind_pct = round((wind_kw / total_gen) * 100.0, 1)
        bat_pct = round(((dis_kw if dis_kw > 0 else 0.0) / total_gen) * 100.0, 1)
        die_pct = round((diesel_kw / total_gen) * 100.0, 1)

        # Renewable share of demand
        ren_share = min(100.0, round(((solar_kw + wind_kw) / max(1.0, demand_kw)) * 100.0, 1))

        energy_mix = [
            LiveEnergyMixItem(
                source="Solar PV",
                current_kw=solar_kw,
                percentage=sol_pct,
                status="ACTIVE" if solar_kw > 5.0 else "NIGHT / IDLE",
                trend="RISING" if self.simulated_clock.hour < 13 else "FALLING",
                availability_kw=self.assets.solar_capacity_kw
            ),
            LiveEnergyMixItem(
                source="Wind Turbine",
                current_kw=wind_kw,
                percentage=wind_pct,
                status="ACTIVE" if wind_kw > 5.0 else "CALM",
                trend="STEADY",
                availability_kw=self.assets.wind_capacity_kw
            ),
            LiveEnergyMixItem(
                source="Battery Storage",
                current_kw=abs(battery_kw),
                percentage=bat_pct,
                status=battery_mode,
                trend="CHARGING" if battery_mode == "CHARGING" else ("DISCHARGING" if battery_mode == "DISCHARGING" else "IDLE"),
                availability_kw=self.assets.battery_max_discharge_kw
            ),
            LiveEnergyMixItem(
                source="Diesel Backup",
                current_kw=diesel_kw,
                percentage=die_pct,
                status=diesel_status,
                trend="STANDBY" if diesel_status != "RUNNING" else "RUNNING",
                availability_kw=self.assets.diesel_capacity_kw
            )
        ]

        power_flow = PowerFlowState(
            solar_kw=solar_kw,
            wind_kw=wind_kw,
            battery_kw=battery_kw,
            battery_mode=battery_mode,
            diesel_kw=diesel_kw,
            diesel_status=diesel_status,
            bus_total_supply_kw=round(bus_supply_kw, 1),
            community_demand_kw=demand_kw,
            critical_load_kw=critical_kw,
            important_load_kw=important_kw,
            flexible_load_kw=flexible_kw,
            unserved_kw=unserved_kw
        )

        # KPIs
        daily_cost = (opt.total_cost_inr / (opt.horizon_hours / 24.0)) if opt else 4200.0
        daily_co2 = (opt.total_co2_kg / (opt.horizon_hours / 24.0)) if opt else 640.0
        rel_pct = opt.reliability_pct if opt else 100.0
        ren_util = opt.renewable_utilization_pct if opt else 94.0

        kpis = KpiCardMetrics(
            current_demand_kw=demand_kw,
            battery_soc_pct=round(self.current_battery_soc * 100.0, 1),
            renewable_share_pct=ren_share,
            diesel_consumption_lph=round(diesel_lph, 1),
            operating_cost_per_day_inr=round(daily_cost, 0),
            co2_emissions_per_day_kg=round(daily_co2, 0),
            reliability_pct=rel_pct,
            renewable_utilization_pct=ren_util
        )

        diff_mins = max(0, int((self.simulated_clock - self.last_optimized_time).total_seconds() // 60))

        return MicrogridStatusResponse(
            system_name=preset.name,
            location=preset.location,
            status="OPTIMIZED" if (opt and opt.status == "OPTIMAL") else "WARNING",
            current_time=self.simulated_clock.strftime("%H:%M:%S UTC"),
            horizon_hours=opt.horizon_hours if opt else 72,
            last_optimized_minutes_ago=diff_mins,
            active_scenario=self.active_scenario_id,
            kpis=kpis,
            energy_mix=energy_mix,
            power_flow=power_flow
        )

# Global singleton simulation service instance
sim_service = SimulationService()
