import React from 'react';
import { Scale, CheckCircle2, TrendingDown, ArrowDownRight, Fuel, Leaf, IndianRupee, ShieldCheck } from 'lucide-react';
import { BaselineComparison } from '../types/microgrid';

interface ScenariosPageProps {
  baselines: BaselineComparison | null;
}

export const ScenariosPage: React.FC<ScenariosPageProps> = ({ baselines }) => {
  if (!baselines) return null;

  const { diesel_heavy, reactive, optimized, savings_vs_reactive_inr, savings_vs_reactive_pct, diesel_saved_vs_reactive_liters, co2_avoided_vs_reactive_kg, co2_avoided_vs_reactive_pct, renewable_boost_pct } = baselines;

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
          <Scale className="w-5 h-5 text-cyan-400" />
          <span>Dispatch Strategy Benchmarking</span>
        </h2>
        <p className="text-xs text-slate-400">
          Rigorous mathematical comparison proving the superiority of 72h lookahead MILP optimization against industry heuristics
        </p>
      </div>

      {/* Flagship Headline Savings Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-cyan-950/50 border border-emerald-500/40 backdrop-blur-md">
        <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider mb-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Proven Value Proposition vs Reactive Heuristics</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2 font-mono">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 uppercase">Monetary Cost Reduction</div>
            <div className="text-2xl font-black text-cyan-400 my-1">
              ₹{savings_vs_reactive_inr.toLocaleString()}
            </div>
            <div className="text-xs text-emerald-400 font-bold">
              ▼ {savings_vs_reactive_pct.toFixed(1)}% savings
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 uppercase">Diesel Fuel Eliminated</div>
            <div className="text-2xl font-black text-orange-400 my-1">
              {diesel_saved_vs_reactive_liters.toFixed(1)} Liters
            </div>
            <div className="text-xs text-emerald-400 font-bold">
              Strategic battery peak-shaving
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 uppercase">CO2 Emissions Avoided</div>
            <div className="text-2xl font-black text-emerald-400 my-1">
              {co2_avoided_vs_reactive_kg.toFixed(0)} kg CO2
            </div>
            <div className="text-xs text-emerald-400 font-bold">
              ▼ {co2_avoided_vs_reactive_pct.toFixed(1)}% cleaner
            </div>
          </div>
        </div>
      </div>

      {/* Comparative Strategy Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
        <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase mb-4">
          Head-to-Head Architectural Strategy Comparison
        </h3>

        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Strategy Architecture</th>
                <th className="p-4">Operating Cost</th>
                <th className="p-4">Diesel Consumed</th>
                <th className="p-4">CO2 Emissions</th>
                <th className="p-4">Renewable Util</th>
                <th className="p-4">Min Battery SOC</th>
                <th className="p-4">Reliability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {/* Diesel Heavy */}
              <tr className="hover:bg-slate-800/30">
                <td className="p-4">
                  <div className="font-bold text-slate-200">{diesel_heavy.name}</div>
                  <div className="text-[10px] text-slate-500 max-w-xs leading-tight mt-0.5">
                    {diesel_heavy.strategy_description}
                  </div>
                </td>
                <td className="p-4 font-bold text-slate-300">₹{diesel_heavy.operating_cost_inr.toLocaleString()}</td>
                <td className="p-4 text-orange-400 font-bold">{diesel_heavy.diesel_liters.toFixed(1)} L</td>
                <td className="p-4 text-slate-300">{diesel_heavy.co2_emissions_kg.toFixed(0)} kg</td>
                <td className="p-4 text-slate-400">{diesel_heavy.renewable_utilization_pct.toFixed(1)}%</td>
                <td className="p-4 text-slate-400">{diesel_heavy.min_battery_soc_pct.toFixed(1)}%</td>
                <td className="p-4 text-emerald-400 font-bold">{diesel_heavy.reliability_pct.toFixed(1)}%</td>
              </tr>

              {/* Reactive Greedy */}
              <tr className="hover:bg-slate-800/30">
                <td className="p-4">
                  <div className="font-bold text-amber-300">{reactive.name}</div>
                  <div className="text-[10px] text-slate-500 max-w-xs leading-tight mt-0.5">
                    {reactive.strategy_description}
                  </div>
                </td>
                <td className="p-4 font-bold text-slate-200">₹{reactive.operating_cost_inr.toLocaleString()}</td>
                <td className="p-4 text-orange-400 font-bold">{reactive.diesel_liters.toFixed(1)} L</td>
                <td className="p-4 text-slate-200">{reactive.co2_emissions_kg.toFixed(0)} kg</td>
                <td className="p-4 text-yellow-400">{reactive.renewable_utilization_pct.toFixed(1)}%</td>
                <td className="p-4 text-amber-400">{reactive.min_battery_soc_pct.toFixed(1)}%</td>
                <td className="p-4 text-emerald-400 font-bold">{reactive.reliability_pct.toFixed(1)}%</td>
              </tr>

              {/* AI Predictive Optimizer */}
              <tr className="bg-cyan-950/20 hover:bg-cyan-950/30 border-t-2 border-cyan-500/50">
                <td className="p-4">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span>{optimized.name}</span>
                  </div>
                  <div className="text-[10px] text-cyan-400/80 max-w-xs leading-tight mt-0.5">
                    {optimized.strategy_description}
                  </div>
                </td>
                <td className="p-4 font-black text-cyan-300 text-sm">₹{optimized.operating_cost_inr.toLocaleString()}</td>
                <td className="p-4 font-black text-orange-400 text-sm">{optimized.diesel_liters.toFixed(1)} L</td>
                <td className="p-4 font-black text-emerald-400 text-sm">{optimized.co2_emissions_kg.toFixed(0)} kg</td>
                <td className="p-4 font-bold text-yellow-400">{optimized.renewable_utilization_pct.toFixed(1)}%</td>
                <td className="p-4 font-bold text-slate-200">{optimized.min_battery_soc_pct.toFixed(1)}%</td>
                <td className="p-4 font-black text-emerald-400">{optimized.reliability_pct.toFixed(2)}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
