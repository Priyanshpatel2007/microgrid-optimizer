import React from 'react';
import {
  Sun,
  Cloud,
  CloudLightning,
  TrendingUp,
  Fuel,
  BatteryWarning,
  Wind,
  AlertTriangle,
  Play
} from 'lucide-react';
import { ScenarioDetails } from '../../types/microgrid';

interface ScenarioSelectorProps {
  scenarios: ScenarioDetails[];
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  isLoading: boolean;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  scenarios,
  activeScenarioId,
  onSelectScenario,
  isLoading
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return Sun;
      case 'Cloud': return Cloud;
      case 'CloudLightning': return CloudLightning;
      case 'TrendingUp': return TrendingUp;
      case 'Fuel': return Fuel;
      case 'BatteryWarning': return BatteryWarning;
      case 'Wind': return Wind;
      case 'AlertTriangle': return AlertTriangle;
      default: return Play;
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
            What-If Stress Scenario Matrix
          </h3>
          <p className="text-xs text-slate-400">
            Select an operational disruption to perturb physics and trigger instant MILP re-optimization
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {scenarios.map((sc) => {
          const Icon = getIcon(sc.icon);
          const isActive = activeScenarioId === sc.id;
          const isStorm = sc.id === 'storm';

          return (
            <button
              key={sc.id}
              onClick={() => onSelectScenario(sc.id)}
              disabled={isLoading}
              className={`p-4 rounded-xl text-left border transition-all duration-200 relative overflow-hidden group ${
                isActive
                  ? 'bg-slate-900 border-cyan-500 shadow-lg shadow-cyan-950/60 ring-1 ring-cyan-500/50'
                  : isStorm
                  ? 'bg-slate-950/70 border-amber-500/40 hover:border-amber-400 hover:bg-slate-900/60'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40'
              }`}
            >
              {isStorm && (
                <div className="absolute -top-10 -right-10 w-20 h-20 bg-amber-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform" />
              )}

              <div className="flex items-center justify-between mb-2.5">
                <div className={`p-2 rounded-lg ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950'
                    : isStorm
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-slate-800 text-slate-300'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                    : isStorm
                    ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {sc.badge}
                </span>
              </div>

              <div className="text-xs font-semibold text-slate-100 mb-1">
                {sc.name}
              </div>

              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                {sc.description}
              </p>

              {/* Parameter Modifiers */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5 text-[10px] font-mono">
                {sc.solar_modifier_pct !== 0 && (
                  <span className={`px-1.5 py-0.5 rounded ${sc.solar_modifier_pct < 0 ? 'bg-amber-950/60 text-amber-300' : 'bg-yellow-950/60 text-yellow-300'}`}>
                    Solar {sc.solar_modifier_pct > 0 ? `+${sc.solar_modifier_pct}%` : `${sc.solar_modifier_pct}%`}
                  </span>
                )}
                {sc.wind_modifier_pct !== 0 && (
                  <span className={`px-1.5 py-0.5 rounded ${sc.wind_modifier_pct < 0 ? 'bg-sky-950/60 text-sky-300' : 'bg-sky-950/60 text-sky-300'}`}>
                    Wind {sc.wind_modifier_pct > 0 ? `+${sc.wind_modifier_pct}%` : `${sc.wind_modifier_pct}%`}
                  </span>
                )}
                {sc.demand_modifier_pct !== 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300">
                    Demand +{sc.demand_modifier_pct}%
                  </span>
                )}
                {sc.fuel_price_modifier_pct !== 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-orange-950/60 text-orange-300">
                    Fuel +{sc.fuel_price_modifier_pct}%
                  </span>
                )}
                {sc.id === 'normal' && (
                  <span className="text-slate-500">Nominal 100% Conditions</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
