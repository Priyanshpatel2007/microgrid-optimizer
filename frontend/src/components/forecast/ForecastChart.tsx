import React, { useState } from 'react';
import { CloudSun, AlertTriangle, Info, Eye } from 'lucide-react';
import { ForecastHourPoint } from '../../types/microgrid';

interface ForecastChartProps {
  points: ForecastHourPoint[];
  horizonHours: number;
  onHorizonChange: (hours: number) => void;
  shortfallWarning?: string | null;
  shortfallDetails?: string | null;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({
  points,
  horizonHours,
  onHorizonChange,
  shortfallWarning,
  shortfallDetails
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeSeries, setActiveSeries] = useState<{
    demand: boolean;
    solar: boolean;
    wind: boolean;
    battery: boolean;
    diesel: boolean;
  }>({
    demand: true,
    solar: true,
    wind: true,
    battery: true,
    diesel: true
  });

  const displayPoints = points.slice(0, horizonHours);
  const maxKw = Math.max(
    600,
    ...displayPoints.map((p) => Math.max(p.demand_kw, p.solar_kw, p.wind_kw, p.expected_diesel_kw))
  );

  // SVG dimensions
  const svgWidth = 900;
  const svgHeight = 280;
  const paddingLeft = 55;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartW = svgWidth - paddingLeft - paddingRight;
  const chartH = svgHeight - paddingTop - paddingBottom;

  const getX = (idx: number) => paddingLeft + (idx / Math.max(1, displayPoints.length - 1)) * chartW;
  const getY = (val: number) => paddingTop + chartH - (val / maxKw) * chartH;

  // Build path strings
  const makeLinePath = (getter: (p: ForecastHourPoint) => number) => {
    return displayPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(p)).toFixed(1)}`)
      .join(' ');
  };

  // Shaded confidence band for solar
  const makeAreaBand = (
    lowerGetter: (p: ForecastHourPoint) => number,
    upperGetter: (p: ForecastHourPoint) => number
  ) => {
    if (displayPoints.length === 0) return '';
    const upperLine = displayPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(upperGetter(p)).toFixed(1)}`).join(' ');
    const lowerLine = displayPoints.slice().reverse().map((p, i) => `L ${getX(displayPoints.length - 1 - i).toFixed(1)} ${getY(lowerGetter(p)).toFixed(1)}`).join(' ');
    return `${upperLine} ${lowerLine} Z`;
  };

  const hoveredPoint = hoveredIdx !== null && displayPoints[hoveredIdx] ? displayPoints[hoveredIdx] : null;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
      {/* Header with Horizon Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Predictive Lookahead Forecast Engine
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Weather-coupled solar, aerodynamic wind, and community demand with 90% confidence bands
          </p>
        </div>

        {/* Horizon Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 self-start sm:self-auto font-mono text-xs">
          {[24, 48, 72].map((h) => (
            <button
              key={h}
              onClick={() => onHorizonChange(h)}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                horizonHours === h
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {h}H
            </button>
          ))}
        </div>
      </div>

      {/* Shortfall Alert Banner */}
      {shortfallWarning && (
        <div className="mb-4 p-3.5 rounded-lg bg-amber-950/40 border border-amber-500/50 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <div className="font-semibold text-amber-300 font-mono tracking-wide">
              {shortfallWarning}
            </div>
            <div className="text-slate-300 mt-0.5">{shortfallDetails}</div>
          </div>
        </div>
      )}

      {/* Series Toggles */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono mb-2">
        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
          <input
            type="checkbox"
            checked={activeSeries.demand}
            onChange={(e) => setActiveSeries({ ...activeSeries, demand: e.target.checked })}
            className="rounded border-slate-700 text-purple-500 focus:ring-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
          <span>Demand Load</span>
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
          <input
            type="checkbox"
            checked={activeSeries.solar}
            onChange={(e) => setActiveSeries({ ...activeSeries, solar: e.target.checked })}
            className="rounded border-slate-700 text-yellow-500 focus:ring-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <span>Solar PV (±90% Band)</span>
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
          <input
            type="checkbox"
            checked={activeSeries.wind}
            onChange={(e) => setActiveSeries({ ...activeSeries, wind: e.target.checked })}
            className="rounded border-slate-700 text-sky-500 focus:ring-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
          <span>Wind Turbine</span>
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
          <input
            type="checkbox"
            checked={activeSeries.battery}
            onChange={(e) => setActiveSeries({ ...activeSeries, battery: e.target.checked })}
            className="rounded border-slate-700 text-emerald-500 focus:ring-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span>Expected Battery SOC</span>
        </label>

        <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
          <input
            type="checkbox"
            checked={activeSeries.diesel}
            onChange={(e) => setActiveSeries({ ...activeSeries, diesel: e.target.checked })}
            className="rounded border-slate-700 text-orange-500 focus:ring-0"
          />
          <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
          <span>Expected Diesel Backup</span>
        </label>
      </div>

      {/* SVG Chart Area */}
      <div className="relative w-full overflow-hidden bg-slate-950/60 rounded-lg border border-slate-800 p-2">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-64 select-none"
          onMouseLeave={() => setHoveredIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width * svgWidth;
            const idx = Math.round(((relX - paddingLeft) / chartW) * (displayPoints.length - 1));
            if (idx >= 0 && idx < displayPoints.length) {
              setHoveredIdx(idx);
            }
          }}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((frac, i) => {
            const y = paddingTop + chartH * (1 - frac);
            const val = maxKw * frac;
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {val.toFixed(0)} kW
                </text>
              </g>
            );
          })}

          {/* Shaded Solar Confidence Band */}
          {activeSeries.solar && (
            <path
              d={makeAreaBand(
                (p) => p.solar_confidence_lower,
                (p) => p.solar_confidence_upper
              )}
              fill="rgba(234, 179, 8, 0.12)"
              className="pointer-events-none"
            />
          )}

          {/* Solar Line */}
          {activeSeries.solar && (
            <path
              d={makeLinePath((p) => p.solar_kw)}
              fill="none"
              stroke="#eab308"
              strokeWidth="2.2"
              className="pointer-events-none"
            />
          )}

          {/* Wind Line */}
          {activeSeries.wind && (
            <path
              d={makeLinePath((p) => p.wind_kw)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.2"
              className="pointer-events-none"
            />
          )}

          {/* Demand Line */}
          {activeSeries.demand && (
            <path
              d={makeLinePath((p) => p.demand_kw)}
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.4"
              className="pointer-events-none"
            />
          )}

          {/* Diesel Line */}
          {activeSeries.diesel && (
            <path
              d={makeLinePath((p) => p.expected_diesel_kw)}
              fill="none"
              stroke="#f97316"
              strokeWidth="2.0"
              strokeDasharray="4 2"
              className="pointer-events-none"
            />
          )}

          {/* Battery SOC Line (Scaled to chart height) */}
          {activeSeries.battery && (
            <path
              d={displayPoints
                .map(
                  (p, i) =>
                    `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${(
                      paddingTop +
                      chartH * (1 - p.battery_soc_expected)
                    ).toFixed(1)}`
                )
                .join(' ')}
              fill="none"
              stroke="#22c55e"
              strokeWidth="1.8"
              strokeDasharray="5 3"
              className="pointer-events-none"
            />
          )}

          {/* X-axis Labels */}
          {displayPoints.map((p, i) => {
            const stepInterval = horizonHours === 24 ? 3 : horizonHours === 48 ? 6 : 9;
            if (i % stepInterval !== 0 && i !== displayPoints.length - 1) return null;
            return (
              <text
                key={i}
                x={getX(i)}
                y={svgHeight - 15}
                textAnchor="middle"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {p.time_label.split(' ')[1]?.replace(/[()]/g, '') || `+${i}h`}
              </text>
            );
          })}

          {/* Hover Crosshair */}
          {hoveredIdx !== null && (
            <line
              x1={getX(hoveredIdx)}
              y1={paddingTop}
              x2={getX(hoveredIdx)}
              y2={paddingTop + chartH}
              stroke="#67e8f9"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
          )}
        </svg>

        {/* Hover Tooltip Box */}
        {hoveredPoint && (
          <div className="absolute top-4 right-4 bg-slate-950/95 border border-cyan-500/40 rounded-lg p-3 shadow-xl backdrop-blur-md font-mono text-xs space-y-1 z-20 min-w-[200px]">
            <div className="text-cyan-300 font-bold border-b border-slate-800 pb-1 flex justify-between">
              <span>{hoveredPoint.time_label}</span>
              <span className="text-slate-400 font-normal">{hoveredPoint.temperature_c}°C</span>
            </div>
            <div className="flex justify-between text-purple-300">
              <span>Demand:</span>
              <strong>{hoveredPoint.demand_kw.toFixed(1)} kW</strong>
            </div>
            <div className="flex justify-between text-yellow-300">
              <span>Solar:</span>
              <strong>
                {hoveredPoint.solar_kw.toFixed(1)} kW{' '}
                <span className="text-[10px] text-yellow-500">
                  (±{(hoveredPoint.solar_confidence_upper - hoveredPoint.solar_kw).toFixed(0)})
                </span>
              </strong>
            </div>
            <div className="flex justify-between text-sky-300">
              <span>Wind:</span>
              <strong>{hoveredPoint.wind_kw.toFixed(1)} kW</strong>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>Battery SOC:</span>
              <strong>{(hoveredPoint.battery_soc_expected * 100).toFixed(1)}%</strong>
            </div>
            <div className="flex justify-between text-orange-300">
              <span>Diesel:</span>
              <strong>{hoveredPoint.expected_diesel_kw.toFixed(1)} kW</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
