import math
import numpy as np
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Tuple
from app.schemas.api_schemas import (
    AssetConfig, ForecastHourPoint, ForecastResponse
)
from app.forecasting.weather_model import WeatherModel

class ForecastService:
    """
    Forecasting service for solar generation, wind generation, and community electricity demand.
    Produces hourly point forecasts along with 90% confidence uncertainty intervals.
    """

    def __init__(self, seed: int = 101):
        self.weather_model = WeatherModel(seed=seed)
        self.rng = np.random.default_rng(seed)

    def forecast_solar(
        self,
        capacity_kw: float,
        irradiance_wm2: float,
        temperature_c: float,
        inverter_efficiency: float = 0.96,
        temp_coefficient: float = -0.004
    ) -> Tuple[float, float, float]:
        """
        Calculates expected solar output (kW) using standard PV cell physics:
        P = P_stc * (G / 1000) * [1 + gamma*(T_cell - 25)] * eta_inv
        Returns: (point_forecast_kw, lower_bound_kw, upper_bound_kw)
        """
        if irradiance_wm2 <= 5.0:
            return 0.0, 0.0, 0.0

        # Estimate PV cell temperature based on ambient and irradiance
        cell_temp = temperature_c + (irradiance_wm2 / 800.0) * 28.0
        temp_derating = 1.0 + temp_coefficient * (cell_temp - 25.0)
        temp_derating = max(0.70, min(1.05, temp_derating))

        raw_kw = capacity_kw * (irradiance_wm2 / 1000.0) * temp_derating * inverter_efficiency
        point_kw = max(0.0, min(capacity_kw, raw_kw))

        # 90% confidence band: uncertainty increases with irradiance magnitude
        std_dev = max(2.0, point_kw * 0.09)
        lower_kw = max(0.0, point_kw - 1.645 * std_dev)
        upper_kw = min(capacity_kw, point_kw + 1.645 * std_dev)

        return round(point_kw, 1), round(lower_kw, 1), round(upper_kw, 1)

    def forecast_wind(
        self,
        capacity_kw: float,
        wind_speed_ms: float,
        cut_in_speed: float = 3.0,
        rated_speed: float = 11.5,
        cut_out_speed: float = 24.0
    ) -> Tuple[float, float, float]:
        """
        Calculates expected wind output (kW) based on non-linear cubic turbine power curve.
        Returns: (point_forecast_kw, lower_bound_kw, upper_bound_kw)
        """
        if wind_speed_ms < cut_in_speed or wind_speed_ms >= cut_out_speed:
            point_kw = 0.0
        elif wind_speed_ms >= rated_speed:
            point_kw = capacity_kw
        else:
            # Cubic interpolation in region II
            fraction = (wind_speed_ms**3 - cut_in_speed**3) / (rated_speed**3 - cut_in_speed**3)
            point_kw = capacity_kw * fraction

        point_kw = max(0.0, min(capacity_kw, point_kw))
        std_dev = max(3.0, point_kw * 0.14)
        lower_kw = max(0.0, point_kw - 1.645 * std_dev)
        upper_kw = min(capacity_kw, point_kw + 1.645 * std_dev)

        return round(point_kw, 1), round(lower_kw, 1), round(upper_kw, 1)

    def forecast_demand(
        self,
        base_demand_kw: float,
        hour_of_day: int,
        day_of_week: int,
        temperature_c: float,
        scale_factor: float = 1.0,
        demand_modifier_pct: float = 0.0
    ) -> Tuple[float, float, float, Dict[str, float]]:
        """
        Synthesizes realistic community load profile:
        - Base diurnal domestic curve with morning (07:00-09:00) and evening peak (18:00-22:00)
        - Temperature cooling/heating sensitivity
        - Disaggregation into Critical, Important, and Flexible sub-loads
        """
        # Diurnal load curve multipliers
        diurnal_multipliers = {
            0: 0.42, 1: 0.38, 2: 0.36, 3: 0.35, 4: 0.38, 5: 0.48,
            6: 0.65, 7: 0.88, 8: 0.95, 9: 0.85, 10: 0.78, 11: 0.74,
            12: 0.72, 13: 0.70, 14: 0.72, 15: 0.76, 16: 0.82, 17: 0.92,
            18: 1.18, 19: 1.32, 20: 1.28, 21: 1.15, 22: 0.86, 23: 0.58
        }
        hour_factor = diurnal_multipliers.get(hour_of_day, 0.75)

        # Temperature cooling load impact (> 26°C adds fan/cooling load)
        temp_factor = 1.0
        if temperature_c > 26.0:
            temp_factor += (temperature_c - 26.0) * 0.022
        elif temperature_c < 15.0:
            temp_factor += (15.0 - temperature_c) * 0.015

        # Weekend slight shift
        weekend_factor = 1.05 if day_of_week in [5, 6] else 1.0

        scenario_mult = 1.0 + (demand_modifier_pct / 100.0)

        total_kw = base_demand_kw * hour_factor * temp_factor * weekend_factor * scale_factor * scenario_mult
        total_kw = max(20.0, total_kw)

        std_dev = max(4.0, total_kw * 0.06)
        lower_kw = max(10.0, total_kw - 1.645 * std_dev)
        upper_kw = total_kw + 1.645 * std_dev

        # Sub-load disaggregation
        # Critical: Health clinic, vaccine fridges, RO water filter, cell tower (~28%)
        # Important: Lighting, home appliances, basic commercial (~48%)
        # Flexible: EV charging, agricultural water pump, ice maker (~24%)
        critical_kw = total_kw * 0.28
        important_kw = total_kw * 0.48
        flexible_kw = total_kw * 0.24

        sub_loads = {
            "critical_kw": round(critical_kw, 1),
            "important_kw": round(important_kw, 1),
            "flexible_kw": round(flexible_kw, 1)
        }

        return round(total_kw, 1), round(lower_kw, 1), round(upper_kw, 1), sub_loads

    def generate_full_forecast(
        self,
        assets: AssetConfig,
        horizon_hours: int = 72,
        scenario_id: str = "normal",
        start_time: datetime = None
    ) -> ForecastResponse:
        """
        Generates full multi-horizon forecast (24, 48, 72h) including points, confidence bands,
        and automated shortfall detection.
        """
        if start_time is None:
            start_time = datetime.now(timezone.utc)

        weather_series = self.weather_model.generate_weather_series(
            horizon_hours=horizon_hours,
            scenario_id=scenario_id,
            start_hour_of_day=start_time.hour
        )

        # Baseline average community demand
        base_demand_kw = 380.0

        points: List[ForecastHourPoint] = []
        shortfall_hours = []
        max_deficit_kw = 0.0
        shortfall_time_range = ""

        # Simulated SOC baseline tracking
        simulated_soc = 0.65

        for h in range(horizon_hours):
            current_time = start_time + timedelta(hours=h)
            hour_of_day = current_time.hour
            day_of_week = current_time.weekday()
            w = weather_series[h]

            # 1. Solar
            solar_kw, s_low, s_high = self.forecast_solar(
                capacity_kw=assets.solar_capacity_kw,
                irradiance_wm2=w["solar_irradiance_wm2"],
                temperature_c=w["temperature_c"]
            )

            # 2. Wind
            wind_kw, w_low, w_high = self.forecast_wind(
                capacity_kw=assets.wind_capacity_kw,
                wind_speed_ms=w["wind_speed_ms"]
            )

            # 3. Demand
            scenario_demand_mod = 0.0
            if scenario_id == "demand_spike":
                scenario_demand_mod = 30.0
            elif scenario_id == "storm":
                scenario_demand_mod = 12.0

            demand_kw, d_low, d_high, _ = self.forecast_demand(
                base_demand_kw=base_demand_kw,
                hour_of_day=hour_of_day,
                day_of_week=day_of_week,
                temperature_c=w["temperature_c"],
                scale_factor=assets.community_demand_scale,
                demand_modifier_pct=scenario_demand_mod
            )

            # Balance heuristic for forecast page SOC projection
            net_renewable = (solar_kw + wind_kw) - demand_kw
            expected_diesel = 0.0

            if net_renewable > 0:
                # Excess goes to charging
                charge_potential = min(net_renewable, assets.battery_max_charge_kw)
                simulated_soc = min(assets.battery_max_soc, simulated_soc + (charge_potential * 0.94) / assets.battery_capacity_kwh)
            else:
                # Deficit draws from battery
                deficit = abs(net_renewable)
                available_battery_kw = max(0.0, (simulated_soc - assets.battery_reserve_soc) * assets.battery_capacity_kwh * 0.94)
                battery_discharge = min(deficit, assets.battery_max_discharge_kw, available_battery_kw)
                simulated_soc = max(assets.battery_min_soc, simulated_soc - battery_discharge / (0.94 * assets.battery_capacity_kwh))
                uncovered = deficit - battery_discharge
                if uncovered > 5.0:
                    expected_diesel = min(assets.diesel_capacity_kw, max(assets.diesel_min_load_kw, uncovered))
                    shortfall_hours.append(h)
                    if uncovered > max_deficit_kw:
                        max_deficit_kw = uncovered

            points.append(ForecastHourPoint(
                hour=h,
                time_label=f"+{h}h ({current_time.strftime('%H:00')})",
                timestamp=current_time.isoformat(),
                demand_kw=demand_kw,
                demand_confidence_lower=d_low,
                demand_confidence_upper=d_high,
                solar_kw=solar_kw,
                solar_confidence_lower=s_low,
                solar_confidence_upper=s_high,
                wind_kw=wind_kw,
                wind_confidence_lower=w_low,
                wind_confidence_upper=w_high,
                temperature_c=w["temperature_c"],
                cloud_cover_pct=w["cloud_cover_percent"],
                wind_speed_ms=w["wind_speed_ms"],
                battery_soc_expected=round(simulated_soc, 3),
                expected_diesel_kw=round(expected_diesel, 1)
            ))

        # Check for upcoming shortfall
        shortfall_warning = None
        shortfall_details = None
        if shortfall_hours:
            first_shortfall = points[shortfall_hours[0]].time_label
            last_shortfall = points[shortfall_hours[-1]].time_label
            shortfall_warning = f"UPCOMING RENEWABLE DEFICIT DETECTED (Peak deficit ~{int(max_deficit_kw)} kW)"
            shortfall_details = (
                f"Renewable generation falls below load between {first_shortfall} and {last_shortfall}. "
                f"Battery reserve management and strategic diesel dispatch recommended."
            )

        return ForecastResponse(
            horizon_hours=horizon_hours,
            generated_at=start_time.isoformat(),
            shortfall_warning=shortfall_warning,
            shortfall_details=shortfall_details,
            points=points
        )
