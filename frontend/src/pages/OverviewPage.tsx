import React from 'react';
import {
  Zap,
  Battery,
  Leaf,
  Fuel,
  IndianRupee,
  CloudLightning,
  ShieldCheck,
  Percent,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import {
  MicrogridStatusResponse,
  OptimizationResponse,
  ForecastResponse,
  AlertItem,
  DecisionExplanation
} from '../types/microgrid';
import { KpiCard } from '../components/common/KpiCard';
import { PowerFlow } from '../components/control/PowerFlow';
import { EnergyMix } from '../components/control/EnergyMix';
import { BatteryGauge } from '../components/control/BatteryGauge';
import { ForecastChart } from '../components/forecast/ForecastChart';
import { DecisionExplanationCard } from '../components/explain/DecisionExplanationCard';
import { NavPage } from '../components/common/Sidebar';

interface OverviewPageProps {
  status: MicrogridStatusResponse | null;
  optimization: OptimizationResponse | null;
  forecast: ForecastResponse | null;
  alerts: AlertItem[];
  explanations: DecisionExplanation[];
  onNavigate: (page: NavPage) => void;
  horizonHours: number;
  onHorizonChange: (hours: number) => void;
  onTriggerScenario: (scenarioId: string) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  status,
  optimization,
  forecast,
  alerts,
  explanations,
  onNavigate,
  horizonHours,
  onHorizonChange,
  onTriggerScenario
}) => {
  const kpis = status?.kpis;

  return (
    <div className="space-y-6 pb-12">
      {/* Alert Notices if any critical alerts are active */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono backdrop-blur-md ${
                al.severity === 'critical'
                  ? 'bg-red-950/40 border-red-500/60 text-red-200'
                  : al.severity === 'warning'
                  ? 'bg-amber-950/40 border-amber-500/60 text-amber-200'
                  : al.severity === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${
                  al.severity === 'critical' ? 'bg-red-400 animate-ping' :
                  al.severity === 'warning' ? 'bg-amber-400' :
                  'bg-emerald-400'
                }`} />
                <div>
                  <strong className="tracking-wide">{al.title}:</strong>{' '}
                  <span className="text-slate-200">{al.message}</span>
                </div>
              </div>
              {al.recommended_action && (
                <span className="hidden md:inline-block text-[11px] text-slate-400">
                  Action: {al.recommended_action}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Row 1: Primary Real-Time KPI Telemetry Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="Current Demand"
          value={kpis ? kpis.current_demand_kw.toFixed(0) : '450'}
          unit="kW"
          subtext="Aggregate community load"
          icon={Zap}
          variant="cyan"
        />

        <KpiCard
          label="Battery Storage"
          value={kpis ? kpis.battery_soc_pct.toFixed(1) : '65.0'}
          unit="% SOC"
          subtext="Reserve floor 25% protected"
          icon={Battery}
          variant="battery"
          trend={kpis && kpis.battery_soc_pct > 35 ? 'up' : 'down'}
          trendValue={status?.power_flow.battery_mode || 'CHARGING'}
        />

        <KpiCard
          label="Renewable Share"
          value={kpis ? kpis.renewable_share_pct.toFixed(1) : '78.0'}
          unit="%"
          subtext="Solar + Wind penetration"
          icon={Leaf}
          variant="emerald"
        />

        <KpiCard
          label="Diesel Backup"
          value={
            status?.power_flow.diesel_status === 'RUNNING'
              ? `${(kpis?.diesel_consumption_lph ?? 12).toFixed(1)}`
              : 'OFF'
          }
          unit={status?.power_flow.diesel_status === 'RUNNING' ? 'L / h' : ''}
          subtext={status?.power_flow.diesel_status === 'RUNNING' ? 'Running at optimal efficiency' : 'Generator in standby'}
          icon={Fuel}
          variant={status?.power_flow.diesel_status === 'RUNNING' ? 'diesel' : 'slate'}
        />
      </div>

      {/* Row 1.5: Secondary Performance & Sustainability Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="Operating Cost"
          value={kpis ? `₹${kpis.operating_cost_per_day_inr.toLocaleString()}` : '₹4,200'}
          unit="/ day"
          subtext="Fuel + generator overhead"
          icon={IndianRupee}
          variant="amber"
        />

        <KpiCard
          label="CO2 Emissions"
          value={kpis ? kpis.co2_emissions_per_day_kg.toLocaleString() : '520'}
          unit="kg CO2e"
          subtext="-74% vs diesel baseline"
          icon={CloudLightning}
          variant="rose"
        />

        <KpiCard
          label="Grid Reliability"
          value={kpis ? kpis.reliability_pct.toFixed(2) : '99.98'}
          unit="%"
          subtext="100% Critical load uptime"
          icon={ShieldCheck}
          variant="emerald"
        />

        <KpiCard
          label="Renewable Utilization"
          value={kpis ? kpis.renewable_utilization_pct.toFixed(1) : '92.4'}
          unit="%"
          subtext="Minimal clean curtailment"
          icon={Percent}
          variant="cyan"
        />
      </div>

      {/* Row 2: Live Power Flow & Battery Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PowerFlow flow={status?.power_flow ?? null} />
        </div>
        <div>
          <BatteryGauge
            soc={kpis?.battery_soc_pct ?? 65}
            chargeKw={status?.power_flow.battery_mode === 'CHARGING' ? Math.abs(status?.power_flow.battery_kw ?? 0) : 0}
            dischargeKw={status?.power_flow.battery_mode === 'DISCHARGING' ? (status?.power_flow.battery_kw ?? 0) : 0}
            assets={null}
          />
        </div>
      </div>

      {/* Row 3: Live Energy Mix Bar & Asset Status */}
      <EnergyMix
        items={status?.energy_mix ?? []}
        demandKw={kpis?.current_demand_kw ?? 450}
      />

      {/* Row 4: 24-72h Forecast Viewer */}
      {forecast && (
        <ForecastChart
          points={forecast.points}
          horizonHours={horizonHours}
          onHorizonChange={onHorizonChange}
          shortfallWarning={forecast.shortfall_warning}
          shortfallDetails={forecast.shortfall_details}
        />
      )}

      {/* Row 5: Decision Explanation Engine */}
      <DecisionExplanationCard explanations={explanations} />

      {/* Row 6: Quick What-If Flagship Storm Launcher Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider mb-1">
            <CloudLightning className="w-4 h-4" />
            <span>Stress Test Simulation</span>
          </div>
          <h3 className="text-base font-bold text-white">
            Evaluate Extreme Weather: Monsoon Storm Disturbance
          </h3>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Simulate a 70% drop in solar irradiance and 40% loss of wind speed. Observe the AI optimizer dynamically adapt dispatches, preserve battery reserves, and keep healthcare clinics powered.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onTriggerScenario('storm')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold font-mono text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
          >
            <span>Trigger Storm Scenario</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
