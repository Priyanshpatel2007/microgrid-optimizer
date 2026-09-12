from fastapi import APIRouter
from typing import Dict, Any
from app.services.simulation_service import sim_service

router = APIRouter(prefix="/simulation", tags=["Simulation"])

@router.post("/tick")
def tick_simulation(payload: Dict[str, int] = None):
    """
    Advances the virtual microgrid clock by N minutes (default 15 mins) and updates battery SOC and dispatches.
    """
    advance_mins = 15
    if payload and "minutes" in payload:
        advance_mins = payload["minutes"]
    sim_service.tick_simulation(minutes=advance_mins)
    return {"message": f"Advanced simulation clock by {advance_mins} minutes.", "status": sim_service.get_current_status()}

@router.post("/reset")
def reset_simulation():
    """Resets the microgrid simulation to normal day noon baseline."""
    sim_service.active_scenario_id = "normal"
    sim_service.current_battery_soc = 0.68
    sim_service.reoptimize()
    return {"message": "Microgrid simulation reset to default baseline.", "status": sim_service.get_current_status()}
