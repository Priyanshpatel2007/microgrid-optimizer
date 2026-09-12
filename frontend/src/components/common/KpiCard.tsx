import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  icon: LucideIcon;
  variant?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate' | 'solar' | 'wind' | 'battery' | 'diesel';
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  unit,
  subtext,
  icon: Icon,
  variant = 'cyan',
  trend,
  trendValue
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'solar':
        return {
          border: 'border-yellow-500/30 hover:border-yellow-500/50',
          iconBg: 'bg-yellow-500/10 text-yellow-400',
          glow: 'from-yellow-500/5',
          text: 'text-yellow-400'
        };
      case 'wind':
        return {
          border: 'border-sky-500/30 hover:border-sky-500/50',
          iconBg: 'bg-sky-500/10 text-sky-400',
          glow: 'from-sky-500/5',
          text: 'text-sky-400'
        };
      case 'battery':
      case 'emerald':
        return {
          border: 'border-emerald-500/30 hover:border-emerald-500/50',
          iconBg: 'bg-emerald-500/10 text-emerald-400',
          glow: 'from-emerald-500/5',
          text: 'text-emerald-400'
        };
      case 'diesel':
      case 'rose':
        return {
          border: 'border-orange-500/30 hover:border-orange-500/50',
          iconBg: 'bg-orange-500/10 text-orange-400',
          glow: 'from-orange-500/5',
          text: 'text-orange-400'
        };
      case 'amber':
        return {
          border: 'border-amber-500/30 hover:border-amber-500/50',
          iconBg: 'bg-amber-500/10 text-amber-400',
          glow: 'from-amber-500/5',
          text: 'text-amber-400'
        };
      case 'cyan':
      default:
        return {
          border: 'border-cyan-500/30 hover:border-cyan-500/50',
          iconBg: 'bg-cyan-500/10 text-cyan-400',
          glow: 'from-cyan-500/5',
          text: 'text-cyan-400'
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`relative overflow-hidden bg-slate-900/70 border ${styles.border} rounded-xl p-4 transition-all duration-200 shadow-md backdrop-blur-sm group`}>
      {/* Subtle top glow gradient */}
      <div className={`absolute -top-12 -right-12 w-28 h-28 rounded-full bg-gradient-to-br ${styles.glow} to-transparent blur-xl pointer-events-none group-hover:scale-125 transition-transform`} />

      <div className="flex items-start justify-between">
        <span className="text-[11px] font-mono tracking-wider text-slate-400 uppercase">
          {label}
        </span>
        <div className={`p-2 rounded-lg ${styles.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold font-mono tracking-tight text-white">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-mono font-medium text-slate-400">
            {unit}
          </span>
        )}
      </div>

      {(subtext || trendValue) && (
        <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
          {subtext && <span className="text-slate-400">{subtext}</span>}
          {trendValue && (
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
              trend === 'up' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40' :
              trend === 'down' ? 'bg-rose-950 text-rose-400 border border-rose-800/40' :
              'bg-slate-800 text-slate-300'
            }`}>
              {trendValue}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
