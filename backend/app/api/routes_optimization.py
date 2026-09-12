from fastapi import APIRouter
from app.schemas.api_schemas import (
    OptimizationRequest, OptimizationResponse, BaselineComparison
)
from app.services.simulation_service import sim_service

router = APIRouter(prefix="/optimization", tags=["Optimization"])

@router.get("/latest", response_model=OptimizationResponse)
def get_latest_optimization():
    """Returns the most recent solved optimization result, dispatch schedule, and baseline comparisons."""
    if sim_service.latest_optimization is None:
        sim_service.reoptimize()
    return sim_service.latest_optimization

@router.post("/run", response_model=OptimizationResponse)
def run_optimization(request: OptimizationRequest):
    """
    Executes a new MILP optimization run under specified horizon, objective mode,
    and optional demand response or asset overrides.
    """
    assets = request.custom_assets if request.custom_assets is not None else sim_service.assets
    if request.scenario:
        sim_service.active_scenario_id = request.scenario

    result = sim_service.optimizer_service.run_optimization(
        assets=assets,
        request=request,
        start_time=sim_service.simulated_clock
    )
    sim_service.latest_optimization = result
    sim_service.last_optimized_time = sim_service.simulated_clock
    return result

@router.get("/baselines", response_model=BaselineComparison)
def get_baselines():
    """Returns comparative metrics for Diesel-Heavy vs Reactive Greedy vs Optimized MILP."""
    if sim_service.latest_optimization is None:
        sim_service.reoptimize()
    return sim_service.latest_optimization.baseline_comparison
