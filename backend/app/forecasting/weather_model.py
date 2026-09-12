import math
import numpy as np
from typing import Dict, List, Any

class WeatherModel:
    """
    Generates physically consistent hourly weather variables:
    - Solar Irradiance (W/m^2)
    - Ambient Temperature (Celsius)
    - Cloud Cover (0 - 100%)
    - Wind Speed (m/s)
    - Storm Intensity (0.0 - 1.0)
    """

    def __init__(self, seed: int = 42):
        self.rng = np.random.default_rng(seed)

    def generate_weather_series(
        self,
        horizon_hours: int = 72,
        scenario_id: str = "normal",
        start_hour_of_day: int = 6
    ) -> List[Dict[str, Any]]:
        points = []

        is_storm = (scenario_id == "storm")
        is_cloudy = (scenario_id == "cloudy")
        is_heatwave = (scenario_id == "demand_spike")
        is_low_wind = (scenario_id == "low_wind")

        for h in range(horizon_hours):
            hour_of_day = (start_hour_of_day + h) % 24

            # 1. Base Diurnal Solar Irradiance (Clear Sky Model)
            if 6 <= hour_of_day <= 18:
                # Sun elevation factor: sine wave from sunrise (06:00) to sunset (18:00)
                sun_progress = (hour_of_day - 6) / 12.0
                clear_sky_irradiance = 980.0 * math.sin(sun_progress * math.pi)
            else:
                clear_sky_irradiance = 0.0

            # 2. Cloud Cover & Weather Disturbances
            base_clouds = 15.0 + 10.0 * math.sin((h + 4) * 0.15)
            cloud_noise = self.rng.normal(0, 5)
            cloud_cover = float(np.clip(base_clouds + cloud_noise, 0.0, 100.0))

            if is_cloudy:
                cloud_cover = float(np.clip(cloud_cover + 60.0, 60.0, 95.0))

            storm_intensity = 0.0
            if is_storm:
                # Storm arrives around hour 4 to 28, peaking between h=8 and h=18
                if 2 <= h <= 32:
                    storm_bell = math.exp(-((h - 14) ** 2) / (2 * (6 ** 2)))
                    storm_intensity = float(0.4 + 0.55 * storm_bell)
                    cloud_cover = float(np.clip(75.0 + 20.0 * storm_bell, 70.0, 98.0))
                else:
                    storm_intensity = 0.15

            # Effective irradiance considering cloud attenuation
            attenuation = 1.0 - (cloud_cover / 100.0) * 0.82
            solar_irradiance = max(0.0, clear_sky_irradiance * attenuation)

            # 3. Ambient Temperature
            # Daily temperature curve (min at 05:00, max at 14:00)
            temp_phase = (hour_of_day - 5) % 24
            base_temp = 25.0 + 8.0 * math.sin((temp_phase / 24.0) * 2 * math.pi - math.pi / 2)
            if is_heatwave:
                base_temp += 7.0
            if is_storm:
                base_temp -= 4.0
            temperature = float(base_temp + self.rng.normal(0, 0.8))

            # 4. Wind Speed (m/s)
            base_wind = 6.2 + 2.2 * math.sin((hour_of_day / 24.0) * 2 * math.pi + 1.2)
            wind_noise = self.rng.normal(0, 1.1)
            wind_speed = float(np.clip(base_wind + wind_noise, 1.5, 20.0))

            if is_low_wind:
                wind_speed = float(np.clip(wind_speed * 0.35, 0.8, 4.0))

            if is_storm and storm_intensity > 0.3:
                # Storm brings high but volatile winds with turbulence
                wind_speed = float(np.clip(wind_speed * 1.6 + self.rng.normal(0, 2.5), 3.0, 24.0))

            points.append({
                "hour_index": h,
                "hour_of_day": hour_of_day,
                "solar_irradiance_wm2": round(solar_irradiance, 2),
                "temperature_c": round(temperature, 1),
                "cloud_cover_percent": round(cloud_cover, 1),
                "wind_speed_ms": round(wind_speed, 2),
                "storm_intensity": round(storm_intensity, 2)
            })

        return points
