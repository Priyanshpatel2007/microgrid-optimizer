from fastapi import APIRouter, Query
from app.schemas.api_schemas import ForecastResponse
from app.services.simulation_service import sim_service

router = APIRouter(prefix="/forecast", tags=["Forecasting"])

@router.get("", response_model=ForecastResponse)
def get_forecast(hours: int = Query(default=72, ge=24, le=168)):
    """
    Returns rolling multi-horizon forecasts (24, 48, 72h) for solar generation,
    wind generation, and community electricity demand with 90% confidence bands.
    """
    return sim_service.optimizer_service.forecast_service.generate_full_forecast(
        assets=sim_service.assets,
        horizon_hours=hours,
        scenario_id=sim_service.active_scenario_id,
        start_time=sim_service.simulated_clock
    )
