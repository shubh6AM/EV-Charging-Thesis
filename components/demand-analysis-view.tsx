'use client';

import React, { useState } from 'react';
import { HourlyMetric, SimulationConfig } from '../lib/types';
import { 
  TrendingUp, 
  Clock, 
  BarChart3, 
  Zap, 
  Users, 
  Truck, 
  Activity,
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';

interface DemandAnalysisViewProps {
  hourlyMetrics: HourlyMetric[];
  config: SimulationConfig;
}

export function DemandAnalysisView({
  hourlyMetrics,
  config,
}: DemandAnalysisViewProps) {
  const [heatmapMetric, setHeatmapMetric] = useState<'total' | 'fleet' | 'retail' | 'utilization'>('total');

  // Generate synthetic 7-day heatmap matrix based on baseline curves with stochastic variations
  const days = ['Day 01', 'Day 02', 'Day 03', 'Day 04', 'Day 05', 'Day 06', 'Day 07'];
  const hours = Array.from({ length: 18 }, (_, i) => i + 6); // 6 to 23

  const getHeatmapValue = (dayIdx: number, hour: number) => {
    const isPeak = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20);
    const isMidday = hour >= 12 && hour <= 15;
    const isWeekend = dayIdx >= 5;

    let base = 2.0;
    if (isPeak) base = isWeekend ? 5.8 : 4.5;
    else if (isMidday) base = 3.2;
    else base = 1.4;

    // Small deterministic variation by day
    const seedVariation = Math.sin(dayIdx * 11 + hour * 7) * 0.8;
    const val = Math.max(0.5, base + seedVariation);

    if (heatmapMetric === 'fleet') return Number((val * (isWeekend ? 0.35 : 0.55)).toFixed(1));
    if (heatmapMetric === 'retail') return Number((val * (isWeekend ? 0.65 : 0.45)).toFixed(1));
    if (heatmapMetric === 'utilization') return Math.min(100, Math.round(val * 16));
    return Number(val.toFixed(1));
  };

  const getHeatmapColor = (val: number) => {
    if (heatmapMetric === 'utilization') {
      if (val >= 80) return 'bg-emerald-600 text-white';
      if (val >= 60) return 'bg-emerald-400 text-slate-900';
      if (val >= 40) return 'bg-emerald-200 text-slate-800';
      return 'bg-slate-100 text-slate-500';
    }
    if (val >= 5.0) return 'bg-emerald-600 text-white';
    if (val >= 3.5) return 'bg-emerald-400 text-slate-900';
    if (val >= 2.0) return 'bg-emerald-200 text-slate-800';
    return 'bg-slate-100 text-slate-500';
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800 font-mono">
                Stochastic Demand Characterization
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              EV Arrival Patterns & Demand Profiles
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Decomposing time-varying arrival intensities between predictable commercial fleets (contract logistics hubs) and stochastic walk-in retail commuters.
            </p>
          </div>

          <div className="text-right text-xs bg-slate-50 border border-slate-200 p-2.5 rounded">
            <span className="text-slate-400 block text-[10px] font-semibold uppercase">Baseline Rates</span>
            <span className="font-mono font-bold text-slate-800">
              Fleet: {config.fleetArrivalRatePerHour}/hr · Retail: {config.retailArrivalRatePerHour}/hr
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-4 h-80 shrink-0">
        {/* Chart 1: Hourly Arrival Volume by Segment */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Hourly Arrival Intensity (Vehicles/Hour)
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Segment Decomposition</span>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 4, color: '#fff', fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
                <Area type="monotone" dataKey="fleetArrivals" name="Fleet Demand" stroke="#2563eb" fill="#bfdbfe" />
                <Area type="monotone" dataKey="retailArrivals" name="Retail Walk-in" stroke="#10b981" fill="#a7f3d0" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Hourly Charger Utilization Profile */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Station Asset Utilization (%) by Operating Hour
            </span>
            <span className="text-[10px] text-slate-500 font-mono">4 x 60 kW Bays</span>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} interval={2} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#64748b' }} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 4, color: '#fff', fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
                <Line type="monotone" dataKey="utilizationPercent" name="Station Utilization %" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Demand Heatmap (Hour vs Day) */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              7-Day Operations Demand Heatmap
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Corridor arrival density matrix across operating hours (06:00 to 23:00) and simulation days.
            </p>
          </div>

          {/* Metric Selector Buttons */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded p-1 text-xs">
            {(['total', 'fleet', 'retail', 'utilization'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setHeatmapMetric(m)}
                className={`px-3 py-1 rounded capitalize font-medium cursor-pointer transition-colors ${
                  heatmapMetric === m ? 'bg-white text-slate-900 font-semibold shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m === 'total' ? 'Total Demand' : m === 'fleet' ? 'Fleet Only' : m === 'retail' ? 'Retail Only' : 'Utilization %'}
              </button>
            ))}
          </div>
        </div>

        {/* The Heatmap Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Header: Hours */}
            <div className="grid grid-cols-19 gap-1 text-[10px] font-mono text-slate-500 font-bold mb-1.5 text-center">
              <div className="col-span-1 text-left font-sans text-slate-400">Day</div>
              {hours.map((h) => (
                <div key={h}>{h < 10 ? `0${h}` : h}h</div>
              ))}
            </div>

            {/* Rows: Days */}
            <div className="space-y-1">
              {days.map((dayLabel, dayIdx) => (
                <div key={dayLabel} className="grid grid-cols-19 gap-1 items-center text-center">
                  <div className="col-span-1 text-[11px] font-semibold text-slate-600 text-left">
                    {dayLabel}
                  </div>
                  {hours.map((hour) => {
                    const val = getHeatmapValue(dayIdx, hour);
                    const colorClass = getHeatmapColor(val);

                    return (
                      <div
                        key={hour}
                        className={`h-7 rounded text-[10px] font-mono font-medium flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${colorClass}`}
                        title={`${dayLabel} at ${hour}:00 · ${heatmapMetric === 'utilization' ? `${val}%` : `${val} veh/hr`}`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Heatmap Legend */}
            <div className="flex items-center justify-end gap-3 mt-4 text-[11px] text-slate-500">
              <span>Intensity:</span>
              <div className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-200" />
                <span>Low</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded bg-emerald-200" />
                <span>Moderate</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded bg-emerald-400" />
                <span>High</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600 text-white" />
                <span>Peak Congestion</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Illustrative Baseline Profile Documentation */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-4 text-xs space-y-2">
        <span className="font-bold text-slate-800 uppercase tracking-wide block">
          Illustrative Baseline Demand Profile (Configurable Simulation Assumption)
        </span>
        <div className="grid grid-cols-5 gap-3 text-slate-600">
          <div className="p-2 bg-white rounded border border-slate-200">
            <strong className="block text-slate-800 font-mono">06:00–09:00</strong>
            <span className="text-[11px]">Morning intercity corridor rush ({config.morningPeakMultiplier}x multiplier)</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <strong className="block text-slate-800 font-mono">09:00–12:00</strong>
            <span className="text-[11px]">Moderate transit traffic & standard commercial turnaround</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <strong className="block text-slate-800 font-mono">12:00–16:00</strong>
            <span className="text-[11px]">Lower retail demand; midday fleet top-up staging</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <strong className="block text-slate-800 font-mono">16:00–20:00</strong>
            <span className="text-[11px]">Evening corridor peak ({config.eveningPeakMultiplier}x multiplier); highest reneging risk</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <strong className="block text-slate-800 font-mono">20:00–23:00</strong>
            <span className="text-[11px]">Late evening transit ({config.offPeakMultiplier}x multiplier)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
