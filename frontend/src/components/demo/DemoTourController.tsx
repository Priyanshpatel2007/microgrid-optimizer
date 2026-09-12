import React, { useState } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle2, X, AlertTriangle } from 'lucide-react';
import { NavPage } from '../common/Sidebar';

interface DemoTourControllerProps {
  onClose: () => void;
  onNavigate: (page: NavPage) => void;
  onTriggerStorm: () => void;
  onRunOptimization: () => void;
  onResetToNormal: () => void;
}

interface TourStep {
  step: number;
  title: string;
  page: NavPage;
  targetDescription: string;
  scriptText: string;
  actionLabel?: string;
  actionType?: 'STORM' | 'OPTIMIZE' | 'RESET';
}

export const DemoTourController: React.FC<DemoTourControllerProps> = ({
  onClose,
  onNavigate,
  onTriggerStorm,
  onRunOptimization,
  onResetToNormal
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  const steps: TourStep[] = [
    {
      step: 1,
      title: 'Step 1: Normal Operating Baseline',
      page: 'overview',
      targetDescription: 'Control Center Overview',
      scriptText: 'Observe the Rajpur community microgrid operating under ideal conditions. Renewable share is ~80%, the battery is charging smoothly, and the diesel generator is completely OFF.',
      actionLabel: 'Reset to Baseline',
      actionType: 'RESET'
    },
    {
      step: 2,
      title: 'Step 2: Inspect 24-72h Forecast',
      page: 'forecast',
      targetDescription: 'Lookahead Forecast Engine',
      scriptText: 'Everything appears calm right now, but our forecasting model synthesizes atmospheric physics and diurnal patterns to look ahead up to 72 hours, tracking upcoming deficits.'
    },
    {
      step: 3,
      title: 'Step 3: Trigger Monsoon Storm Event',
      page: 'simulator',
      targetDescription: 'What-If Simulator',
      scriptText: 'Let us trigger a severe tropical monsoon storm disturbance. Watch the simulated solar irradiance collapse by 70% and turbulent wind gusts decrease usable wind by 40%.',
      actionLabel: 'Trigger Monsoon Storm',
      actionType: 'STORM'
    },
    {
      step: 4,
      title: 'Step 4: Real-Time Constraint Alerts',
      page: 'overview',
      targetDescription: 'Operational Alert System',
      scriptText: 'The control center immediately fires a critical alert: "MONSOON STORM EVENT DETECTED". The system identifies that battery reserve must be preserved for hospital critical loads.'
    },
    {
      step: 5,
      title: 'Step 5: Execute MILP Re-Optimization',
      page: 'optimization',
      targetDescription: 'Optimal Dispatch Matrix',
      scriptText: 'The operator triggers the HiGHS MILP optimizer. In milliseconds, the optimizer recalculates the 72h horizon, finding the mathematically optimal dispatch to protect critical loads at minimum cost.',
      actionLabel: 'Run MILP Optimization',
      actionType: 'OPTIMIZE'
    },
    {
      step: 6,
      title: 'Step 6: Battery & Diesel Coordinated Dispatch',
      page: 'live',
      targetDescription: 'Power Flow Architecture',
      scriptText: 'Inspect the newly dispatched setpoints. The optimizer uses battery reserves down to the 25% floor, and schedules the diesel generator only at its peak fuel efficiency envelope.'
    },
    {
      step: 7,
      title: 'Step 7: Benchmark Against Baselines',
      page: 'scenarios',
      targetDescription: 'Strategy Benchmarks',
      scriptText: 'Notice how our predictive strategy compares against a reactive greedy heuristic. We saved 84 L of diesel and avoided 220+ kg of CO2, while keeping hospital reliability at 100%.',
    },
    {
      step: 8,
      title: 'Step 8: Causal AI Explainability',
      page: 'overview',
      targetDescription: 'Explainability Core',
      scriptText: 'Judges ask: "Why did the AI make this decision?" The platform generates transparent, grounded causal explanations directly from binding constraints and avoided fuel costs.'
    },
    {
      step: 9,
      title: 'Step 9: Interactive Digital Twin Verification',
      page: 'digital-twin',
      targetDescription: 'Microgrid Digital Twin',
      scriptText: 'Operators can inspect every asset in the virtual microgrid digital twin: nameplate capacity, inverter efficiencies, SOC curves, and prioritized load circuits.'
    }
  ];

  const currentStep = steps[currentStepIdx];

  const handleNext = () => {
    if (currentStepIdx < steps.length - 1) {
      const nextIdx = currentStepIdx + 1;
      setCurrentStepIdx(nextIdx);
      onNavigate(steps[nextIdx].page);
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      const prevIdx = currentStepIdx - 1;
      setCurrentStepIdx(prevIdx);
      onNavigate(steps[prevIdx].page);
    }
  };

  const handleAction = () => {
    if (currentStep.actionType === 'STORM') {
      onTriggerStorm();
    } else if (currentStep.actionType === 'OPTIMIZE') {
      onRunOptimization();
    } else if (currentStep.actionType === 'RESET') {
      onResetToNormal();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 max-w-md w-full bg-slate-950/95 border-2 border-amber-500/80 rounded-2xl p-5 shadow-2xl backdrop-blur-xl z-50 text-slate-100 animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-400 font-bold tracking-wider">
              FLAGSHIP DEMO WALKTHROUGH
            </span>
            <h4 className="text-xs font-bold text-white font-mono">
              {currentStep.title}
            </h4>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Target Page Pill */}
      <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-300 mb-2">
        <span className="text-slate-500">Current View:</span>
        <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800/40">
          {currentStep.targetDescription}
        </span>
      </div>

      {/* Script Text */}
      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        {currentStep.scriptText}
      </p>

      {/* Action Button if step has an explicit trigger */}
      {currentStep.actionLabel && (
        <div className="mt-3">
          <button
            onClick={handleAction}
            className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-bold font-mono tracking-wide shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>⚡ {currentStep.actionLabel}</span>
          </button>
        </div>
      )}

      {/* Progress & Navigation Bar */}
      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
        <div className="text-slate-400 text-[10px]">
          Step <strong className="text-amber-400">{currentStep.step}</strong> of {steps.length}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentStepIdx === 0}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-30 hover:bg-slate-800 text-slate-300"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleNext}
            disabled={currentStepIdx === steps.length - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-sm transition-all"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
