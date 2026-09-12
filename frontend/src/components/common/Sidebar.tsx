import React from 'react';
import {
  LayoutDashboard,
  Activity,
  CloudSun,
  Sliders,
  FlaskConical,
  Cpu,
  BarChart3,
  Scale,
  Settings
} from 'lucide-react';

export type NavPage =
  | 'overview'
  | 'live'
  | 'forecast'
  | 'optimization'
  | 'simulator'
  | 'digital-twin'
  | 'scenarios'
  | 'analytics'
  | 'settings';

interface SidebarProps {
  currentPage: NavPage;
  onSelectPage: (page: NavPage) => void;
}

interface NavItem {
  id: NavPage;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onSelectPage }) => {
  const navItems: NavItem[] = [
    { id: 'overview', label: 'Control Center', icon: LayoutDashboard },
    { id: 'live', label: 'Live Grid Flow', icon: Activity },
    { id: 'forecast', label: '24-72h Forecast', icon: CloudSun },
    { id: 'optimization', label: 'Optimal Dispatch', icon: Sliders },
    { id: 'simulator', label: 'What-If Simulator', icon: FlaskConical, badge: 'STORM' },
    { id: 'digital-twin', label: 'Digital Twin', icon: Cpu },
    { id: 'scenarios', label: 'Strategy Benchmarks', icon: Scale },
    { id: 'analytics', label: 'Carbon & Costs', icon: BarChart3 },
    { id: 'settings', label: 'Microgrid Config', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-950/90 border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 select-none">
      <div className="p-4 space-y-1.5">
        <div className="px-3 py-2 text-[10px] font-mono tracking-widest text-slate-400 uppercase">
          OPERATIONAL CONTROL
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectPage(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all text-left ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-950'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer System Spec Info */}
      <div className="p-4 m-3 bg-slate-900/50 border border-slate-800 rounded-lg text-[11px] font-mono space-y-1.5 text-slate-400">
        <div className="flex justify-between items-center text-slate-300 font-sans font-semibold">
          <span>Core Engine</span>
          <span className="text-emerald-400">MILP HiGHS</span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span>Decision Cycle</span>
          <span className="text-slate-300">1h Dispatches</span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span>Objective</span>
          <span className="text-cyan-300">Min Cost + CO2</span>
        </div>
        <div className="pt-1 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Closed-Loop Predictive OS</span>
        </div>
      </div>
    </aside>
  );
};
