import React from 'react';
import { HelpCircle, BatteryCharging, Fuel, ShieldCheck, ArrowRight, TrendingDown } from 'lucide-react';
import { DecisionExplanation } from '../../types/microgrid';

interface DecisionExplanationCardProps {
  explanations: DecisionExplanation[];
}

export const DecisionExplanationCard: React.FC<DecisionExplanationCardProps> = ({ explanations }) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'BATTERY_DISPATCH': return BatteryCharging;
      case 'DIESEL_STRATEGY': return Fuel;
      case 'RESERVE_PROTECTION': return ShieldCheck;
      default: return HelpCircle;
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Explainability Core: Why Did The Optimizer Do This?
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Causal attribution explaining mathematical setpoints, avoided externalities, and binding constraints
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {explanations.map((exp) => {
          const Icon = getIcon(exp.decision_type);

          return (
            <div
              key={exp.id}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 flex flex-col justify-between hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-300 border border-slate-700">
                    {exp.timestamp_or_period}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    {exp.decision_type.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-start gap-3 my-2">
                  <div className="p-2 rounded-lg bg-cyan-950/80 text-cyan-400 shrink-0 border border-cyan-500/30">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-100 leading-snug">
                      {exp.headline}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {exp.detailed_reason}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quantified Impact Ledger */}
              <div className="mt-3 pt-3 border-t border-slate-800/80">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-emerald-400" />
                  <span>Calculated Operational Savings</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Diesel Avoided</div>
                    <div className="font-bold text-orange-400">{exp.diesel_avoided_liters.toFixed(1)} L</div>
                  </div>
                  <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400">CO2 Avoided</div>
                    <div className="font-bold text-emerald-400">{exp.co2_avoided_kg.toFixed(0)} kg</div>
                  </div>
                  <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Cost Avoided</div>
                    <div className="font-bold text-cyan-400">₹{exp.cost_avoided_inr.toFixed(0)}</div>
                  </div>
                </div>
                <div className="mt-2 text-[10px] font-mono text-emerald-400/90 text-right">
                  ✓ {exp.reliability_impact}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
