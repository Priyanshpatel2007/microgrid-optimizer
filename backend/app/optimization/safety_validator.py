from typing import List, Dict, Any, Tuple
from app.schemas.api_schemas import AssetConfig, DispatchHour

class SafetyValidator:
    """
    Independent post-optimization physical constraint validation.
    Enforces that no invalid mathematical artifact or solver leakage is presented as valid.
    """

    TOLERANCE = 0.5  # kW numerical tolerance

    @classmethod
    def validate_dispatch(
        cls,
        assets: AssetConfig,
        schedule: List[DispatchHour],
        forecast_solar: List[float],
        forecast_wind: List[float],
        forecast_demand: List[float],
        critical_demand: List[float]
    ) -> Tuple[bool, str, List[str]]:
        violations: List[str] = []

        for t, d in enumerate(schedule):
            # 1. Renewable availability limits
            if d.solar_kw > forecast_solar[t] + cls.TOLERANCE:
                violations.append(f"Hour {t}: Solar dispatch ({d.solar_kw} kW) exceeds available forecast ({forecast_solar[t]} kW).")

            if d.wind_kw > forecast_wind[t] + cls.TOLERANCE:
                violations.append(f"Hour {t}: Wind dispatch ({d.wind_kw} kW) exceeds available forecast ({forecast_wind[t]} kW).")

            # 2. Battery rate limits
            if d.battery_charge_kw > assets.battery_max_charge_kw + cls.TOLERANCE:
                violations.append(f"Hour {t}: Battery charge ({d.battery_charge_kw} kW) exceeds max rating ({assets.battery_max_charge_kw} kW).")

            if d.battery_discharge_kw > assets.battery_max_discharge_kw + cls.TOLERANCE:
                violations.append(f"Hour {t}: Battery discharge ({d.battery_discharge_kw} kW) exceeds max rating ({assets.battery_max_discharge_kw} kW).")

            # 3. Battery SOC physical limits
            if d.battery_soc < assets.battery_min_soc - 0.01:
                violations.append(f"Hour {t}: Battery SOC ({d.battery_soc:.3f}) below physical minimum ({assets.battery_min_soc:.3f}).")

            if d.battery_soc > assets.battery_max_soc + 0.01:
                violations.append(f"Hour {t}: Battery SOC ({d.battery_soc:.3f}) above physical maximum ({assets.battery_max_soc:.3f}).")

            # 4. Diesel capacity limits
            if d.diesel_kw > assets.diesel_capacity_kw + cls.TOLERANCE:
                violations.append(f"Hour {t}: Diesel dispatch ({d.diesel_kw} kW) exceeds nameplate capacity ({assets.diesel_capacity_kw} kW).")

            # 5. Critical load protection: critical unserved must be zero
            if d.critical_unserved_kw > 0.1:
                violations.append(f"Hour {t}: CRITICAL LOAD VIOLATION! Unserved critical load: {d.critical_unserved_kw} kW.")

            # 6. Power Balance Check: Supply + unserved >= demand + battery charge
            total_gen = d.solar_kw + d.wind_kw + d.battery_discharge_kw + d.diesel_kw + d.unserved_kw
            total_load = forecast_demand[t] + d.flexible_shift_kw + d.battery_charge_kw

            if abs(total_gen - total_load) > 2.0:
                violations.append(f"Hour {t}: Power balance mismatch! Supply: {total_gen:.1f} kW vs Load: {total_load:.1f} kW.")

        if violations:
            summary = f"Optimization failed constraint validation with {len(violations)} rule violations."
            return False, summary, violations

        return True, "PASSED_STRICT_PHYSICAL_VALIDATION", []
