import React from 'react';
import { Cpu } from 'lucide-react';
import { AssetConfig, PowerFlowState } from '../types/microgrid';
import { DigitalTwinDiagram } from '../components/twin/DigitalTwinDiagram';

interface DigitalTwinPageProps {
  assets: AssetConfig | null;
  flow: PowerFlowState | null;
  currentSoc: number;
}

export const DigitalTwinPage: React.FC<DigitalTwinPageProps> = ({
  assets,
  flow,
  currentSoc
}) => {
  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          <span>Microgrid Digital Twin Model</span>
        </h2>
        <p className="text-xs text-slate-400">
          High-fidelity virtual replica of physical generation assets, storage chemistry, and feeder distribution networks
        </p>
      </div>

      <DigitalTwinDiagram
        assets={assets}
        flow={flow}
        currentSoc={currentSoc}
      />
    </div>
  );
};
