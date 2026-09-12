from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from app.schemas.api_schemas import AlertItem, AssetConfig, DispatchHour

class AlertService:
    """
    Intelligent rule-based alert evaluation derived from live telemetry and optimization schedules.
    """

    @classmethod
    def generate_alerts(
        cls,
        assets: AssetConfig,
        current_soc: float,
        current_solar_kw: float,
        current_wind_kw: float,
        current_demand_kw: float,
        diesel_running: bool,
        active_scenario: str,
        upcoming_schedule: Optional[List[DispatchHour]] = None
    ) -> List[AlertItem]:
        alerts: List[AlertItem] = []
        now_str = datetime.now(timezone.utc).strftime("%H:%M:%S")

        # 1. Active Scenario Warning
        if active_scenario == "storm":
            alerts.append(AlertItem(
                id="alert_storm_active",
                timestamp=now_str,
                severity="critical",
                title="MONSOON STORM EVENT DETECTED",
                message="Tropical squall active. Solar down ~70%, wind turbulence severe, community load up 12%.",
                recommended_action="Emergency battery reserve floor elevated. Strategic diesel backup enabled for critical loads."
            ))
        elif active_scenario == "cloudy":
            alerts.append(AlertItem(
                id="alert_cloudy_active",
                timestamp=now_str,
                severity="warning",
                title="PERSISTENT OVERCAST DETECTED",
                message="Heavy cloud attenuation observed. Solar generation reduced by ~55%.",
                recommended_action="Pre-charging battery via wind and preparing load-shifting dispatches."
            ))
        elif active_scenario == "demand_spike":
            alerts.append(AlertItem(
                id="alert_demand_spike",
                timestamp=now_str,
                severity="warning",
                title="COMMUNITY DEMAND SURGE (+30%)",
                message="Heatwave and local agricultural pumping driving demand 30% above seasonal baseline.",
                recommended_action="Activating demand response to defer flexible water filtration pumps to nighttime."
            ))

        # 2. Battery Reserve Floor Alert
        if current_soc <= assets.battery_reserve_soc + 0.03:
            alerts.append(AlertItem(
                id="alert_low_battery",
                timestamp=now_str,
                severity="warning",
                title="LOW BATTERY RESERVE WARNING",
                message=f"Current battery SOC at {current_soc*100:.1f}%, near the {assets.battery_reserve_soc*100:.0f}% safety reserve floor.",
                recommended_action="Optimizer is prioritizing critical hospital circuits and curtailing non-essential battery draw."
            ))

        # 3. Renewable vs Diesel Status
        total_renewable = current_solar_kw + current_wind_kw
        if total_renewable >= current_demand_kw and not diesel_running:
            alerts.append(AlertItem(
                id="alert_optimal_green",
                timestamp=now_str,
                severity="success",
                title="100% CLEAN RENEWABLE DISPATCH",
                message="Solar and wind generation exceed aggregate community load. Zero fuel burned; zero carbon emitted.",
                recommended_action="Battery charging active to capture surplus clean generation."
            ))
        elif diesel_running:
            alerts.append(AlertItem(
                id="alert_diesel_active",
                timestamp=now_str,
                severity="info",
                title="STRATEGIC DIESEL BACKUP ENGAGED",
                message="Backup generator running at optimal efficiency point to protect battery floor and supply critical loads.",
                recommended_action="Generator will cycle off immediately once renewable generation rises."
            ))

        # 4. Lookahead Shortfall Alert (from future schedule)
        if upcoming_schedule and len(upcoming_schedule) > 3:
            deficit_steps = [d for d in upcoming_schedule[1:12] if (d.solar_kw + d.wind_kw) < (d.demand_kw * 0.45)]
            if deficit_steps and active_scenario != "storm":
                first_def = deficit_steps[0]
                alerts.append(AlertItem(
                    id="alert_upcoming_shortfall",
                    timestamp=now_str,
                    severity="warning",
                    title="UPCOMING RENEWABLE DEFICIT FORECAST",
                    message=f"Low renewable generation expected around {first_def.time_label}.",
                    recommended_action="Optimizer is actively pre-charging battery storage during current solar hours."
                ))

        return alerts
