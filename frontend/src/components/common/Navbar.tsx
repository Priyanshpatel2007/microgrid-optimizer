import React from 'react';
import { Activity, Clock, Zap, Play, RotateCcw, Sparkles } from 'lucide-react';
import { MicrogridStatusResponse } from '../../types/microgrid';

interface NavbarProps {
  status: MicrogridStatusResponse | null;
  onTriggerDemo: () => void;
  onTick: () => void;
  onReset: () => void;
  isDemoActive: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  status,
  onTriggerDemo,
  onTick,
  onReset,
  isDemoActive
}) => {
  return (
    <header className="h-16 bg-slate-950/80 border-b border-slate-800 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Microgrid ID */}
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Zap className="w-5 h-5 text-slate-950 stroke-[2.5]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold tracking-wider text-slate-100 uppercase">
              {status?.system_name || 'Rajpur Off-Grid Community'}
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono tracking-widest bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              {status?.status || 'OPTIMIZED'}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Location: {status?.location || 'Madhya Pradesh, India'}
          </p>
        </div>
      </div>

      {/* Telemetry Clock & Horizon */}
      <div className="hidden md:flex items-center gap-6 text-xs font-mono">
        <div className="flex items-center gap-2 text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-md border border-slate-800">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>TIME: <strong className="text-slate-200">{status?.current_time || '12:00:00 UTC'}</strong></span>
        </div>

        <div className="flex items-center gap-2 text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-md border border-slate-800">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>LOOKAHEAD: <strong className="text-emerald-300">{status?.horizon_hours || 72}H ROLLING</strong></span>
        </div>

        <div className="text-slate-400">
          Last optimized: <span className="text-cyan-400 font-semibold">{status?.last_optimized_minutes_ago ?? 0}m ago</span>
        </div>
      </div>

      {/* Controls & Flagship Demo Tour Button */}
      <div className="flex items-center gap-3">
        {/* Step Virtual Time */}
        <button
          onClick={onTick}
          title="Advance simulation by 15 minutes"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-md border border-slate-700 text-xs font-mono transition-colors"
        >
          <Play className="w-3 h-3 text-cyan-400" />
          <span>+15m Tick</span>
        </button>

        {/* Reset Simulation */}
        <button
          onClick={onReset}
          title="Reset simulation to baseline"
          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-md border border-slate-800 text-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Flagship Demo Tour Button */}
        <button
          onClick={onTriggerDemo}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all shadow-md ${
            isDemoActive
              ? 'bg-amber-500 text-slate-950 shadow-amber-500/30 ring-2 ring-amber-400'
              : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-cyan-500/25'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isDemoActive ? 'EXIT TOUR' : '⚡ JUDGE DEMO TOUR'}</span>
        </button>
      </div>
    </header>
  );
};
