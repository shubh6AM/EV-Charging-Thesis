'use client';

import React, { useState } from 'react';
import { SimulationConfig, ExperimentPolicySummary } from '../lib/types';
import { SimulationState } from '../lib/simulation-engine';
import { 
  FlaskConical, 
  Play, 
  RotateCcw, 
  Download, 
  Shuffle, 
  CheckCircle2, 
  ShieldCheck, 
  TrendingUp, 
  Clock, 
  Users, 
  Zap, 
  DollarSign, 
  FileSpreadsheet,
  AlertTriangle,
  Info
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

interface ResearchExperimentViewProps {
  baseConfig: SimulationConfig;
  onOpenExport: () => void;
}

export function ResearchExperimentView({
  baseConfig,
  onOpenExport,
}: ResearchExperimentViewProps) {
  const [replications, setReplications] = useState<number>(25);
  const [seed, setSeed] = useState<number>(baseConfig.randomSeed);
  const [fleetRate, setFleetRate] = useState<number>(baseConfig.fleetArrivalRatePerHour);
  const [retailRate, setRetailRate] = useState<number>(baseConfig.retailArrivalRatePerHour);
  const [noShowProb, setNoShowProb] = useState<number>(baseConfig.fleetNoShowProbability);
  const [abandonmentTolerance, setAbandonmentTolerance] = useState<number>(baseConfig.retailAvgWaitingToleranceMin);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [results, setResults] = useState<ExperimentPolicySummary[] | null>(null);

  const handleGenerateSeed = () => {
    const newSeed = Math.floor(10000000 + Math.random() * 90000000);
    setSeed(newSeed);
  };

  const handleRunExperiment = () => {
    setIsRunning(true);
    setTimeout(() => {
      const expConfig: SimulationConfig = {
        ...baseConfig,
        randomSeed: seed,
        fleetArrivalRatePerHour: fleetRate,
        retailArrivalRatePerHour: retailRate,
        fleetNoShowProbability: noShowProb,
        retailAvgWaitingToleranceMin: abandonmentTolerance,
      };

      const expSummaries = SimulationState.runExperimentReplications(replications, expConfig);
      setResults(expSummaries);
      setIsRunning(false);
    }, 350);
  };

  const handleReset = () => {
    setReplications(25);
    setSeed(baseConfig.randomSeed);
    setFleetRate(baseConfig.fleetArrivalRatePerHour);
    setRetailRate(baseConfig.retailArrivalRatePerHour);
    setNoShowProb(baseConfig.fleetNoShowProbability);
    setAbandonmentTolerance(baseConfig.retailAvgWaitingToleranceMin);
    setResults(null);
  };

  const handleExportExperimentCSV = () => {
    if (!results) return;
    const headers = [
      'Policy',
      'Replications',
      'UtilizationMean',
      'UtilizationStd',
      'EnergyDeliveredKWhMean',
      'AvgWaitTimeMinMean',
      'Percentile95WaitTimeMinMean',
      'FleetSLAMean',
      'RetailSLAMean',
      'AbandonmentRateCountMean',
      'CompletedSessionsMean',
      'FleetSLAViolationsMean',
      'RevenueProxyINRMean',
      'ContributionProxyINRMean',
    ].join(',');

    const rows = results.map((r) => [
      `"${r.policyName}"`,
      r.replications,
      r.utilizationMean,
      r.utilizationStd,
      r.energyDeliveredMean,
      r.avgWaitTimeMean,
      r.percentile95WaitTimeMean,
      r.fleetSLAMean,
      r.retailSLAMean,
      r.abandonmentRateMean,
      r.completedSessionsMean,
      r.fleetSLAViolationsMean,
      r.revenueProxyMean,
      r.contributionProxyMean,
    ].join(','));

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `thesis_experiment_replications_seed_${seed}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Prepare chart comparison data
  const chartData = results
    ? results.map((r) => ({
        name: r.policyName.replace(' (Proposed)', ''),
        'Utilization %': r.utilizationMean,
        'Fleet SLA %': r.fleetSLAMean,
        'Retail SLA %': r.retailSLAMean,
        'Avg Wait (min)': r.avgWaitTimeMean,
        '95th %ile Wait (min)': r.percentile95WaitTimeMean,
      }))
    : [];

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FlaskConical className="w-4 h-4 text-purple-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-purple-800 font-mono">
              Academic Research Laboratory
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Research Experiment & Stochastic Replications
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Execute controlled Monte Carlo stochastic replications with a deterministic seed to evaluate cross-policy statistical variance, 95th percentile queue waiting times, and SLA violation risks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {results && (
            <button
              onClick={handleExportExperimentCSV}
              className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>EXPORT EXPERIMENT CSV</span>
            </button>
          )}

          <button
            onClick={handleRunExperiment}
            disabled={isRunning}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'RUNNING REPLICATIONS...' : 'RUN EXPERIMENT'}</span>
          </button>
        </div>
      </div>

      {/* Experiment Parameters & Reproducibility Control Box */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Experiment Configuration & Seeded Reproducibility
            </h2>
          </div>
          <button
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET PARAMETERS</span>
          </button>
        </div>

        <div className="grid grid-cols-6 gap-3.5 text-xs">
          {/* Seed */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-500">Random Seed</span>
              <button
                onClick={handleGenerateSeed}
                className="text-[10px] text-purple-700 font-semibold hover:underline"
              >
                Re-seed
              </button>
            </div>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 text-xs"
            />
            <span className="text-[9px] text-slate-400 block font-mono">Mulberry32 PRNG</span>
          </div>

          {/* Replications */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Replications (N)</span>
            <select
              value={replications}
              onChange={(e) => setReplications(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-semibold text-xs text-slate-900"
            >
              <option value={10}>10 Runs (Fast)</option>
              <option value={25}>25 Runs (Standard)</option>
              <option value={50}>50 Runs (Robust)</option>
              <option value={100}>100 Runs (Publication)</option>
            </select>
            <span className="text-[9px] text-slate-400 block">Independent trials</span>
          </div>

          {/* Fleet Rate */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Fleet Arrival Rate</span>
            <input
              type="number"
              step="0.1"
              value={fleetRate}
              onChange={(e) => setFleetRate(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs text-slate-900"
            />
            <span className="text-[9px] text-slate-400 block font-mono">veh/hr [SYNTHETIC]</span>
          </div>

          {/* Retail Rate */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Retail Arrival Rate</span>
            <input
              type="number"
              step="0.1"
              value={retailRate}
              onChange={(e) => setRetailRate(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs text-slate-900"
            />
            <span className="text-[9px] text-slate-400 block font-mono">veh/hr [ASSUMPTION]</span>
          </div>

          {/* Fleet No-Show */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Fleet No-Show Prob</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="0.5"
              value={noShowProb}
              onChange={(e) => setNoShowProb(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs text-slate-900"
            />
            <span className="text-[9px] text-slate-400 block font-mono">p = {noShowProb}</span>
          </div>

          {/* Abandonment Tolerance */}
          <div className="p-3 bg-slate-50 rounded border border-slate-200/80 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Reneging Tolerance</span>
            <input
              type="number"
              value={abandonmentTolerance}
              onChange={(e) => setAbandonmentTolerance(Number(e.target.value))}
              className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-mono text-xs text-slate-900"
            />
            <span className="text-[9px] text-slate-400 block font-mono">Mean {abandonmentTolerance} min</span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Policy Replications Comparison Table */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Multi-Replication Policy Comparison Table
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Empirical statistical means and variance across {replications} stochastic replications per policy.
            </p>
          </div>
          {results && (
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              DATA MODE: RESEARCH EXPERIMENT
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold bg-slate-50">
                <th className="py-2.5 px-3">Performance Measure</th>
                <th className="py-2.5 px-3 text-blue-700">Policy 1: Fleet Reserved</th>
                <th className="py-2.5 px-3 text-emerald-700">Policy 2: Retail Priority</th>
                <th className="py-2.5 px-3 text-slate-700">Policy 3: Fixed Share (50/50)</th>
                <th className="py-2.5 px-3 text-purple-800 font-bold bg-purple-50">Policy 4: Dynamic Allocation (Proposed)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
              {results ? (
                <>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Charger Utilization (Mean ± Std)</td>
                    <td className="py-2.5 px-3">{results[0].utilizationMean}% ± {results[0].utilizationStd}%</td>
                    <td className="py-2.5 px-3">{results[1].utilizationMean}% ± {results[1].utilizationStd}%</td>
                    <td className="py-2.5 px-3">{results[2].utilizationMean}% ± {results[2].utilizationStd}%</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].utilizationMean}% ± {results[3].utilizationStd}%</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Energy Delivered Today (kWh Mean)</td>
                    <td className="py-2.5 px-3">{results[0].energyDeliveredMean} kWh</td>
                    <td className="py-2.5 px-3">{results[1].energyDeliveredMean} kWh</td>
                    <td className="py-2.5 px-3">{results[2].energyDeliveredMean} kWh</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].energyDeliveredMean} kWh</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Average Waiting Time (min Mean)</td>
                    <td className="py-2.5 px-3">{results[0].avgWaitTimeMean}m</td>
                    <td className="py-2.5 px-3">{results[1].avgWaitTimeMean}m</td>
                    <td className="py-2.5 px-3">{results[2].avgWaitTimeMean}m</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].avgWaitTimeMean}m</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">95th Percentile Waiting Time (min Mean)</td>
                    <td className="py-2.5 px-3">{results[0].percentile95WaitTimeMean}m</td>
                    <td className="py-2.5 px-3 text-red-600 font-bold">{results[1].percentile95WaitTimeMean}m</td>
                    <td className="py-2.5 px-3">{results[2].percentile95WaitTimeMean}m</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-purple-50/50">{results[3].percentile95WaitTimeMean}m</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Fleet Service Level (SLA % Mean)</td>
                    <td className="py-2.5 px-3 font-bold text-blue-700">{results[0].fleetSLAMean}%</td>
                    <td className="py-2.5 px-3 text-red-600 font-bold">{results[1].fleetSLAMean}%</td>
                    <td className="py-2.5 px-3">{results[2].fleetSLAMean}%</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].fleetSLAMean}%</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Retail Service Level (% Mean)</td>
                    <td className="py-2.5 px-3 text-amber-700">{results[0].retailSLAMean}%</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{results[1].retailSLAMean}%</td>
                    <td className="py-2.5 px-3">{results[2].retailSLAMean}%</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].retailSLAMean}%</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Abandonment Rate (Reneged Mean)</td>
                    <td className="py-2.5 px-3 text-red-600">{results[0].abandonmentRateMean} veh</td>
                    <td className="py-2.5 px-3 text-emerald-700">{results[1].abandonmentRateMean} veh</td>
                    <td className="py-2.5 px-3">{results[2].abandonmentRateMean} veh</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-purple-50/50">{results[3].abandonmentRateMean} veh</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Completed Sessions (Mean)</td>
                    <td className="py-2.5 px-3">{results[0].completedSessionsMean}</td>
                    <td className="py-2.5 px-3">{results[1].completedSessionsMean}</td>
                    <td className="py-2.5 px-3">{results[2].completedSessionsMean}</td>
                    <td className="py-2.5 px-3 font-bold text-purple-900 bg-purple-50/50">{results[3].completedSessionsMean}</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Fleet SLA Violations (&gt;15m wait)</td>
                    <td className="py-2.5 px-3 text-blue-700">{results[0].fleetSLAViolationsMean}</td>
                    <td className="py-2.5 px-3 text-red-600 font-bold">{results[1].fleetSLAViolationsMean}</td>
                    <td className="py-2.5 px-3">{results[2].fleetSLAViolationsMean}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-purple-50/50">{results[3].fleetSLAViolationsMean}</td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold font-sans">Gross Contribution Proxy (Mean ₹)</td>
                    <td className="py-2.5 px-3">₹{results[0].contributionProxyMean.toLocaleString()}</td>
                    <td className="py-2.5 px-3">₹{results[1].contributionProxyMean.toLocaleString()}</td>
                    <td className="py-2.5 px-3">₹{results[2].contributionProxyMean.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 bg-purple-50/50">₹{results[3].contributionProxyMean.toLocaleString()}</td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 italic font-sans">
                    Click &ldquo;RUN EXPERIMENT&rdquo; to execute {replications} stochastic replications across all four policies.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Visual Chart */}
        {results && (
          <div className="h-64 pt-4 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2">
              Cross-Policy Replications Benchmark
            </span>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 4, color: '#fff', fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                <Bar dataKey="Utilization %" fill="#10b981" />
                <Bar dataKey="Fleet SLA %" fill="#3b82f6" />
                <Bar dataKey="Retail SLA %" fill="#8b5cf6" />
                <Bar dataKey="Avg Wait (min)" fill="#f59e0b" />
                <Bar dataKey="95th %ile Wait (min)" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
