import React from 'react';
import { CloudSun, Info, Wind, Sun, Zap, Thermometer, CloudRain } from 'lucide-react';
import { ForecastResponse } from '../types/microgrid';
import { ForecastChart } from '../components/forecast/ForecastChart';

interface ForecastPageProps {
  forecast: ForecastResponse | null;
  horizonHours: number;
  onHorizonChange: (hours: number) => void;
}

export const ForecastPage: React.FC<ForecastPageProps> = ({
  forecast,
  horizonHours,
  onHorizonChange
}) => {
  if (!forecast) return null;

  // Compute peak forecast metrics
  const displayPoints = forecast.points.slice(0, horizonHours);
  const peakSolar = Math.max(...displayPoints.map((p) => p.solar_kw));
  const peakWind = Math.max(...displayPoints.map((p) => p.wind_kw));
  const peakDemand = Math.max(...displayPoints.map((p) => p.demand_kw));
  const avgTemp = (displayPoints.reduce((acc, p) => acc + p.temperature_c, 0) / displayPoints.length).toFixed(1);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-cyan-400" />
          <span>24–72 Hour Rolling Horizon Forecast</span>
        </h2>
        <p className="text-xs text-slate-400">
          Physics-based meteorological synthesis predicting solar radiation, wind speed, and diurnal demand cycles
        </p>
      </div>

      {/* Forecast KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-yellow-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-yellow-400 mb-1">
            <span>Peak Solar Forecast</span>
            <Sun className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {peakSolar.toFixed(0)} <span className="text-xs font-normal text-slate-400">kW</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">±45 kW uncertainty band</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-sky-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-sky-400 mb-1">
            <span>Peak Wind Forecast</span>
            <Wind className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {peakWind.toFixed(0)} <span className="text-xs font-normal text-slate-400">kW</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Cubic aerodynamic curve</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-purple-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-purple-400 mb-1">
            <span>Peak Demand Forecast</span>
            <Zap className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {peakDemand.toFixed(0)} <span className="text-xs font-normal text-slate-400">kW</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Expected evening peak</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700">
          <div className="flex items-center justify-between text-xs font-mono text-cyan-400 mb-1">
            <span>Avg Temperature</span>
            <Thermometer className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {avgTemp} <span className="text-xs font-normal text-slate-400">°C</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Coupled cooling load model</div>
        </div>
      </div>

      {/* Main Interactive Forecast Chart */}
      <ForecastChart
        points={forecast.points}
        horizonHours={horizonHours}
        onHorizonChange={onHorizonChange}
        shortfallWarning={forecast.shortfall_warning}
        shortfallDetails={forecast.shortfall_details}
      />

      {/* Forecasting Science & Methodology Card */}
      <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-mono text-slate-300 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider">
          <Info className="w-4 h-4" />
          <span>Physics-Informed Forecasting Methodology</span>
        </div>
        <p className="text-slate-400 leading-relaxed">
          Solar generation is computed using standard photovoltaic conversion models incorporating solar zenith angles, clear-sky irradiance models, and cell thermal derating (-0.4%/°C). Wind generation incorporates cut-in (3.0 m/s), cubic power region interpolation, and high-velocity cut-out feathering (24.0 m/s). Demand curves dynamically adjust according to community morning domestic peaks, daytime agricultural pumping, and evening residential cooling loads.
        </p>
      </div>
    </div>
  );
};
