import React from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Zap, AlertTriangle, Sparkles } from 'lucide-react';
import { ScenarioRunResponse } from '../../types/microgrid';

interface BeforeAfterComparisonProps {
  data: ScenarioRunResponse | null;
}

export const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({ data }) => {
  if (!data) return null;

  const { scenario, summary_alert, operational_takeaway, before_optimization, after_optimization, comparisons } = data;

  const isStorm = scenario.id === 'storm';

  return (
    <div className="space-y-6">
      {/* Event Notification Callout Banner */}
      <div className={`p-5 rounded-xl border relative overflow-hidden backdrop-blur-md ${
        isStorm
          ? 'bg-amber-950/30 border-amber-500/60 text-amber-200'
          : 'bg-slate-900/80 border-cyan-500/40 text-slate-200'
      }`}>
        <div className="flex items-start gap-4">
          <div className={`p-2.5 rounded-lg shrink-0 ${isStorm ? 'bg-amber-500/20 text-amber-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
            {isStorm ? <AlertTriangle className="w-5 h-5 animate-pulse" /> : <Sparkles className="w-5 h-5" />}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-slate-950 border border-slate-700">
                {summary_alert}
              </span>
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Critical Loads Protected
              </span>
            </div>
            <p className="text-sm font-medium text-slate-100 leading-relaxed mt-2">
              {operational_takeaway}
            </p>
          </div>
        </div>
      </div>

      {/* Before vs After Detailed Metrics Comparison */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Operational Impact: Baseline vs Perturbed Re-Optimization
            </h3>
            <p className="text-xs text-slate-400">
              Direct mathematical comparison across cost, emissions, fuel, and grid stability
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="w-3 h-3 rounded-full bg-slate-700" />
            <span className="text-slate-400">Before (Normal)</span>
            <span className="text-slate-600">vs</span>
            <span className="w-3 h-3 rounded-full bg-cyan-400" />
            <span className="text-cyan-300 font-semibold">After ({scenario.name})</span>
          </div>
        </div>

        {/* Comparison Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comparisons.map((c, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                <span>{c.metric_name}</span>
                <span className="text-[10px] text-slate-500">{c.unit}</span>
              </div>

              {/* Before vs After Flow */}
              <div className="flex items-center justify-between my-2">
                <div className="text-left">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">BEFORE</div>
                  <div className="text-lg font-mono font-bold text-slate-300">
                    {c.before_value.toLocaleString()}
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-600" />

                <div className="text-right">
                  <div className="text-[10px] font-mono text-cyan-400 uppercase">AFTER RE-OPT</div>
                  <div className="text-lg font-mono font-bold text-white">
                    {c.after_value.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Delta Badge */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Delta Variance:</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  c.delta_value === 0 ? 'bg-slate-800 text-slate-300' :
                  c.is_favorable
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                    : 'bg-amber-950 text-amber-300 border border-amber-800/40'
                }`}>
                  {c.delta_value > 0 ? `+${c.delta_value.toLocaleString()}` : c.delta_value.toLocaleString()} ({c.delta_pct > 0 ? `+${c.delta_pct}%` : `${c.delta_pct}%`})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
