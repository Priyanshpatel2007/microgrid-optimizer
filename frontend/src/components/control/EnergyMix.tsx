import React from 'react';
import { Sun, Wind, Battery, Fuel, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LiveEnergyMixItem } from '../../types/microgrid';

interface EnergyMixProps {
  items: LiveEnergyMixItem[];
  demandKw: number;
}

export const EnergyMix: React.FC<EnergyMixProps> = ({ items, demandKw }) => {
  const totalGen = items.reduce((acc, curr) => acc + curr.current_kw, 0);

  const getSourceIcon = (source: string) => {
    if (source.includes('Solar')) return Sun;
    if (source.includes('Wind')) return Wind;
    if (source.includes('Battery')) return Battery;
    return Fuel;
  };

  const getSourceColor = (source: string) => {
    if (source.includes('Solar')) return { bar: 'bg-yellow-400', text: 'text-yellow-400', border: 'border-yellow-500/40' };
    if (source.includes('Wind')) return { bar: 'bg-sky-400', text: 'text-sky-400', border: 'border-sky-500/40' };
    if (source.includes('Battery')) return { bar: 'bg-emerald-400', text: 'text-emerald-400', border: 'border-emerald-500/40' };
    return { bar: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/40' };
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'RISING' || trend === 'CHARGING') return <TrendingUp className="w-3 h-3 text-emerald-400" />;
    if (trend === 'FALLING' || trend === 'DISCHARGING') return <TrendingDown className="w-3 h-3 text-amber-400" />;
    return <Minus className="w-3 h-3 text-slate-500" />;
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
            Live Generation Mix & Balance
          </h3>
          <p className="text-xs text-slate-400">
            Real-time supply vs aggregate community demand
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="bg-slate-950 px-3 py-1 rounded border border-slate-800">
            Total Supply: <strong className="text-cyan-400">{totalGen.toFixed(0)} kW</strong>
          </div>
          <div className="bg-slate-950 px-3 py-1 rounded border border-slate-800">
            Demand: <strong className="text-emerald-400">{demandKw.toFixed(0)} kW</strong>
          </div>
        </div>
      </div>

      {/* Stacked Energy Mix Bar */}
      <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex shadow-inner border border-slate-800 my-4">
        {items.map((item, idx) => {
          const colors = getSourceColor(item.source);
          const widthPct = Math.max(0, item.percentage);
          if (widthPct <= 0) return null;
          return (
            <div
              key={idx}
              style={{ width: `${widthPct}%` }}
              className={`${colors.bar} h-full transition-all duration-500 relative group cursor-pointer`}
              title={`${item.source}: ${item.current_kw.toFixed(1)} kW (${item.percentage.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      {/* Grid of 4 Source Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {items.map((item, idx) => {
          const Icon = getSourceIcon(item.source);
          const colors = getSourceColor(item.source);

          return (
            <div
              key={idx}
              className={`p-3.5 rounded-lg bg-slate-950/60 border ${colors.border} flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${colors.text}`} />
                  <span className="text-xs font-semibold text-slate-200">{item.source}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400">
                  {getTrendIcon(item.trend)}
                  <span>{item.trend}</span>
                </div>
              </div>

              <div className="flex items-baseline justify-between my-1">
                <div className="font-mono text-xl font-bold text-white">
                  {item.current_kw.toFixed(0)}{' '}
                  <span className="text-xs font-normal text-slate-400">kW</span>
                </div>
                <div className={`font-mono text-sm font-bold ${colors.text}`}>
                  {item.percentage.toFixed(1)}%
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>Availability:</span>
                <span className="text-slate-300 font-medium">{item.availability_kw.toFixed(0)} kW max</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
