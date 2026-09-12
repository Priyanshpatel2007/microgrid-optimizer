import React, { useState } from 'react';
import { Sun, Wind, Battery, Fuel, Users, ShieldAlert, Cpu, X, Zap, CheckCircle2 } from 'lucide-react';
import { AssetConfig, PowerFlowState } from '../../types/microgrid';

interface DigitalTwinDiagramProps {
  assets: AssetConfig | null;
  flow: PowerFlowState | null;
  currentSoc: number;
}

interface AssetDetailModalData {
  title: string;
  type: string;
  specs: { label: string; value: string }[];
}

export const DigitalTwinDiagram: React.FC<DigitalTwinDiagramProps> = ({
  assets,
  flow,
  currentSoc
}) => {
  const [selectedAsset, setSelectedAsset] = useState<AssetDetailModalData | null>(null);

  if (!assets || !flow) return null;

  const openAssetModal = (type: 'solar' | 'wind' | 'battery' | 'diesel' | 'critical' | 'flexible' | 'community') => {
    switch (type) {
      case 'solar':
        setSelectedAsset({
          title: 'Monocrystalline Solar PV Array',
          type: 'Renewable Generation Asset',
          specs: [
            { label: 'Nameplate Capacity', value: `${assets.solar_capacity_kw} kWp` },
            { label: 'Current Output', value: `${flow.solar_kw.toFixed(1)} kW` },
            { label: 'Inverter Efficiency', value: '96.5%' },
            { label: 'Temperature Derating', value: '-0.40% / °C above 25°C' },
            { label: 'Tracking Geometry', value: 'Single-Axis East-West Astronomical Tracker' },
            { label: 'Operating Voltage', value: '800V DC String to 415V AC Central Inverter' }
          ]
        });
        break;
      case 'wind':
        setSelectedAsset({
          title: 'High-Altitude Wind Turbine Mast',
          type: 'Renewable Generation Asset',
          specs: [
            { label: 'Nameplate Capacity', value: `${assets.wind_capacity_kw} kW` },
            { label: 'Current Output', value: `${flow.wind_kw.toFixed(1)} kW` },
            { label: 'Hub Height', value: '45 meters' },
            { label: 'Cut-In Wind Speed', value: '3.0 m/s' },
            { label: 'Rated Wind Speed', value: '11.5 m/s' },
            { label: 'Cut-Out Wind Speed', value: '24.0 m/s (storm feathering)' }
          ]
        });
        break;
      case 'battery':
        setSelectedAsset({
          title: 'Lithium Iron Phosphate (LFP) BESS Container',
          type: 'Electrochemical Energy Storage',
          specs: [
            { label: 'Total Storage Capacity', value: `${assets.battery_capacity_kwh} kWh (${(assets.battery_capacity_kwh / 1000).toFixed(1)} MWh)` },
            { label: 'Current State of Charge (SOC)', value: `${currentSoc.toFixed(1)}%` },
            { label: 'Max Inverter Charge Power', value: `${assets.battery_max_charge_kw} kW` },
            { label: 'Max Inverter Discharge Power', value: `${assets.battery_max_discharge_kw} kW` },
            { label: 'Round-Trip Efficiency', value: `${(assets.battery_charge_efficiency * assets.battery_discharge_efficiency * 100).toFixed(1)}%` },
            { label: 'Safety Reserve Floor', value: `${(assets.battery_reserve_soc * 100).toFixed(0)}% SOC (Reserved for Hospital Lifeline)` },
            { label: 'Current Operating Mode', value: flow.battery_mode }
          ]
        });
        break;
      case 'diesel':
        setSelectedAsset({
          title: 'Common-Rail Diesel Backup Genset',
          type: 'Synchronous Thermal Generator',
          specs: [
            { label: 'Standby Capacity', value: `${assets.diesel_capacity_kw} kW` },
            { label: 'Current Dispatch', value: `${flow.diesel_kw.toFixed(1)} kW` },
            { label: 'Minimum Stable Load', value: `${assets.diesel_min_load_kw} kW (20% to prevent wet stacking)` },
            { label: 'Fuel Specific Consumption', value: `${assets.diesel_kwh_per_liter} kWh / Liter` },
            { label: 'Emissions Factor', value: `${assets.diesel_emissions_factor} kg CO2 / Liter` },
            { label: 'Delivered Fuel Tariff', value: `₹${assets.diesel_fuel_price_per_liter.toFixed(2)} / Liter` },
            { label: 'Current Status', value: flow.diesel_status }
          ]
        });
        break;
      case 'critical':
        setSelectedAsset({
          title: 'Critical Medical & Water Infrastructure',
          type: 'Uninterruptible Priority Tier 1 Load',
          specs: [
            { label: 'Current Demand', value: `${flow.critical_load_kw.toFixed(1)} kW` },
            { label: 'Reliability Guarantee', value: '100.0% Uptime SLA' },
            { label: 'Primary Facilities', value: 'Primary Health Clinic, Vaccine Cold Chain, Reverse Osmosis Water Plant' },
            { label: 'Unserved Penalty Weight', value: '₹85,000 / kWh in MILP objective' }
          ]
        });
        break;
      case 'flexible':
        setSelectedAsset({
          title: 'Flexible Demand-Response Assets',
          type: 'Shiftable Priority Tier 3 Load',
          specs: [
            { label: 'Current Demand', value: `${flow.flexible_load_kw.toFixed(1)} kW` },
            { label: 'Shift Flexibility Window', value: 'Up to ±4 hours without disruption' },
            { label: 'Participating Assets', value: 'Community EV Tuk-Tuk Charging Hub, Agricultural Deep Borewell Pumping' },
            { label: 'Load Shedding Disincentive', value: '₹4,500 / kWh' }
          ]
        });
        break;
      case 'community':
        setSelectedAsset({
          title: 'Off-Grid Village Distribution Network',
          type: 'Aggregate Community Microgrid',
          specs: [
            { label: 'Total Grid Demand', value: `${flow.community_demand_kw.toFixed(1)} kW` },
            { label: 'Distribution Topology', value: 'Radial 415V 3-Phase 50Hz Underground Cabling' },
            { label: 'Connected Households', value: '450 Residential & 35 Commercial Connections' },
            { label: 'Active Power Balance', value: `${flow.bus_total_supply_kw.toFixed(1)} kW Generation ⇄ ${flow.community_demand_kw.toFixed(1)} kW Load` }
          ]
        });
        break;
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
              Microgrid Digital Twin Architecture
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Interactive virtual model. Click any generation asset, storage unit, or load tier to inspect technical telemetry.
          </p>
        </div>
      </div>

      {/* Schematic Interactive Canvas */}
      <div className="relative w-full rounded-xl bg-slate-950/80 border border-slate-800 p-8 overflow-hidden min-h-[420px] flex items-center justify-center">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">
          {/* Generation & Storage Column */}
          <div className="space-y-4">
            {/* Solar Node */}
            <button
              onClick={() => openAssetModal('solar')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-yellow-500/40 hover:border-yellow-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-yellow-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-yellow-500/20 text-yellow-400">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-yellow-300">SOLAR ARRAY</div>
                    <div className="text-[10px] font-mono text-slate-400">{assets.solar_capacity_kw} kW Rated</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-yellow-400">{flow.solar_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-slate-500">Live Active</div>
                </div>
              </div>
            </button>

            {/* Wind Node */}
            <button
              onClick={() => openAssetModal('wind')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-sky-500/40 hover:border-sky-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-sky-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-sky-500/20 text-sky-400">
                    <Wind className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-sky-300">WIND TURBINE</div>
                    <div className="text-[10px] font-mono text-slate-400">{assets.wind_capacity_kw} kW Rated</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-sky-400">{flow.wind_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-slate-500">Live Active</div>
                </div>
              </div>
            </button>

            {/* Battery Node */}
            <button
              onClick={() => openAssetModal('battery')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-emerald-500/40 hover:border-emerald-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-emerald-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                    <Battery className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-300">LFP BATTERY BESS</div>
                    <div className="text-[10px] font-mono text-slate-400">{(assets.battery_capacity_kwh / 1000).toFixed(1)} MWh</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-emerald-400">{currentSoc.toFixed(1)}%</div>
                  <div className="text-[10px] text-slate-400 uppercase">{flow.battery_mode}</div>
                </div>
              </div>
            </button>

            {/* Diesel Node */}
            <button
              onClick={() => openAssetModal('diesel')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-orange-500/40 hover:border-orange-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-orange-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-orange-500/20 text-orange-400">
                    <Fuel className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-orange-300">DIESEL GENSET</div>
                    <div className="text-[10px] font-mono text-slate-400">{assets.diesel_capacity_kw} kW Standby</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-orange-400">{flow.diesel_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-slate-500">{flow.diesel_status}</div>
                </div>
              </div>
            </button>
          </div>

          {/* Center Microgrid Core Bus */}
          <div className="flex flex-col items-center justify-center">
            <button
              onClick={() => openAssetModal('community')}
              className="p-6 rounded-2xl bg-gradient-to-b from-slate-950 to-slate-900 border-2 border-cyan-500/60 shadow-2xl shadow-cyan-500/20 text-center hover:scale-105 transition-all group max-w-[240px] w-full"
            >
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mx-auto mb-3 text-cyan-400 group-hover:rotate-12 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <div className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                SYNCHRONOUS AC BUS
              </div>
              <div className="text-2xl font-black font-mono text-cyan-400 my-1">
                415V
              </div>
              <div className="text-[10px] font-mono text-emerald-400">
                Supply: {flow.bus_total_supply_kw.toFixed(0)} kW
              </div>
              <div className="mt-3 text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-2">
                Click to inspect grid node
              </div>
            </button>
          </div>

          {/* Consumer Loads Column */}
          <div className="space-y-4">
            {/* Critical Healthcare */}
            <button
              onClick={() => openAssetModal('critical')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-red-500/40 hover:border-red-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-red-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-red-500/20 text-red-400">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-red-300">CRITICAL FACILITIES</div>
                    <div className="text-[10px] font-mono text-slate-400">Clinic, Cold Chain, Water</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-red-400">{flow.critical_load_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-emerald-400">100% SLA</div>
                </div>
              </div>
            </button>

            {/* Community Homes & School */}
            <button
              onClick={() => openAssetModal('community')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-slate-500 text-left transition-all hover:scale-[1.02] group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-slate-800 text-slate-300">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-slate-200">DOMESTIC & SCHOOL</div>
                    <div className="text-[10px] font-mono text-slate-400">450 Homes, School</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-white">{flow.important_load_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-slate-500">Tier 2 Priority</div>
                </div>
              </div>
            </button>

            {/* Flexible Loads */}
            <button
              onClick={() => openAssetModal('flexible')}
              className="w-full p-4 rounded-xl bg-slate-900/90 border border-cyan-500/40 hover:border-cyan-400 text-left transition-all hover:scale-[1.02] shadow-lg shadow-cyan-500/5 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-cyan-300">FLEXIBLE ASSETS</div>
                    <div className="text-[10px] font-mono text-slate-400">EV Tuk-Tuks, Water Pump</div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-cyan-400">{flow.flexible_load_kw.toFixed(0)} kW</div>
                  <div className="text-[10px] text-cyan-400">Shiftable DR</div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Asset Inspection Modal */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                  {selectedAsset.type}
                </span>
                <h3 className="text-lg font-bold text-white font-mono mt-0.5">
                  {selectedAsset.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAsset(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              {selectedAsset.specs.map((s, i) => (
                <div key={i} className="flex justify-between items-center p-2 rounded bg-slate-900/60 border border-slate-800/80">
                  <span className="text-slate-400">{s.label}:</span>
                  <span className="font-bold text-slate-100">{s.value}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedAsset(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-mono font-medium transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
