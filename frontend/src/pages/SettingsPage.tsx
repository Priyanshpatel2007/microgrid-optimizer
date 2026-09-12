import React, { useState } from 'react';
import { Settings, Save, RefreshCw, Layers, CheckCircle2 } from 'lucide-react';
import { AssetConfig, MicrogridPreset } from '../types/microgrid';

interface SettingsPageProps {
  assets: AssetConfig | null;
  presets: MicrogridPreset[];
  activePresetId: string;
  onSelectPreset: (id: string) => void;
  onUpdateConfig: (config: AssetConfig) => void;
  isLoading: boolean;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  assets,
  presets,
  activePresetId,
  onSelectPreset,
  onUpdateConfig,
  isLoading
}) => {
  const [formData, setFormData] = useState<AssetConfig | null>(assets);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync if assets change
  React.useEffect(() => {
    if (assets) setFormData(assets);
  }, [assets]);

  if (!formData) return null;

  const handleChange = (field: keyof AssetConfig, value: number) => {
    setFormData({
      ...formData,
      [field]: value
    });
    setSavedSuccess(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      onUpdateConfig(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          <span>Microgrid Asset Configuration & Parameters</span>
        </h2>
        <p className="text-xs text-slate-400">
          Tune generation capacities, battery thresholds, and fuel economics. Modifications directly feed into the MILP optimizer.
        </p>
      </div>

      {/* Preset Switcher */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
            Community Microgrid Presets
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {presets.map((p) => {
            const isSelected = activePresetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPreset(p.id)}
                disabled={isLoading}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-500 shadow-md shadow-cyan-950 ring-1 ring-cyan-500/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white">{p.name}</span>
                  {isSelected && (
                    <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/40 text-[9px] font-mono">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mb-1">{p.location}</div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Parameter Tuning Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Technical Parameter Setpoints
            </h3>
            <span className="text-xs text-slate-400">Values update optimization boundary constraints</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs transition-all shadow-md shadow-cyan-500/20"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isLoading ? 'Optimizing...' : 'Save & Re-Optimize'}</span>
          </button>
        </div>

        {savedSuccess && (
          <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 font-mono text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Parameters successfully saved. Optimizer re-calculated new optimal dispatches.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs font-mono">
          {/* Solar Capacity */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Solar Capacity:</span>
              <strong className="text-yellow-400">{formData.solar_capacity_kw} kW</strong>
            </label>
            <input
              type="range"
              min={100}
              max={1500}
              step={25}
              value={formData.solar_capacity_kw}
              onChange={(e) => handleChange('solar_capacity_kw', parseFloat(e.target.value))}
              className="w-full accent-yellow-500"
            />
          </div>

          {/* Wind Capacity */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Wind Capacity:</span>
              <strong className="text-sky-400">{formData.wind_capacity_kw} kW</strong>
            </label>
            <input
              type="range"
              min={0}
              max={1000}
              step={25}
              value={formData.wind_capacity_kw}
              onChange={(e) => handleChange('wind_capacity_kw', parseFloat(e.target.value))}
              className="w-full accent-sky-500"
            />
          </div>

          {/* Battery Capacity */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Battery Storage Capacity:</span>
              <strong className="text-emerald-400">{formData.battery_capacity_kwh} kWh</strong>
            </label>
            <input
              type="range"
              min={300}
              max={4000}
              step={50}
              value={formData.battery_capacity_kwh}
              onChange={(e) => handleChange('battery_capacity_kwh', parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          {/* Battery Reserve Floor */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Battery Emergency Reserve Floor:</span>
              <strong className="text-amber-400">{(formData.battery_reserve_soc * 100).toFixed(0)}% SOC</strong>
            </label>
            <input
              type="range"
              min={0.15}
              max={0.50}
              step={0.05}
              value={formData.battery_reserve_soc}
              onChange={(e) => handleChange('battery_reserve_soc', parseFloat(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          {/* Diesel Capacity */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Diesel Genset Capacity:</span>
              <strong className="text-orange-400">{formData.diesel_capacity_kw} kW</strong>
            </label>
            <input
              type="range"
              min={100}
              max={800}
              step={25}
              value={formData.diesel_capacity_kw}
              onChange={(e) => handleChange('diesel_capacity_kw', parseFloat(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Diesel Fuel Tariff */}
          <div className="space-y-1.5">
            <label className="text-slate-300 flex justify-between">
              <span>Diesel Fuel Tariff:</span>
              <strong className="text-white">₹{formData.diesel_fuel_price_per_liter.toFixed(2)} / L</strong>
            </label>
            <input
              type="range"
              min={70}
              max={200}
              step={2.5}
              value={formData.diesel_fuel_price_per_liter}
              onChange={(e) => handleChange('diesel_fuel_price_per_liter', parseFloat(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>
        </div>
      </form>
    </div>
  );
};
