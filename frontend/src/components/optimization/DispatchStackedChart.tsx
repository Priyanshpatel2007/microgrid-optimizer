import React, { useState } from 'react';
import { Sliders, CheckCircle2, Flame, ShieldCheck } from 'lucide-react';
import { DispatchHour } from '../../types/microgrid';

interface DispatchStackedChartProps {
  schedule: DispatchHour[];
  objectiveMode: string;
  onObjectiveChange: (mode: string) => void;
  status: string;
  validationStatus: string;
}

export const DispatchStackedChart: React.FC<DispatchStackedChartProps> = ({
  schedule,
  objectiveMode,
  onObjectiveChange,
  status,
  validationStatus
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Take first 24 or 48 hours for crisp chart rendering
  const displaySlice = schedule.slice(0, 48);

  const maxDemand = Math.max(
    500,
    ...displaySlice.map(
      (d) => d.solar_kw + d.wind_kw + (d.battery_discharge_kw > 0 ? d.battery_discharge_kw : 0) + d.diesel_kw
    )
  );

  const svgW = 900;
  const svgH = 260;
  const pLeft = 50;
  const pRight = 20;
  const pTop = 20;
  const pBottom = 35;

  const chartW = svgW - pLeft - pRight;
  const chartH = svgH - pTop - pBottom;

  const barSlotW = chartW / Math.max(1, displaySlice.length);
  const barW = Math.max(4, barSlotW * 0.75);

  const hoveredStep = hoveredIdx !== null && displaySlice[hoveredIdx] ? displaySlice[hoveredIdx] : null;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Optimal Power Dispatch Stack
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-500/40">
              {status}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Hourly stacked generation vs community demand line. Solver: SciPy HiGHS.
          </p>
        </div>

        {/* Objective Mode Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 font-mono text-xs">
          <span className="text-slate-400 px-2 text-[10px]">OBJECTIVE:</span>
          {(['cost', 'balanced', 'carbon', 'reliability'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => onObjectiveChange(mode)}
              className={`px-2.5 py-1 rounded text-xs uppercase font-semibold transition-colors ${
                objectiveMode === mode
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono mb-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-yellow-400" />
          <span className="text-slate-300">Solar PV</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-sky-400" />
          <span className="text-slate-300">Wind Turbine</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-400" />
          <span className="text-slate-300">Battery Discharge</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-orange-500" />
          <span className="text-slate-300">Diesel Backup</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-purple-400 border-t border-dashed" />
          <span className="text-slate-300">Community Demand Line</span>
        </div>
      </div>

      {/* Stacked Chart SVG */}
      <div className="relative w-full bg-slate-950/60 rounded-lg border border-slate-800 p-2 overflow-hidden">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-64 select-none"
          onMouseLeave={() => setHoveredIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * svgW;
            const idx = Math.floor((relX - pLeft) / barSlotW);
            if (idx >= 0 && idx < displaySlice.length) {
              setHoveredIdx(idx);
            }
          }}
        >
          {/* Y Axis Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((frac, i) => {
            const y = pTop + chartH * (1 - frac);
            const val = maxDemand * frac;
            return (
              <g key={i}>
                <line
                  x1={pLeft}
                  y1={y}
                  x2={svgW - pRight}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="2 2"
                />
                <text
                  x={pLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {val.toFixed(0)} kW
                </text>
              </g>
            );
          })}

          {/* Stacked Bars */}
          {displaySlice.map((d, i) => {
            const x = pLeft + i * barSlotW + (barSlotW - barW) / 2;
            let currentY = pTop + chartH;

            // Heights
            const solarH = (d.solar_kw / maxDemand) * chartH;
            const windH = (d.wind_kw / maxDemand) * chartH;
            const batDisH = (Math.max(0, d.battery_discharge_kw) / maxDemand) * chartH;
            const dieselH = (d.diesel_kw / maxDemand) * chartH;

            // 1. Solar bar (bottom)
            const ySol = currentY - solarH;
            currentY = ySol;

            // 2. Wind bar
            const yWind = currentY - windH;
            currentY = yWind;

            // 3. Battery Discharge
            const yBat = currentY - batDisH;
            currentY = yBat;

            // 4. Diesel
            const yDie = currentY - dieselH;

            return (
              <g key={i} className="cursor-pointer">
                {/* Solar Segment */}
                {solarH > 0 && (
                  <rect
                    x={x}
                    y={ySol}
                    width={barW}
                    height={solarH}
                    fill="#eab308"
                    rx={1}
                  />
                )}
                {/* Wind Segment */}
                {windH > 0 && (
                  <rect
                    x={x}
                    y={yWind}
                    width={barW}
                    height={windH}
                    fill="#38bdf8"
                    rx={1}
                  />
                )}
                {/* Battery Discharge Segment */}
                {batDisH > 0 && (
                  <rect
                    x={x}
                    y={yBat}
                    width={barW}
                    height={batDisH}
                    fill="#22c55e"
                    rx={1}
                  />
                )}
                {/* Diesel Segment */}
                {dieselH > 0 && (
                  <rect
                    x={x}
                    y={yDie}
                    width={barW}
                    height={dieselH}
                    fill="#f97316"
                    rx={1}
                  />
                )}
              </g>
            );
          })}

          {/* Demand Polyline Overlay */}
          <path
            d={displaySlice
              .map((d, i) => {
                const x = pLeft + i * barSlotW + barSlotW / 2;
                const y = pTop + chartH - (d.demand_kw / maxDemand) * chartH;
                return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(' ')}
            fill="none"
            stroke="#c084fc"
            strokeWidth="2.5"
            strokeDasharray="4 2"
          />

          {/* X Axis Time Labels */}
          {displaySlice.map((d, i) => {
            if (i % 4 !== 0 && i !== displaySlice.length - 1) return null;
            const x = pLeft + i * barSlotW + barSlotW / 2;
            return (
              <text
                key={i}
                x={x}
                y={svgH - 12}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {d.time_label.split(' ')[0]}
              </text>
            );
          })}

          {/* Hover Line */}
          {hoveredIdx !== null && (
            <line
              x1={pLeft + hoveredIdx * barSlotW + barSlotW / 2}
              y1={pTop}
              x2={pLeft + hoveredIdx * barSlotW + barSlotW / 2}
              y2={pTop + chartH}
              stroke="#67e8f9"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
          )}
        </svg>

        {/* Hover Tooltip */}
        {hoveredStep && (
          <div className="absolute top-3 right-3 bg-slate-950/95 border border-cyan-500/40 rounded-lg p-3 shadow-xl backdrop-blur-md font-mono text-xs space-y-1 z-20 min-w-[210px]">
            <div className="text-cyan-300 font-bold border-b border-slate-800 pb-1 flex justify-between">
              <span>{hoveredStep.time_label}</span>
              <span className="text-purple-300">Demand: {hoveredStep.demand_kw.toFixed(0)} kW</span>
            </div>
            <div className="flex justify-between text-yellow-400">
              <span>Solar:</span>
              <strong>{hoveredStep.solar_kw.toFixed(0)} kW</strong>
            </div>
            <div className="flex justify-between text-sky-400">
              <span>Wind:</span>
              <strong>{hoveredStep.wind_kw.toFixed(0)} kW</strong>
            </div>
            <div className="flex justify-between text-emerald-400">
              <span>Battery Dis:</span>
              <strong>{hoveredStep.battery_discharge_kw.toFixed(0)} kW</strong>
            </div>
            <div className="flex justify-between text-cyan-400">
              <span>Battery Chg:</span>
              <strong>{hoveredStep.battery_charge_kw.toFixed(0)} kW</strong>
            </div>
            <div className="flex justify-between text-orange-400">
              <span>Diesel:</span>
              <strong>{hoveredStep.diesel_kw.toFixed(0)} kW</strong>
            </div>
            <div className="flex justify-between text-slate-300 border-t border-slate-800 pt-1">
              <span>Battery SOC:</span>
              <strong className="text-emerald-300">{(hoveredStep.battery_soc * 100).toFixed(1)}%</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
