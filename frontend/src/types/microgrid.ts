export interface AssetConfig {
  solar_capacity_kw: number;
  wind_capacity_kw: number;
  battery_capacity_kwh: number;
  battery_max_charge_kw: number;
  battery_max_discharge_kw: number;
  battery_min_soc: number;
  battery_max_soc: number;
  battery_reserve_soc: number;
  battery_charge_efficiency: number;
  battery_discharge_efficiency: number;
  diesel_capacity_kw: number;
  diesel_min_load_kw: number;
  diesel_fuel_price_per_liter: number;
  diesel_emissions_factor: number;
  diesel_kwh_per_liter: number;
  community_demand_scale: number;
}

export interface MicrogridPreset {
  id: string;
  name: string;
  description: string;
  location: string;
  assets: AssetConfig;
  community_size_households: number;
  critical_facilities: string[];
}

export interface KpiCardMetrics {
  current_demand_kw: number;
  battery_soc_pct: number;
  renewable_share_pct: number;
  diesel_consumption_lph: number;
  operating_cost_per_day_inr: number;
  co2_emissions_per_day_kg: number;
  reliability_pct: number;
  renewable_utilization_pct: number;
}

export interface LiveEnergyMixItem {
  source: string;
  current_kw: number;
  percentage: number;
  status: string;
  trend: string;
  availability_kw: number;
}

export interface PowerFlowState {
  solar_kw: number;
  wind_kw: number;
  battery_kw: number;
  battery_mode: 'CHARGING' | 'IDLE' | 'DISCHARGING';
  diesel_kw: number;
  diesel_status: 'OFF' | 'STANDBY' | 'RUNNING';
  bus_total_supply_kw: number;
  community_demand_kw: number;
  critical_load_kw: number;
  important_load_kw: number;
  flexible_load_kw: number;
  unserved_kw: number;
}

export interface MicrogridStatusResponse {
  system_name: string;
  location: string;
  status: string;
  current_time: string;
  horizon_hours: number;
  last_optimized_minutes_ago: number;
  active_scenario: string;
  kpis: KpiCardMetrics;
  energy_mix: LiveEnergyMixItem[];
  power_flow: PowerFlowState;
}

export interface ForecastHourPoint {
  hour: number;
  time_label: string;
  timestamp: string;
  demand_kw: number;
  demand_confidence_lower: number;
  demand_confidence_upper: number;
  solar_kw: number;
  solar_confidence_lower: number;
  solar_confidence_upper: number;
  wind_kw: number;
  wind_confidence_lower: number;
  wind_confidence_upper: number;
  temperature_c: number;
  cloud_cover_pct: number;
  wind_speed_ms: number;
  battery_soc_expected: number;
  expected_diesel_kw: number;
}

export interface ForecastResponse {
  horizon_hours: number;
  generated_at: string;
  shortfall_warning?: string | null;
  shortfall_details?: string | null;
  points: ForecastHourPoint[];
}

export interface DispatchHour {
  hour: number;
  time_label: string;
  timestamp: string;
  solar_kw: number;
  wind_kw: number;
  battery_charge_kw: number;
  battery_discharge_kw: number;
  battery_net_kw: number;
  battery_soc: number;
  diesel_kw: number;
  diesel_on: boolean;
  demand_kw: number;
  flexible_shift_kw: number;
  unserved_kw: number;
  critical_unserved_kw: number;
  cost_step_inr: number;
  co2_step_kg: number;
}

export interface BaselineMetrics {
  name: string;
  strategy_description: string;
  operating_cost_inr: number;
  diesel_liters: number;
  co2_emissions_kg: number;
  renewable_utilization_pct: number;
  reliability_pct: number;
  min_battery_soc_pct: number;
  unserved_energy_kwh: number;
}

export interface BaselineComparison {
  diesel_heavy: BaselineMetrics;
  reactive: BaselineMetrics;
  optimized: BaselineMetrics;
  savings_vs_reactive_inr: number;
  savings_vs_reactive_pct: number;
  diesel_saved_vs_reactive_liters: number;
  co2_avoided_vs_reactive_kg: number;
  co2_avoided_vs_reactive_pct: number;
  renewable_boost_pct: number;
}

export interface DecisionExplanation {
  id: string;
  timestamp_or_period: string;
  decision_type: string;
  headline: string;
  detailed_reason: string;
  diesel_avoided_liters: number;
  co2_avoided_kg: number;
  cost_avoided_inr: number;
  reliability_impact: string;
}

export interface OptimizationResponse {
  status: string;
  validation_status: string;
  horizon_hours: number;
  objective_mode: string;
  solve_time_ms: number;
  total_cost_inr: number;
  total_co2_kg: number;
  diesel_liters: number;
  renewable_utilization_pct: number;
  reliability_pct: number;
  unserved_energy_kwh: number;
  min_battery_soc_pct: number;
  schedule: DispatchHour[];
  explanations: DecisionExplanation[];
  baseline_comparison: BaselineComparison;
}

export interface ScenarioDetails {
  id: string;
  name: string;
  badge: string;
  description: string;
  solar_modifier_pct: number;
  wind_modifier_pct: number;
  demand_modifier_pct: number;
  fuel_price_modifier_pct: number;
  initial_soc_override?: number | null;
  icon: string;
}

export interface ScenarioBeforeAfter {
  metric_name: string;
  unit: string;
  before_value: number;
  after_value: number;
  delta_value: number;
  delta_pct: number;
  is_favorable: boolean;
}

export interface ScenarioRunResponse {
  scenario: ScenarioDetails;
  summary_alert: string;
  operational_takeaway: string;
  before_optimization: OptimizationResponse;
  after_optimization: OptimizationResponse;
  comparisons: ScenarioBeforeAfter[];
}

export interface AlertItem {
  id: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  message: string;
  recommended_action?: string | null;
  is_active: boolean;
}
