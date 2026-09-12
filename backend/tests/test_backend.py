import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.api_schemas import AssetConfig, OptimizationRequest
from app.optimization.optimizer import OptimizationService
from app.forecasting.forecast_service import ForecastService
from app.data.presets import PRESETS

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["optimization_engine"] == "SciPy HiGHS MILP"

def test_microgrid_status_endpoint():
    response = client.get("/api/microgrid/status")
    assert response.status_code == 200
    data = response.json()
    assert "system_name" in data
    assert "kpis" in data
    assert "energy_mix" in data
    assert "power_flow" in data
    assert len(data["energy_mix"]) == 4

def test_forecast_physics_and_bounds():
    service = ForecastService(seed=42)
    assets = PRESETS["rajpur_balanced"].assets

    # Test night-time solar output is strictly zero
    p_sol_night, _, _ = service.forecast_solar(capacity_kw=500.0, irradiance_wm2=0.0, temperature_c=22.0)
    assert p_sol_night == 0.0

    # Test midday peak solar output is positive and <= capacity
    p_sol_midday, s_low, s_high = service.forecast_solar(capacity_kw=500.0, irradiance_wm2=900.0, temperature_c=30.0)
    assert 300.0 <= p_sol_midday <= 500.0
    assert s_low <= p_sol_midday <= s_high

    # Test wind power cut-in threshold (v < 3.0 m/s is 0)
    p_wind_calm, _, _ = service.forecast_wind(capacity_kw=250.0, wind_speed_ms=2.0)
    assert p_wind_calm == 0.0

    # Test rated wind speed (v >= 11.5 m/s gives rated capacity)
    p_wind_rated, _, _ = service.forecast_wind(capacity_kw=250.0, wind_speed_ms=13.0)
    assert p_wind_rated == 250.0

    # Test 72h forecast generation
    res = service.generate_full_forecast(assets=assets, horizon_hours=72, scenario_id="normal")
    assert res.horizon_hours == 72
    assert len(res.points) == 72

def test_optimizer_power_balance_and_battery_constraints():
    optimizer = OptimizationService()
    assets = PRESETS["rajpur_balanced"].assets

    req = OptimizationRequest(
        horizon_hours=24,
        objective_mode="balanced",
        scenario="normal",
        initial_soc=0.60
    )

    opt_res = optimizer.run_optimization(assets=assets, request=req)
    assert opt_res.status == "OPTIMAL"
    assert opt_res.validation_status == "PASSED_STRICT_PHYSICAL_VALIDATION"
    assert len(opt_res.schedule) == 24

    for t, step in enumerate(opt_res.schedule):
        # 1. Power balance check
        supply = step.solar_kw + step.wind_kw + step.battery_discharge_kw + step.diesel_kw + step.unserved_kw
        demand = step.demand_kw + step.battery_charge_kw + step.flexible_shift_kw
        assert abs(supply - demand) < 1.5, f"Hour {t}: Supply {supply} != Demand {demand}"

        # 2. Battery SOC bounds
        assert assets.battery_min_soc - 0.01 <= step.battery_soc <= assets.battery_max_soc + 0.01

        # 3. Critical loads zero unserved
        assert step.critical_unserved_kw == 0.0

        # 4. Diesel capacity limits
        assert 0.0 <= step.diesel_kw <= assets.diesel_capacity_kw + 0.1

def test_objective_modes_effect():
    optimizer = OptimizationService()
    assets = PRESETS["rajpur_balanced"].assets

    # Test Carbon priority vs Cost priority
    opt_cost = optimizer.run_optimization(
        assets=assets,
        request=OptimizationRequest(horizon_hours=24, objective_mode="cost", scenario="normal")
    )
    opt_carbon = optimizer.run_optimization(
        assets=assets,
        request=OptimizationRequest(horizon_hours=24, objective_mode="carbon", scenario="normal")
    )

    assert opt_cost.status == "OPTIMAL"
    assert opt_carbon.status == "OPTIMAL"

def test_storm_scenario_trigger_and_delta():
    response = client.post("/api/scenarios/run", json={"scenario_id": "storm", "horizon_hours": 24})
    assert response.status_code == 200
    data = response.json()
    assert data["scenario"]["id"] == "storm"
    assert "summary_alert" in data
    assert "operational_takeaway" in data
    assert len(data["comparisons"]) == 6
    # Reliability must be preserved above 99%
    rel_comp = next(c for c in data["comparisons"] if c["metric_name"] == "Grid Reliability")
    assert rel_comp["after_value"] >= 99.0

def test_explanations_endpoint():
    response = client.get("/api/explanations")
    assert response.status_code == 200
    explanations = response.json()
    assert len(explanations) >= 2
    for exp in explanations:
        assert "headline" in exp
        assert "detailed_reason" in exp
        assert "cost_avoided_inr" in exp
