import React, { useState } from 'react';
import { Sliders, RefreshCw, CheckCircle2, AlertTriangle, Table, BarChart2, ShieldCheck, Zap } from 'lucide-react';
import { OptimizationResponse, AssetConfig } from '../types/microgrid';
import { DispatchStackedChart } from '../components/optimization/DispatchStackedChart';
import { DispatchScheduleTable } from '../components/optimization/DispatchScheduleTable';

interface OptimizationPageProps {
  optimization: OptimizationResponse | null;
  onRunOptimization: (mode: string) => void;
  isLoading: boolean;
  assets: AssetConfig | null;
}

export const OptimizationPage: React.FC<OptimizationPageProps> = ({
  optimization,
  onRunOptimization,
  isLoading,
  assets
}) => {
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');
  const [selectedObjective, setSelectedObjective] = useState<string>(
    optimization?.objective_mode || 'balanced'
  );

  const handleObjectiveSelect = (mode: string) => {
    setSelectedObjective(mode);
    onRunOptimization(mode);
  };

  if (!optimization) return null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <span>Optimal Dispatch Schedule & Mathematical Solver</span>
          </h2>
          <p className="text-xs text-slate-400">
            Constrained Mixed-Integer Linear Program (MILP) solved via SciPy HiGHS backend
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
              onClick={() => setActiveTab('chart')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition-colors ${
                activeTab === 'chart' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Chart View</span>
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition-colors ${
                activeTab === 'table' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table Matrix</span>
            </button>
          </div>

          {/* Re-solve Button */}
          <button
            onClick={() => onRunOptimization(selectedObjective)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Re-Optimize</span>
          </button>
        </div>
      </div>

      {/* Solver Summary Metrics Card */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 font-mono">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Solver Status</div>
          <div className="text-sm font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{optimization.status}</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">{optimization.solve_time_ms.toFixed(1)} ms solve time</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Total Horizon Cost</div>
          <div className="text-sm font-bold text-cyan-400 mt-0.5">
            ₹{optimization.total_cost_inr.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">₹{(optimization.total_cost_inr / 3).toFixed(0)} / day</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Diesel Fuel</div>
          <div className="text-sm font-bold text-orange-400 mt-0.5">
            {optimization.diesel_liters.toFixed(1)} L
          </div>
          <div className="text-[10px] text-slate-500 mt-1">{(optimization.diesel_liters / 3).toFixed(1)} L / day</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">CO2 Emissions</div>
          <div className="text-sm font-bold text-emerald-400 mt-0.5">
            {optimization.total_co2_kg.toFixed(0)} kg
          </div>
          <div className="text-[10px] text-slate-500 mt-1">{(optimization.total_co2_kg / 3).toFixed(0)} kg / day</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Renewable Util</div>
          <div className="text-sm font-bold text-yellow-400 mt-0.5">
            {optimization.renewable_utilization_pct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Zero curtailment</div>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase">Min Battery SOC</div>
          <div className="text-sm font-bold text-slate-200 mt-0.5">
            {optimization.min_battery_soc_pct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-emerald-400 mt-1">≥ {((assets?.battery_reserve_soc ?? 0.25) * 100).toFixed(0)}% floor</div>
        </div>
      </div>

      {/* Main View: Chart or Table */}
      {activeTab === 'chart' ? (
        <DispatchStackedChart
          schedule={optimization.schedule}
          objectiveMode={selectedObjective}
          onObjectiveChange={handleObjectiveSelect}
          status={optimization.status}
          validationStatus={optimization.validation_status}
        />
      ) : (
        <DispatchScheduleTable schedule={optimization.schedule} />
      )}
    </div>
  );
};
