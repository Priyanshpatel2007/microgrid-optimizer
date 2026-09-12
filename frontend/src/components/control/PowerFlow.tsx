import React from 'react';
import { Sun, Wind, BatteryCharging, Battery, Fuel, Users, ShieldAlert, Cpu } from 'lucide-react';
import { PowerFlowState } from '../../types/microgrid';

interface PowerFlowProps {
  flow: PowerFlowState | null;
}

export const PowerFlow: React.FC<PowerFlowProps> = ({ flow }) => {
  if (!flow) return null;

  const {
    solar_kw,
    wind_kw,
    battery_kw,
    battery_mode,
    diesel_kw,
    diesel_status,
    bus_total_supply_kw,
    community_demand_kw,
    critical_load_kw,
    important_load_kw,
    flexible_load_kw,
  } = flow;

  const isSolarActive = solar_kw > 1.0;
  const isWindActive = wind_kw > 1.0;
  const isBatteryDischarging = battery_mode === 'DISCHARGING';
  const isBatteryCharging = battery_mode === 'CHARGING';
  const isDieselRunning = diesel_status === 'RUNNING';

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
            Live Microgrid Power Flow
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400">Total Bus Generation:</span>
          <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold">
            {bus_total_supply_kw.toFixed(1)} kW
          </span>
          <span className="text-slate-500">⇄</span>
          <span className="text-slate-400">Demand:</span>
          <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">
            {community_demand_kw.toFixed(1)} kW
          </span>
        </div>
      </div>

      {/* Interactive Flow Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative py-2">
        {/* Column 1: Generation Sources & Battery */}
        <div className="space-y-3">
          {/* Solar Card */}
          <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
            isSolarActive ? 'bg-yellow-950/20 border-yellow-500/40 text-yellow-300 shadow-sm shadow-yellow-500/10' : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${isSolarActive ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-900 text-slate-600'}`}>
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">SOLAR ARRAY</div>
                <div className="text-[10px] font-mono text-slate-400">Photovoltaic Farm</div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold">{solar_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>

          {/* Wind Card */}
          <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
            isWindActive ? 'bg-sky-950/20 border-sky-500/40 text-sky-300 shadow-sm shadow-sky-500/10' : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${isWindActive ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-900 text-slate-600'}`}>
                <Wind className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">WIND TURBINE</div>
                <div className="text-[10px] font-mono text-slate-400">Highland Turbine</div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold">{wind_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>

          {/* Battery Storage Card */}
          <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
            isBatteryDischarging ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300' :
            isBatteryCharging ? 'bg-cyan-950/30 border-cyan-500/50 text-cyan-300' :
            'bg-slate-950/40 border-slate-800/80 text-slate-400'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${
                isBatteryDischarging ? 'bg-emerald-500/20 text-emerald-400' :
                isBatteryCharging ? 'bg-cyan-500/20 text-cyan-400' :
                'bg-slate-900 text-slate-500'
              }`}>
                {isBatteryCharging ? <BatteryCharging className="w-4 h-4 animate-bounce" /> : <Battery className="w-4 h-4" />}
              </div>
              <div>
                <div className="text-xs font-semibold">BESS STORAGE</div>
                <div className="text-[10px] font-mono text-slate-400">
                  {battery_mode}
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold">{Math.abs(battery_kw).toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>

          {/* Diesel Generator Card */}
          <div className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
            isDieselRunning ? 'bg-orange-950/30 border-orange-500/60 text-orange-300 animate-pulse-slow' : 'bg-slate-950/40 border-slate-800/80 text-slate-500'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${isDieselRunning ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-900 text-slate-600'}`}>
                <Fuel className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold">DIESEL GENSET</div>
                <div className="text-[10px] font-mono text-slate-400">
                  STATUS: <strong className={isDieselRunning ? 'text-orange-400' : 'text-slate-500'}>{diesel_status}</strong>
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold">{diesel_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>
        </div>

        {/* Column 2: Central AC Microgrid Bus */}
        <div className="flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-w-[220px] bg-slate-950 border-2 border-cyan-500/50 rounded-xl p-4 text-center shadow-xl shadow-cyan-950/40 group">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-cyan-950 border border-cyan-500/60 rounded text-[9px] font-mono text-cyan-300 font-bold uppercase tracking-wider">
              415V AC SYNCHRONOUS BUS
            </div>

            <div className="my-2 space-y-1">
              <div className="text-2xl font-mono font-extrabold text-cyan-400">
                {bus_total_supply_kw.toFixed(0)} <span className="text-xs font-normal text-slate-400">kW</span>
              </div>
              <div className="text-[10px] font-mono text-emerald-400 flex items-center justify-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>FREQUENCY: 50.0 Hz</span>
              </div>
            </div>

            <div className="text-[9px] font-mono text-slate-400 border-t border-slate-800/80 pt-1.5">
              Power Balance: <span className="text-cyan-300 font-bold">100.0% Stable</span>
            </div>
          </div>
        </div>

        {/* Column 3: Load Categories */}
        <div className="space-y-3">
          {/* Critical Hospital Load */}
          <div className="p-3 rounded-lg border border-red-500/40 bg-red-950/20 text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-red-500/20 text-red-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <span>CRITICAL LOADS</span>
                  <span className="px-1 py-0.2 rounded text-[8px] bg-red-900/60 text-red-200">PRIORITY 1</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">Clinic, Vaccines, RO Water</div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold text-white">{critical_load_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>

          {/* Important Domestic Load */}
          <div className="p-3 rounded-lg border border-slate-800 bg-slate-950/60 text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-slate-800 text-slate-400">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <span>IMPORTANT LOADS</span>
                  <span className="px-1 py-0.2 rounded text-[8px] bg-slate-800 text-slate-300">PRIORITY 2</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">Homes, School, Streetlights</div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold text-white">{important_load_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>

          {/* Flexible Load (DR) */}
          <div className="p-3 rounded-lg border border-cyan-500/30 bg-cyan-950/20 text-cyan-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-cyan-500/20 text-cyan-400">
                <BatteryCharging className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <span>FLEXIBLE LOADS</span>
                  <span className="px-1 py-0.2 rounded text-[8px] bg-cyan-900/60 text-cyan-200">DEMAND RESPONSE</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">EV Tuk-Tuks, Agri Pumps</div>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-sm font-bold text-white">{flexible_load_kw.toFixed(0)}</span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">kW</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
