'use client';

import React, { useState } from 'react';
import { SimulationMetrics, SimulationConfig } from '../lib/types';
import { SimulationState } from '../lib/simulation-engine';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  Users, 
  DollarSign, 
  Zap, 
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';

interface PerformanceViewProps {
  metrics: SimulationMetrics;
  config: SimulationConfig;
  onOpenExport: () => void;
}

export function PerformanceView({
  metrics,
  config,
  onOpenExport,
}: PerformanceViewProps) {
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonResults, setComparisonResults] = useState<{
    fleet: SimulationMetrics;
    retail: SimulationMetrics;
    fixed: SimulationMetrics;
    dynamic: SimulationMetrics;
  } | null>(null);

  const handleRunComparison = () => {
    setIsComparing(true);
    setTimeout(() => {
      const results = SimulationState.runPolicyComparison(config);
      setComparisonResults(results);
      setIsComparing(false);
    }, 400);
  };

  // Prepare chart comparison data
  const chartData = comparisonResults
    ? [
        {
          name: 'Utilization %',
          'Fleet Reserved': comparisonResults.fleet.overallUtilizationPercent,
          'Retail Priority': comparisonResults.retail.overallUtilizationPercent,
          'Fixed Share': comparisonResults.fixed.overallUtilizationPercent,
          'Dynamic (Proposed)': comparisonResults.dynamic.overallUtilizationPercent,
        },
        {
          name: 'Fleet SLA %',
          'Fleet Reserved': comparisonResults.fleet.fleetServiceLevelPercent,
          'Retail Priority': comparisonResults.retail.fleetServiceLevelPercent,
          'Fixed Share': comparisonResults.fixed.fleetServiceLevelPercent,
          'Dynamic (Proposed)': comparisonResults.dynamic.fleetServiceLevelPercent,
        },
        {
          name: 'Retail SLA %',
          'Fleet Reserved': comparisonResults.fleet.retailServiceLevelPercent,
          'Retail Priority': comparisonResults.retail.retailServiceLevelPercent,
          'Fixed Share': comparisonResults.fixed.retailServiceLevelPercent,
          'Dynamic (Proposed)': comparisonResults.dynamic.retailServiceLevelPercent,
        },
      ]
    : [];

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
              Operations Research Analytics
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Station Performance & Policy Evaluation
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Quantitative evaluation of capacity trade-offs between asset utilization, contractual fleet SLAs, and walk-in retail reneging.
          </p>
        </div>

        <button
          onClick={onOpenExport}
          className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>Export Analytics Dataset</span>
        </button>
      </div>

      {/* Primary KPI Metrics Summary Grid */}
      <div className="grid grid-cols-4 gap-3.5">
        <div className="p-4 bg-white border border-slate-200/90 rounded-lg shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Overall Utilization
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-emerald-600">
              {metrics.overallUtilizationPercent}%
            </span>
            <span className="text-[10px] font-mono text-slate-400">Simulation Output</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1">
            Total active bay-minutes vs available capacity
          </span>
        </div>

        <div className="p-4 bg-white border border-slate-200/90 rounded-lg shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Fleet Contract SLA
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-blue-600">
              {metrics.fleetServiceLevelPercent}%
            </span>
            <span className="text-[10px] font-mono text-slate-400">Target: ≥ 90%</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1">
            Percentage served within tolerance window
          </span>
        </div>

        <div className="p-4 bg-white border border-slate-200/90 rounded-lg shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Average Queue Wait
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {metrics.avgWaitTimeMinutes}m
            </span>
            <span className="text-[10px] font-mono text-amber-700 font-bold">Max: {metrics.maxWaitTimeMinutes}m</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1">
            Across all completed charging sessions
          </span>
        </div>

        <div className="p-4 bg-white border border-slate-200/90 rounded-lg shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Lost Retail Demand
          </span>
          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-bold font-mono ${metrics.lostRetailCustomers > 2 ? 'text-amber-600' : 'text-slate-900'}`}>
              {metrics.lostRetailCustomers}
            </span>
            <span className="text-[10px] font-mono text-slate-400">Reneged</span>
          </div>
          <span className="text-[11px] text-slate-500 block mt-1">
            Walk-in customers abandoning queue
          </span>
        </div>
      </div>

      {/* POLICY COMPARISON SECTION: The 4 Policies Run Side-by-Side */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Comparative Policy Matrix (Deterministic Simulation Evaluation)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulates all four allocation policies under identical random seed ({config.randomSeed}) to isolate operational performance.
            </p>
          </div>

          <button
            onClick={handleRunComparison}
            disabled={isComparing}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer transition-colors shadow-xs flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isComparing ? 'animate-spin' : ''}`} />
            <span>{isComparing ? 'Executing Cloned Simulations...' : 'Execute 4-Policy Comparison'}</span>
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold bg-slate-50">
                <th className="py-2.5 px-3">Performance Metric</th>
                <th className="py-2.5 px-3 text-blue-700">Policy 1: Fleet Reserved</th>
                <th className="py-2.5 px-3 text-emerald-700">Policy 2: Retail Priority</th>
                <th className="py-2.5 px-3 text-slate-700">Policy 3: Fixed Share (50/50)</th>
                <th className="py-2.5 px-3 text-emerald-800 font-bold bg-emerald-50">Policy 4: Dynamic (Proposed)</th>
                <th className="py-2.5 px-3 text-slate-400">Academic Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
              {comparisonResults ? (
                <>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Charger Utilization</td>
                    <td className="py-2.5 px-3">{comparisonResults.fleet.overallUtilizationPercent}%</td>
                    <td className="py-2.5 px-3">{comparisonResults.retail.overallUtilizationPercent}%</td>
                    <td className="py-2.5 px-3">{comparisonResults.fixed.overallUtilizationPercent}%</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">{comparisonResults.dynamic.overallUtilizationPercent}%</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Simulation Output</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Average Wait Time</td>
                    <td className="py-2.5 px-3">{comparisonResults.fleet.avgWaitTimeMinutes}m</td>
                    <td className="py-2.5 px-3">{comparisonResults.retail.avgWaitTimeMinutes}m</td>
                    <td className="py-2.5 px-3">{comparisonResults.fixed.avgWaitTimeMinutes}m</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">{comparisonResults.dynamic.avgWaitTimeMinutes}m</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Simulation Output</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Fleet Contract SLA</td>
                    <td className="py-2.5 px-3 font-bold text-blue-700">{comparisonResults.fleet.fleetServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 text-red-600">{comparisonResults.retail.fleetServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3">{comparisonResults.fixed.fleetServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">{comparisonResults.dynamic.fleetServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Simulation Output</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Retail Service Level</td>
                    <td className="py-2.5 px-3 text-amber-700">{comparisonResults.fleet.retailServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{comparisonResults.retail.retailServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3">{comparisonResults.fixed.retailServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">{comparisonResults.dynamic.retailServiceLevelPercent}%</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Simulation Output</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Lost Retail Demand (Reneged)</td>
                    <td className="py-2.5 px-3 text-red-600">{comparisonResults.fleet.lostRetailCustomers} veh</td>
                    <td className="py-2.5 px-3 text-emerald-700">{comparisonResults.retail.lostRetailCustomers} veh</td>
                    <td className="py-2.5 px-3">{comparisonResults.fixed.lostRetailCustomers} veh</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">{comparisonResults.dynamic.lostRetailCustomers} veh</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Simulation Output</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Gross Contribution Proxy</td>
                    <td className="py-2.5 px-3">₹{comparisonResults.fleet.grossContributionINR.toLocaleString()}</td>
                    <td className="py-2.5 px-3">₹{comparisonResults.retail.grossContributionINR.toLocaleString()}</td>
                    <td className="py-2.5 px-3">₹{comparisonResults.fixed.grossContributionINR.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-emerald-50/50">₹{comparisonResults.dynamic.grossContributionINR.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-sans">Financial Proxy</td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 italic font-sans">
                    Click &ldquo;Execute 4-Policy Comparison&rdquo; above to simulate and benchmark all four policies under seed {config.randomSeed}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Policy Comparison Bar Chart */}
        {comparisonResults && (
          <div className="h-64 pt-4 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
              Cross-Policy Trade-Off Benchmark
            </span>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 4, color: '#fff', fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                <Bar dataKey="Fleet Reserved" fill="#3b82f6" />
                <Bar dataKey="Retail Priority" fill="#10b981" />
                <Bar dataKey="Fixed Share" fill="#64748b" />
                <Bar dataKey="Dynamic (Proposed)" fill="#059669" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
