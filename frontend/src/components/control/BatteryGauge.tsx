import React from 'react';
import { BatteryCharging, Battery, ShieldAlert, Zap, AlertTriangle } from 'lucide-react';
import { AssetConfig } from '../../types/microgrid';

interface BatteryGaugeProps {
  soc: number; // 0 to 100
  chargeKw: number;
  dischargeKw: number;
  assets: AssetConfig | null;
}

export const BatteryGauge: React.FC<BatteryGaugeProps> = ({
  soc,
  chargeKw,
  dischargeKw,
  assets
}) => {
  const reserveSoc = (assets?.battery_reserve_soc ?? 0.25) * 100;
  const minSoc = (assets?.battery_min_soc ?? 0.15) * 100;
  const maxSoc = (assets?.battery_max_soc ?? 0.95) * 100;
  const capacityMwh = ((assets?.battery_capacity_kwh ?? 1200) / 1000).toFixed(1);

  const isCharging = chargeKw > 1.0;
  const isDischarging = dischargeKw > 1.0;
  const isNearReserve = soc <= reserveSoc + 3;

  // Determine color of gauge fill
  const getFillColor = () => {
    if (soc <= minSoc + 2) return 'bg-red-500 shadow-red-500/50';
    if (soc <= reserveSoc) return 'bg-amber-500 shadow-amber-500/50';
    if (soc <= 50) return 'bg-cyan-500 shadow-cyan-500/50';
    return 'bg-emerald-500 shadow-emerald-500/50';
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {isCharging ? (
            <BatteryCharging className="w-5 h-5 text-cyan-400 animate-pulse" />
          ) : (
            <Battery className="w-5 h-5 text-emerald-400" />
          )}
          <div>
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Battery Energy Storage (BESS)
            </h3>
            <span className="text-[10px] font-mono text-slate-400">
              Capacity: {capacityMwh} MWh Li-ion
            </span>
          </div>
        </div>

        {isNearReserve && (
          <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-500/40 text-amber-300 text-[10px] font-mono flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            RESERVE FLOOR ACTIVE
          </span>
        )}
      </div>

      {/* Main SOC Display */}
      <div className="flex items-baseline justify-between my-2">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-mono font-black tracking-tight text-white">
            {soc.toFixed(1)}%
          </span>
          <span className="text-xs font-mono text-slate-400">STATE OF CHARGE</span>
        </div>

        <div className="text-right text-xs font-mono">
          {isCharging && (
            <span className="text-cyan-400 font-bold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> +{chargeKw.toFixed(0)} kW CHARGING
            </span>
          )}
          {isDischarging && (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> -{dischargeKw.toFixed(0)} kW DISCHARGING
            </span>
          )}
          {!isCharging && !isDischarging && (
            <span className="text-slate-500 font-medium">FLOAT / STANDBY</span>
          )}
        </div>
      </div>

      {/* Visual Battery Bar with Reserve Markers */}
      <div className="relative mt-4">
        <div className="h-6 w-full bg-slate-950 rounded-lg p-1 border border-slate-800 flex items-center">
          <div
            style={{ width: `${Math.min(100, Math.max(0, soc))}%` }}
            className={`h-full rounded-md transition-all duration-500 ${getFillColor()} shadow-lg`}
          />
        </div>

        {/* Reserve Marker */}
        <div
          style={{ left: `${reserveSoc}%` }}
          className="absolute -top-1 bottom-0 w-0.5 bg-amber-400/80 z-10 flex flex-col items-center"
        >
          <div className="absolute -top-4 text-[9px] font-mono text-amber-400 font-bold tracking-tight">
            ▼ {reserveSoc.toFixed(0)}%
          </div>
        </div>

        {/* Minimum Cut-off Marker */}
        <div
          style={{ left: `${minSoc}%` }}
          className="absolute -top-1 bottom-0 w-0.5 bg-red-500/80 z-10 flex flex-col items-center"
        >
          <div className="absolute -top-4 text-[9px] font-mono text-red-400 font-bold tracking-tight">
            ▼ {minSoc.toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Threshold Labels */}
      <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-5 pt-2 border-t border-slate-800/80">
        <div>
          Min Cutoff: <strong className="text-red-400">{minSoc.toFixed(0)}%</strong>
        </div>
        <div className="flex items-center gap-1 text-amber-300">
          <ShieldAlert className="w-3 h-3" />
          <span>Emergency Reserve: <strong>{reserveSoc.toFixed(0)}%</strong></span>
        </div>
        <div>
          Max Target: <strong className="text-emerald-400">{maxSoc.toFixed(0)}%</strong>
        </div>
      </div>
    </div>
  );
};
