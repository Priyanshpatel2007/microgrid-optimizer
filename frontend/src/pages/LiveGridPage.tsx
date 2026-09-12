import React from 'react';
import { Activity, Zap, Cpu, ArrowDownUp, CheckCircle2 } from 'lucide-react';
import { MicrogridStatusResponse, AssetConfig } from '../types/microgrid';
import { PowerFlow } from '../components/control/PowerFlow';
import { EnergyMix } from '../components/control/EnergyMix';
import { BatteryGauge } from '../components/control/BatteryGauge';

interface LiveGridPageProps {
  status: MicrogridStatusResponse | null;
  assets: AssetConfig | null;
}

export const LiveGridPage: React.FC<LiveGridPageProps> = ({ status, assets }) => {
  const flow = status?.power_flow;
  const kpis = status?.kpis;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span>Live Grid Power Flow & Bus Telemetry</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time energy flows across generation, storage, inverter, and prioritized consumer circuits
          </p>
        </div>
      </div>

      {/* Main Flow Component */}
      <PowerFlow flow={flow ?? null} />

      {/* Secondary Row: Live Mix & Battery Storage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <EnergyMix items={status?.energy_mix ?? []} demandKw={flow?.community_demand_kw ?? 450} />
        </div>
        <div>
          <BatteryGauge
            soc={kpis?.battery_soc_pct ?? 65}
            chargeKw={flow?.battery_mode === 'CHARGING' ? Math.abs(flow?.battery_kw ?? 0) : 0}
            dischargeKw={flow?.battery_mode === 'DISCHARGING' ? (flow?.battery_kw ?? 0) : 0}
            assets={assets}
          />
        </div>
      </div>

      {/* Load Prioritization Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30 text-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-400">
              Tier 1: Critical Facilities
            </span>
            <span className="px-2 py-0.5 rounded bg-red-900/60 text-[10px] font-mono">100% SLA</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white my-1">
            {flow?.critical_load_kw.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Primary Health Center vaccine storage cold-chain, reverse osmosis clean water pumping, and disaster cellular tower.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              Tier 2: Domestic & School
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400">Normal</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white my-1">
            {flow?.important_load_kw.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            450 residential dwellings, primary school fans and lighting, and community streetlights.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-cyan-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Tier 3: Flexible (DR)
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-900/60 text-[10px] font-mono">Shiftable</span>
          </div>
          <div className="text-2xl font-mono font-bold text-white my-1">
            {flow?.flexible_load_kw.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Community electric rickshaw fast-charging depot, agricultural deep-well irrigation pumps, and local ice manufacturing plant.
          </p>
        </div>
      </div>
    </div>
  );
};
