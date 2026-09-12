from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# ============================
# Microgrid & Asset Schemas
# ============================

class AssetConfig(BaseModel):
    solar_capacity_kw: float = 500.0
    wind_capacity_kw: float = 250.0
    battery_capacity_kwh: float = 1200.0
    battery_max_charge_kw: float = 400.0
    battery_max_discharge_kw: float = 400.0
    battery_min_soc: float = 0.15
    battery_max_soc: float = 0.95
    battery_reserve_soc: float = 0.25
    battery_charge_efficiency: float = 0.94
    battery_discharge_efficiency: float = 0.94
    diesel_capacity_kw: float = 300.0
    diesel_min_load_kw: float = 60.0
    diesel_fuel_price_per_liter: float = 92.50
    diesel_emissions_factor: float = 2.68  # kg CO2 / L
    diesel_kwh_per_liter: float = 3.3
    community_demand_scale: float = 1.0

class MicrogridPreset(BaseModel):
    id: str
    name: str
    description: str
    location: str
    assets: AssetConfig
    community_size_households: int
    critical_facilities: List[str]

class KpiCardMetrics(BaseModel):
    current_demand_kw: float
    battery_soc_pct: float
    renewable_share_pct: float
    diesel_consumption_lph: float
    operating_cost_per_day_inr: float
    co2_emissions_per_day_kg: float
    reliability_pct: float
    renewable_utilization_pct: float

class LiveEnergyMixItem(BaseModel):
    source: str
    current_kw: float
    percentage: float
    status: str  # ACTIVE, STANDBY, OFF, CHARGING, DISCHARGING
    trend: str   # RISING, STEADY, FALLING
    availability_kw: float

class PowerFlowState(BaseModel):
    solar_kw: float
    wind_kw: float
    battery_kw: float          # positive = discharging to bus, negative = charging from bus
    battery_mode: str          # CHARGING, IDLE, DISCHARGING
    diesel_kw: float
    diesel_status: str        # OFF, STANDBY, RUNNING
    bus_total_supply_kw: float
    community_demand_kw: float
    critical_load_kw: float
    important_load_kw: float
    flexible_load_kw: float
    unserved_kw: float

class MicrogridStatusResponse(BaseModel):
    system_name: str
    location: str
    status: str  # OPTIMIZED, RE-OPTIMIZING, FEASIBLE, WARNING
    current_time: str
    horizon_hours: int
    last_optimized_minutes_ago: int
    active_scenario: str
    kpis: KpiCardMetrics
    energy_mix: List[LiveEnergyMixItem]
    power_flow: PowerFlowState

# ============================
# Forecast Schemas
# ============================

class ForecastHourPoint(BaseModel):
    hour: int
    time_label: str
    timestamp: str
    demand_kw: float
    demand_confidence_lower: float
    demand_confidence_upper: float
    solar_kw: float
    solar_confidence_lower: float
    solar_confidence_upper: float
    wind_kw: float
    wind_confidence_lower: float
    wind_confidence_upper: float
    temperature_c: float
    cloud_cover_pct: float
    wind_speed_ms: float
    battery_soc_expected: float
    expected_diesel_kw: float

class ForecastResponse(BaseModel):
    horizon_hours: int
    generated_at: str
    shortfall_warning: Optional[str] = None
    shortfall_details: Optional[str] = None
    points: List[ForecastHourPoint]

# ============================
# Optimization Schemas
# ============================

class OptimizationRequest(BaseModel):
    horizon_hours: int = Field(default=72, ge=24, le=168)
    objective_mode: str = Field(default="balanced")  # cost, balanced, carbon, reliability
    scenario: str = Field(default="normal")
    demand_response_enabled: bool = False
    initial_soc: Optional[float] = None
    custom_assets: Optional[AssetConfig] = None

class DispatchHour(BaseModel):
    hour: int
    time_label: str
    timestamp: str
    solar_kw: float
    wind_kw: float
    battery_charge_kw: float
    battery_discharge_kw: float
    battery_net_kw: float
    battery_soc: float
    diesel_kw: float
    diesel_on: bool
    demand_kw: float
    flexible_shift_kw: float = 0.0
    unserved_kw: float = 0.0
    critical_unserved_kw: float = 0.0
    cost_step_inr: float = 0.0
    co2_step_kg: float = 0.0

class BaselineMetrics(BaseModel):
    name: str
    strategy_description: str
    operating_cost_inr: float
    diesel_liters: float
    co2_emissions_kg: float
    renewable_utilization_pct: float
    reliability_pct: float
    min_battery_soc_pct: float
    unserved_energy_kwh: float

class BaselineComparison(BaseModel):
    diesel_heavy: BaselineMetrics
    reactive: BaselineMetrics
    optimized: BaselineMetrics
    savings_vs_reactive_inr: float
    savings_vs_reactive_pct: float
    diesel_saved_vs_reactive_liters: float
    co2_avoided_vs_reactive_kg: float
    co2_avoided_vs_reactive_pct: float
    renewable_boost_pct: float

class DecisionExplanation(BaseModel):
    id: str
    timestamp_or_period: str
    decision_type: str  # BATTERY_DISPATCH, DIESEL_STRATEGY, LOAD_SHIFT, RESERVE_PROTECTION
    headline: str
    detailed_reason: str
    diesel_avoided_liters: float
    co2_avoided_kg: float
    cost_avoided_inr: float
    reliability_impact: str

class OptimizationResponse(BaseModel):
    status: str  # OPTIMAL, FEASIBLE, INFEASIBLE, FAILED_VALIDATION
    validation_status: str
    horizon_hours: int
    objective_mode: str
    solve_time_ms: float
    total_cost_inr: float
    total_co2_kg: float
    diesel_liters: float
    renewable_utilization_pct: float
    reliability_pct: float
    unserved_energy_kwh: float
    min_battery_soc_pct: float
    schedule: List[DispatchHour]
    explanations: List[DecisionExplanation]
    baseline_comparison: BaselineComparison

# ============================
# Scenario Schemas
# ============================

class ScenarioDetails(BaseModel):
    id: str
    name: str
    badge: str
    description: str
    solar_modifier_pct: float
    wind_modifier_pct: float
    demand_modifier_pct: float
    fuel_price_modifier_pct: float
    initial_soc_override: Optional[float] = None
    icon: str

class ScenarioRunRequest(BaseModel):
    scenario_id: str
    horizon_hours: int = 72
    objective_mode: str = "balanced"

class ScenarioBeforeAfter(BaseModel):
    metric_name: str
    unit: str
    before_value: float
    after_value: float
    delta_value: float
    delta_pct: float
    is_favorable: bool

class ScenarioRunResponse(BaseModel):
    scenario: ScenarioDetails
    summary_alert: str
    operational_takeaway: str
    before_optimization: OptimizationResponse
    after_optimization: OptimizationResponse
    comparisons: List[ScenarioBeforeAfter]

# ============================
# Alert & Event Schemas
# ============================

class AlertItem(BaseModel):
    id: str
    timestamp: str
    severity: str  # info, warning, critical, success
    title: str
    message: str
    recommended_action: Optional[str] = None
    is_active: bool = True
