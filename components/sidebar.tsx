'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Activity, 
  Sliders, 
  TrendingUp, 
  FlaskConical, 
  BarChart3, 
  BookOpen, 
  FileSpreadsheet, 
  Settings2, 
  Info,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export type NavTab = 
  | 'dashboard' 
  | 'map' 
  | 'live_sim' 
  | 'capacity_allocation' 
  | 'demand_analysis' 
  | 'scenario_lab' 
  | 'performance' 
  | 'research_notes' 
  | 'field_data' 
  | 'settings' 
  | 'about';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  queueCount: number;
  alertCount: number;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  queueCount,
  alertCount,
}: SidebarProps) {
  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string | number; badgeColor?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Station Map', icon: MapPin },
    { id: 'live_sim', label: 'Live Simulation', icon: Activity, badge: queueCount > 0 ? `Q: ${queueCount}` : undefined, badgeColor: 'bg-amber-100 text-amber-800' },
    { id: 'capacity_allocation', label: 'Capacity Allocation', icon: Sliders },
    { id: 'demand_analysis', label: 'Demand Analysis', icon: TrendingUp },
    { id: 'scenario_lab', label: 'Scenario Lab', icon: FlaskConical },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
    { id: 'research_notes', label: 'Research Notes', icon: BookOpen },
    { id: 'field_data', label: 'Field Data', icon: FileSpreadsheet, badge: 'Sai Stn', badgeColor: 'bg-emerald-50 text-emerald-700' },
    { id: 'settings', label: 'What-If Controls', icon: Settings2 },
    { id: 'about', label: 'About Research', icon: Info },
  ];

  return (
    <aside className="w-56 bg-slate-50 border-r border-slate-200/90 flex flex-col justify-between select-none font-sans shrink-0">
      <div className="py-3 px-2 space-y-0.5">
        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Simulation Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-medium transition-colors cursor-pointer text-left ${
                isActive
                  ? 'bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/90'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded ${item.badgeColor || 'bg-slate-200 text-slate-700'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Case Study Meta Widget (Bottom) */}
      <div className="p-3 m-2 bg-white rounded border border-slate-200/80 text-[11px] space-y-1">
        <div className="flex items-center justify-between font-semibold text-slate-800">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            BPCL Sai Station
          </span>
          <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1 rounded">Case Site</span>
        </div>
        <p className="text-[10px] text-slate-500 leading-tight">
          Gola Gokaran Nath, Kheri, UP
        </p>
        <div className="pt-1 border-t border-slate-100 text-[9px] text-slate-400">
          Status: Calibrated Simulation
        </div>
      </div>
    </aside>
  );
}
