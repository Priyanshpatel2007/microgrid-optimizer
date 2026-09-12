import React, { useEffect, useState } from 'react';
import { BarChart3, Leaf, IndianRupee, TrendingDown, CheckCircle2, ShieldCheck, Flame } from 'lucide-react';
import { api } from '../services/api';

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnalytics()
      .then((data) => setAnalytics(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !analytics) {
    return (
      <div className="p-12 text-center font-mono text-xs text-slate-400">
        Loading historical ledger and carbon accounting...
      </div>
    );
  }

  const { daily_history, carbon, costs } = analytics;

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-lg font-bold font-mono text-white tracking-wide uppercase flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <span>Long-Term Carbon & Cost Analytics</span>
        </h2>
        <p className="text-xs text-slate-400">
          Decarbonization accounting ledger, energy generation ledger, and multi-tier economic analysis
        </p>
      </div>

      {/* Carbon Impact Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-400 mb-1">
            <span>CO2 Avoided Today</span>
            <Leaf className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {carbon.co2_avoided_vs_reactive_kg.toLocaleString()} <span className="text-xs text-slate-400">kg</span>
          </div>
          <div className="text-[10px] font-mono text-emerald-400/90 mt-1">
            vs Reactive greedy baseline
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-400 mb-1">
            <span>Clean Energy Offset</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {carbon.clean_energy_offset_pct.toFixed(1)}%
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">
            Renewable offset penetration
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-cyan-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-cyan-400 mb-1">
            <span>Daily Net Savings</span>
            <IndianRupee className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            ₹{costs.net_daily_savings_inr.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-cyan-400 mt-1">
            {costs.savings_pct.toFixed(1)}% operating saving
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
            <span>Cost per kWh Served</span>
            <IndianRupee className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            ₹{costs.cost_per_kwh_opt_inr.toFixed(2)}
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">
            vs ₹{costs.cost_per_kwh_diesel_inr.toFixed(2)} (Diesel baserun)
          </div>
        </div>
      </div>

      {/* 7-Day Energy Generation History */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
        <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase mb-4">
          7-Day Energy Generation Ledger (kWh)
        </h3>

        <div className="overflow-x-auto border border-slate-800 rounded-xl">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Day</th>
                <th className="p-3 text-yellow-400">Solar (kWh)</th>
                <th className="p-3 text-sky-400">Wind (kWh)</th>
                <th className="p-3 text-emerald-400">Battery Discharged (kWh)</th>
                <th className="p-3 text-orange-400">Diesel (kWh)</th>
                <th className="p-3 text-purple-400">Total Demand (kWh)</th>
                <th className="p-3 text-cyan-400">Renewable %</th>
                <th className="p-3 text-slate-300">Cost (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
              {daily_history.map((d: any, i: number) => (
                <tr key={i} className="hover:bg-slate-800/30">
                  <td className="p-3 font-bold text-slate-200">{d.day}</td>
                  <td className="p-3 text-yellow-300">{d.solar_kwh.toLocaleString()}</td>
                  <td className="p-3 text-sky-300">{d.wind_kwh.toLocaleString()}</td>
                  <td className="p-3 text-emerald-300">{d.battery_discharged_kwh.toLocaleString()}</td>
                  <td className="p-3 text-orange-400 font-bold">{d.diesel_kwh.toLocaleString()}</td>
                  <td className="p-3 text-purple-300 font-bold">{d.total_demand_kwh.toLocaleString()}</td>
                  <td className="p-3 text-cyan-300 font-bold">{d.renewable_pct}%</td>
                  <td className="p-3 text-slate-200">₹{d.operating_cost_inr.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
