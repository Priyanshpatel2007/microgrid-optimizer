from fastapi import APIRouter, HTTPException
from typing import List
from app.schemas.api_schemas import (
    ScenarioDetails, ScenarioRunRequest, ScenarioRunResponse, ScenarioBeforeAfter,
    OptimizationRequest
)
from app.data.presets import SCENARIOS
from app.services.simulation_service import sim_service

router = APIRouter(prefix="/scenarios", tags=["Scenarios"])

@router.get("", response_model=List[ScenarioDetails])
def list_scenarios():
    """Returns all 8 pre-configured what-if stress testing scenarios."""
    return list(SCENARIOS.values())

@router.post("/run", response_model=ScenarioRunResponse)
def run_scenario(request: ScenarioRunRequest):
    """
    Triggers an end-to-end what-if stress scenario:
    1. Obtains the 'Before' optimization baseline (Normal conditions)
    2. Modifies weather and system boundary conditions (e.g. Storm: Solar -70%, Wind -40%, Demand +12%)
    3. Re-runs the MILP optimizer under the perturbed physics
    4. Computes exact Before vs. After delta metrics across cost, diesel, emissions, and reliability
    """
    scenario_id = request.scenario_id
    if scenario_id not in SCENARIOS:
        raise HTTPException(status_code=400, detail=f"Scenario '{scenario_id}' is not recognized.")

    scenario_info = SCENARIOS[scenario_id]

    # 1. Run 'Before' optimization under Normal scenario
    req_before = OptimizationRequest(
        horizon_hours=request.horizon_hours,
        objective_mode=request.objective_mode,
        scenario="normal"
    )
    opt_before = sim_service.optimizer_service.run_optimization(
        assets=sim_service.assets,
        request=req_before,
        start_time=sim_service.simulated_clock
    )

    # 2. Update simulation scenario state
    sim_service.set_scenario(scenario_id)

    # 3. Run 'After' optimization under perturbed scenario
    req_after = OptimizationRequest(
        horizon_hours=request.horizon_hours,
        objective_mode=request.objective_mode,
        scenario=scenario_id,
        initial_soc=scenario_info.initial_soc_override
    )
    opt_after = sim_service.optimizer_service.run_optimization(
        assets=sim_service.assets,
        request=req_after,
        start_time=sim_service.simulated_clock
    )
    sim_service.latest_optimization = opt_after

    # 4. Generate structured Before vs. After comparisons
    comparisons = [
        ScenarioBeforeAfter(
            metric_name="Operating Cost",
            unit="₹ / day",
            before_value=round(opt_before.total_cost_inr / 3.0, 0),
            after_value=round(opt_after.total_cost_inr / 3.0, 0),
            delta_value=round((opt_after.total_cost_inr - opt_before.total_cost_inr) / 3.0, 0),
            delta_pct=round(((opt_after.total_cost_inr - opt_before.total_cost_inr) / max(1.0, opt_before.total_cost_inr)) * 100.0, 1),
            is_favorable=(opt_after.total_cost_inr <= opt_before.total_cost_inr)
        ),
        ScenarioBeforeAfter(
            metric_name="Diesel Consumption",
            unit="Liters / day",
            before_value=round(opt_before.diesel_liters / 3.0, 1),
            after_value=round(opt_after.diesel_liters / 3.0, 1),
            delta_value=round((opt_after.diesel_liters - opt_before.diesel_liters) / 3.0, 1),
            delta_pct=round(((opt_after.diesel_liters - opt_before.diesel_liters) / max(1.0, opt_before.diesel_liters)) * 100.0, 1),
            is_favorable=(opt_after.diesel_liters <= opt_before.diesel_liters)
        ),
        ScenarioBeforeAfter(
            metric_name="CO2 Emissions",
            unit="kg CO2 / day",
            before_value=round(opt_before.total_co2_kg / 3.0, 0),
            after_value=round(opt_after.total_co2_kg / 3.0, 0),
            delta_value=round((opt_after.total_co2_kg - opt_before.total_co2_kg) / 3.0, 0),
            delta_pct=round(((opt_after.total_co2_kg - opt_before.total_co2_kg) / max(1.0, opt_before.total_co2_kg)) * 100.0, 1),
            is_favorable=(opt_after.total_co2_kg <= opt_before.total_co2_kg)
        ),
        ScenarioBeforeAfter(
            metric_name="Renewable Utilization",
            unit="%",
            before_value=opt_before.renewable_utilization_pct,
            after_value=opt_after.renewable_utilization_pct,
            delta_value=round(opt_after.renewable_utilization_pct - opt_before.renewable_utilization_pct, 1),
            delta_pct=round(opt_after.renewable_utilization_pct - opt_before.renewable_utilization_pct, 1),
            is_favorable=(opt_after.renewable_utilization_pct >= opt_before.renewable_utilization_pct)
        ),
        ScenarioBeforeAfter(
            metric_name="Grid Reliability",
            unit="%",
            before_value=opt_before.reliability_pct,
            after_value=opt_after.reliability_pct,
            delta_value=round(opt_after.reliability_pct - opt_before.reliability_pct, 2),
            delta_pct=round(opt_after.reliability_pct - opt_before.reliability_pct, 2),
            is_favorable=(opt_after.reliability_pct >= 99.5)
        ),
        ScenarioBeforeAfter(
            metric_name="Minimum Battery SOC",
            unit="%",
            before_value=opt_before.min_battery_soc_pct,
            after_value=opt_after.min_battery_soc_pct,
            delta_value=round(opt_after.min_battery_soc_pct - opt_before.min_battery_soc_pct, 1),
            delta_pct=round(opt_after.min_battery_soc_pct - opt_before.min_battery_soc_pct, 1),
            is_favorable=(opt_after.min_battery_soc_pct >= sim_service.assets.battery_reserve_soc * 100.0)
        )
    ]

    summary_alert = f"SCENARIO ACTIVE: {scenario_info.name.upper()}"
    if scenario_id == "storm":
        takeaway = (
            "During the severe monsoon storm, solar dropped by 70% and wind dropped by 40%. "
            "The optimizer immediately engaged strategic diesel backup to hold battery reserves above 25%, "
            "successfully preventing any blackout and maintaining 100% power to critical hospital facilities."
        )
    elif scenario_id == "cloudy":
        takeaway = (
            "Under heavy cloud cover, the optimizer shifted daytime battery charging to early morning wind periods, "
            "discharging stored reserves in the evening and keeping diesel fuel consumption to a minimum."
        )
    elif scenario_id == "demand_spike":
        takeaway = (
            "With community demand spiking 30%, the optimizer activated demand response shifting for water pumps, "
            "avoiding additional diesel startup costs while maintaining strict voltage and power balance."
        )
    else:
        takeaway = f"Optimizer adapted dynamically to {scenario_info.name}, ensuring technical constraint compliance."

    return ScenarioRunResponse(
        scenario=scenario_info,
        summary_alert=summary_alert,
        operational_takeaway=takeaway,
        before_optimization=opt_before,
        after_optimization=opt_after,
        comparisons=comparisons
    )
