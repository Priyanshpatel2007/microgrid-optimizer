import React from 'react';
import { FlaskConical, AlertTriangle, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import { ScenarioDetails, ScenarioRunResponse } from '../types/microgrid';
import { ScenarioSelector } from '../components/simulator/ScenarioSelector';
import { BeforeAfterComparison } from '../components/simulator/BeforeAfterComparison';

interface SimulatorPageProps {
  scenarios: ScenarioDetails[];
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  scenarioResult: ScenarioRunResponse | null;
  isLoading: boolean;
}

export const SimulatorPage: React.FC<SimulatorPageProps> = ({
  scenarios,
  activeScenarioId,
  onSelectScenario,
  scenarioResult,
  isLoading
}) => {
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-cyan-400" />
            <span>What-If Stress Scenario Simulator</span>
          </h2>
          <p className="text-xs text-slate-400">
            Perturb physical boundary conditions, test microgrid resilience, and verify dynamic closed-loop re-optimization
          </p>
        </div>
      </div>

      {/* Scenario Grid Selector */}
      <ScenarioSelector
        scenarios={scenarios}
        activeScenarioId={activeScenarioId}
        onSelectScenario={onSelectScenario}
        isLoading={isLoading}
      />

      {/* Loading Indicator during Optimization */}
      {isLoading && (
        <div className="p-8 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          <div className="text-sm font-mono font-bold text-slate-200">
            Modifying Simulation Physics & Formulating MILP Matrices...
          </div>
          <p className="text-xs font-mono text-slate-400">
            Evaluating constraints and generating optimal dispatch schedule under perturbed scenario.
          </p>
        </div>
      )}

      {/* Before vs After Comparative Result */}
      {!isLoading && scenarioResult && (
        <BeforeAfterComparison data={scenarioResult} />
      )}
    </div>
  );
};
