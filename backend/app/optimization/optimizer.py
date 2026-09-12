from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional
from app.schemas.api_schemas import (
    AssetConfig, OptimizationRequest, OptimizationResponse
)
from app.optimization.milp_formulation import MicrogridMILPOptimizer
from app.optimization.safety_validator import SafetyValidator
from app.optimization.baselines import BaselineSimulator
from app.services.explainability import ExplainabilityEngine
from app.forecasting.forecast_service import ForecastService

class OptimizationService:
    """
    Main orchestration service for running microgrid optimization cycles,
    benchmarking against baselines, validating safety, and synthesizing explanations.
    """

    def __init__(self):
        self.forecast_service = ForecastService()

    def run_optimization(
        self,
        assets: AssetConfig,
        request: OptimizationRequest,
        start_time: Optional[datetime] = None
    ) -> OptimizationResponse:
        if start_time is None:
            start_time = datetime.now(timezone.utc)

        horizon = request.horizon_hours
        initial_soc = request.initial_soc if request.initial_soc is not None else 0.65

        # 1. Fetch multi-horizon forecast data
        forecast_res = self.forecast_service.generate_full_forecast(
            assets=assets,
            horizon_hours=horizon,
            scenario_id=request.scenario,
            start_time=start_time
        )

        f_solar = [p.solar_kw for p in forecast_res.points]
        f_wind = [p.wind_kw for p in forecast_res.points]
        f_demand = [p.demand_kw for p in forecast_res.points]
        # Disaggregate critical and flexible
        crit_demand = [round(d * 0.28, 1) for d in f_demand]
        flex_demand = [round(d * 0.24, 1) for d in f_demand]

        # 2. Formulate and solve MILP
        milp_optimizer = MicrogridMILPOptimizer(assets=assets)
        opt_res = milp_optimizer.solve(
            horizon_hours=horizon,
            forecast_solar=f_solar,
            forecast_wind=f_wind,
            forecast_demand=f_demand,
            critical_demand=crit_demand,
            flexible_demand=flex_demand,
            initial_soc=initial_soc,
            objective_mode=request.objective_mode,
            demand_response_enabled=request.demand_response_enabled
        )

        if not opt_res["success"]:
            # Solver failed
            return OptimizationResponse(
                status=opt_res.get("status", "SOLVER_FAILED"),
                validation_status="FAILED",
                horizon_hours=horizon,
                objective_mode=request.objective_mode,
                solve_time_ms=opt_res.get("solve_time_ms", 0.0),
                total_cost_inr=0.0,
                total_co2_kg=0.0,
                diesel_liters=0.0,
                renewable_utilization_pct=0.0,
                reliability_pct=0.0,
                unserved_energy_kwh=0.0,
                min_battery_soc_pct=0.0,
                schedule=[],
                explanations=[],
                baseline_comparison=BaselineSimulator.compute_comparison(
                    diesel_heavy=BaselineSimulator.simulate_diesel_heavy(assets, f_solar, f_wind, f_demand, initial_soc),
                    reactive=BaselineSimulator.simulate_reactive_strategy(assets, f_solar, f_wind, f_demand, initial_soc),
                    optimized=BaselineSimulator.simulate_reactive_strategy(assets, f_solar, f_wind, f_demand, initial_soc)
                )
            )

        schedule = opt_res["schedule"]

        # Assign timestamps and human-readable hour labels
        for t, d in enumerate(schedule):
            pt_time = start_time + timedelta(hours=t)
            d.timestamp = pt_time.isoformat()
            d.time_label = f"{pt_time.strftime('%H:00')} (+{t}h)"

        # 3. Post-solve Safety Validation Check
        passed_val, val_msg, val_violations = SafetyValidator.validate_dispatch(
            assets=assets,
            schedule=schedule,
            forecast_solar=f_solar,
            forecast_wind=f_wind,
            forecast_demand=f_demand,
            critical_demand=crit_demand
        )

        final_status = "OPTIMAL" if passed_val else "FAILED_VALIDATION"

        # 4. Simulate Baselines for Comparison
        bl_diesel_heavy = BaselineSimulator.simulate_diesel_heavy(
            assets=assets,
            forecast_solar=f_solar,
            forecast_wind=f_wind,
            forecast_demand=f_demand,
            initial_soc=initial_soc
        )

        bl_reactive = BaselineSimulator.simulate_reactive_strategy(
            assets=assets,
            forecast_solar=f_solar,
            forecast_wind=f_wind,
            forecast_demand=f_demand,
            initial_soc=initial_soc
        )

        # Build optimized metrics representation
        from app.schemas.api_schemas import BaselineMetrics
        opt_metrics = BaselineMetrics(
            name="AI Predictive Optimizer (Lookahead MILP)",
            strategy_description=f"Horizon {horizon}h lookahead optimization under {request.objective_mode.upper()} priority.",
            operating_cost_inr=opt_res["total_cost_inr"],
            diesel_liters=opt_res["diesel_liters"],
            co2_emissions_kg=opt_res["total_co2_kg"],
            renewable_utilization_pct=opt_res["renewable_utilization_pct"],
            reliability_pct=opt_res["reliability_pct"],
            min_battery_soc_pct=opt_res["min_battery_soc_pct"],
            unserved_energy_kwh=opt_res["unserved_energy_kwh"]
        )

        baseline_comparison = BaselineSimulator.compute_comparison(
            diesel_heavy=bl_diesel_heavy,
            reactive=bl_reactive,
            optimized=opt_metrics
        )

        # 5. Synthesize Explainability Causality
        explanations = ExplainabilityEngine.generate_explanations(
            assets=assets,
            schedule=schedule,
            forecast_solar=f_solar,
            forecast_wind=f_wind,
            forecast_demand=f_demand,
            baseline_comp=baseline_comparison
        )

        return OptimizationResponse(
            status=final_status,
            validation_status=val_msg,
            horizon_hours=horizon,
            objective_mode=request.objective_mode,
            solve_time_ms=opt_res["solve_time_ms"],
            total_cost_inr=opt_res["total_cost_inr"],
            total_co2_kg=opt_res["total_co2_kg"],
            diesel_liters=opt_res["diesel_liters"],
            renewable_utilization_pct=opt_res["renewable_utilization_pct"],
            reliability_pct=opt_res["reliability_pct"],
            unserved_energy_kwh=opt_res["unserved_energy_kwh"],
            min_battery_soc_pct=opt_res["min_battery_soc_pct"],
            schedule=schedule,
            explanations=explanations,
            baseline_comparison=baseline_comparison
        )
