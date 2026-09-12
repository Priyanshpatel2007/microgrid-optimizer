from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.schemas.api_schemas import (
    MicrogridStatusResponse, AssetConfig, MicrogridPreset
)
from app.services.simulation_service import sim_service
from app.data.presets import PRESETS

router = APIRouter(prefix="/microgrid", tags=["Microgrid"])

@router.get("/status", response_model=MicrogridStatusResponse)
def get_status():
    """Returns the live operational status, KPIs, energy mix, and power flow state."""
    return sim_service.get_current_status()

@router.get("/assets", response_model=AssetConfig)
def get_assets():
    """Returns the active microgrid asset configuration and operational constraints."""
    return sim_service.assets

@router.get("/presets", response_model=List[MicrogridPreset])
def list_presets():
    """Returns available pre-configured off-grid community presets."""
    return list(PRESETS.values())

@router.post("/select-preset")
def select_preset(payload: Dict[str, str]):
    """Switches the active microgrid preset and immediately triggers re-optimization."""
    preset_id = payload.get("preset_id")
    if not preset_id or preset_id not in PRESETS:
        raise HTTPException(status_code=400, detail=f"Preset '{preset_id}' not found.")
    sim_service.set_preset(preset_id)
    return {"message": f"Successfully activated preset {preset_id}", "status": sim_service.get_current_status()}

@router.post("/config", response_model=AssetConfig)
def update_config(config: AssetConfig):
    """Updates asset capacities, battery ratings, or diesel tariffs and re-runs optimization."""
    sim_service.assets = config
    sim_service.reoptimize()
    return sim_service.assets
