'use client';

import React, { useState } from 'react';
import { 
  SimulationConfig, 
  AllocationPolicyType, 
  Charger, 
  SimulationMetrics,
  AllocationDecision
} from '../lib/types';
import { 
  Sliders, 
  ShieldCheck, 
  Zap, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  RotateCcw,
  Info
} from 'lucide-react';

interface CapacityAllocationViewProps {
  config: SimulationConfig;
  metrics: SimulationMetrics;
  chargers: Charger[];
  lastDynamicReason: string;
  dynamicDecisionHistory: { minute: number; text: string; delta: string }[];
  allocationDecision?: AllocationDecision;
  onUpdateConfig: (newConfig: Partial<SimulationConfig>) => void;
  formatTime: (min?: number) => string;
}

export function CapacityAllocationView({
  config,
  metrics,
  chargers,
  lastDynamicReason,
  dynamicDecisionHistory,
  allocationDecision,
  onUpdateConfig,
  formatTime,
}: CapacityAllocationViewProps) {
  const [fleetRes, setFleetRes] = useState(config.fleetReservationPercent);
  const [retailRes, setRetailRes] = useState(config.retailReservationPercent);
  const [queueThreshold, setQueueThreshold] = useState(config.dynamicQueueThreshold);
  const [horizonMin, setHorizonMin] = useState(config.dynamicForecastHorizonMin);
  const [minFleetSLA, setMinFleetSLA] = useState(config.dynamicMinFleetSLA);

  const policies: { id: AllocationPolicyType; title: string; subtitle: string; description: string }[] = [
    {
      id: 'dynamic_allocation',
      title: 'Policy 4: Dynamic State-Dependent Allocation',
      subtitle: 'Thesis Proposed Optimal Heuristic',
      description: 'Dynamically reallocates idle reserved fleet capacity to walk-in retail queue when expected fleet arrival within the forecast horizon is zero and retail queue exceeds threshold. Guaranteed fast reclaim upon fleet arrival.',
    },
    {
      id: 'fleet_reserved',
      title: 'Policy 1: Static Fleet Reserved Capacity',
      subtitle: 'Strict Contract Priority',
      description: 'A fixed percentage of bays (e.g. 50-60%) are strictly reserved for commercial fleet vehicles at all times. Retail customers are blocked from these bays even if they sit empty.',
    },
    {
      id: 'retail_priority',
      title: 'Policy 2: Retail Priority (FCFS)',
      subtitle: 'First-Come First-Served Spot Model',
      description: 'Walk-in retail customers receive priority or equal access to all open chargers. No bays are held idle for incoming fleets, risking SLA penalties if commercial trucks arrive during peak retail congestion.',
    },
    {
      id: 'fixed_share',
      title: 'Policy 3: Fixed Capacity Share',
      subtitle: 'Static Partitioning (50/50 Split)',
      description: 'Station capacity is partitioned into rigid dedicated channels without cross-channel overflow or spillover, ensuring predictable separation at the expense of pooling efficiencies.',
    },
  ];

  const handleApplyPolicy = (policy: AllocationPolicyType) => {
    onUpdateConfig({ policy });
  };

  const handleApplyThresholds = () => {
    onUpdateConfig({
      fleetReservationPercent: fleetRes,
      retailReservationPercent: 100 - fleetRes,
      dynamicQueueThreshold: queueThreshold,
      dynamicForecastHorizonMin: horizonMin,
      dynamicMinFleetSLA: minFleetSLA,
    });
  };

  const handleFleetResSlider = (val: number) => {
    setFleetRes(val);
    setRetailRes(100 - val);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Title & Research Objective Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
                Core Operations Research Engine
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              EV Charging Capacity Allocation Policies
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Evaluating the operational trade-off between contractual B2B fleet Service Level Agreements (SLA) and walk-in retail queue reneging (lost demand) at Sai Filling Station.
            </p>
          </div>

          <div className="text-right bg-slate-50 border border-slate-200 px-3 py-2 rounded">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Active Policy</span>
            <span className="text-xs font-bold font-mono text-emerald-700">
              {config.policy.toUpperCase().replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Capacity Allocation Bar & Animated Shift */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Total Station Capacity Distribution ({config.numChargers} DC Fast Chargers · {config.chargerPowerKW} kW Each)
          </h2>
          <span className="text-xs text-slate-500 font-mono">
            Current Shift: Fleet {fleetRes}% ⇄ Retail {retailRes}%
          </span>
        </div>

        {/* The Allocation Visual Bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-100 h-8 rounded-lg overflow-hidden flex border border-slate-200 shadow-inner">
            <div
              className="bg-blue-600 h-full flex items-center justify-center text-xs font-bold text-white transition-all duration-500 gap-1.5"
              style={{ width: `${fleetRes}%` }}
            >
              <ShieldCheck className="w-4 h-4 text-blue-200" />
              <span>Fleet Reserved: {fleetRes}% ({Math.round(config.numChargers * (fleetRes / 100))} Bays)</span>
            </div>
            <div
              className="bg-emerald-600 h-full flex items-center justify-center text-xs font-bold text-white transition-all duration-500 gap-1.5"
              style={{ width: `${retailRes}%` }}
            >
              <Users className="w-4 h-4 text-emerald-200" />
              <span>Retail Available: {retailRes}% ({Math.round(config.numChargers * (retailRes / 100))} Bays)</span>
            </div>
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>0% Capacity</span>
            <span>50% Midpoint</span>
            <span>100% Full Capacity</span>
          </div>
        </div>

        {/* Live Decision Reason Callout */}
        <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-lg flex items-start gap-3">
          <div className="w-8 h-8 rounded bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
                Latest Allocation Decision Trigger
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Real-time Rule Output</span>
            </div>
            <p className="text-xs text-slate-700 font-sans leading-relaxed">
              &ldquo;{lastDynamicReason}&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Policy Selection Cards Grid (The 4 Policies) */}
      <div className="grid grid-cols-2 gap-4">
        {policies.map((p) => {
          const isSelected = config.policy === p.id;
          return (
            <div
              key={p.id}
              onClick={() => handleApplyPolicy(p.id)}
              className={`p-4 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-50/50 border-emerald-600 shadow-sm ring-1 ring-emerald-600'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900 tracking-tight">
                    {p.title}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                      Active
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-emerald-800 block mb-2 font-mono">
                  {p.subtitle}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {p.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Click card to engage policy</span>
                <span className={`font-semibold ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`}>
                  {isSelected ? 'Currently Selected' : 'Select Policy →'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic Heuristic Threshold Controls & Sensitivity Sliders */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Dynamic Allocation Control Parameters
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tune mathematical release thresholds and contractual SLA safety margins for Policy 4.
            </p>
          </div>
          <button
            onClick={handleApplyThresholds}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer transition-colors shadow-xs"
          >
            Apply Allocation Parameters
          </button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Slider 1: Fleet Reservation % */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700">Fleet Reservation %:</span>
              <span className="font-mono font-bold text-blue-700">{fleetRes}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="80"
              step="5"
              value={fleetRes}
              onChange={(e) => handleFleetResSlider(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-[11px] text-slate-500 block leading-tight">
              Baseline nominal share reserved for B2B fleet contracts.
            </span>
          </div>

          {/* Slider 2: Queue Threshold */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700">Retail Queue Threshold (Θ):</span>
              <span className="font-mono font-bold text-amber-700">Q ≥ {queueThreshold} veh</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              step="1"
              value={queueThreshold}
              onChange={(e) => setQueueThreshold(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
            <span className="text-[11px] text-slate-500 block leading-tight">
              Minimum retail queue depth required to trigger temporary release of idle fleet capacity.
            </span>
          </div>

          {/* Slider 3: Forecast Horizon */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700">Fleet Forecast Lookahead (H):</span>
              <span className="font-mono font-bold text-slate-900">{horizonMin} minutes</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={horizonMin}
              onChange={(e) => setHorizonMin(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[11px] text-slate-500 block leading-tight">
              Time window to evaluate expected fleet arrivals before unlocking bays.
            </span>
          </div>
        </div>
      </div>

      {/* Live Allocation Decision Telemetry (Requirement 7) */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-lg p-5 shadow-md space-y-4 font-sans">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-emerald-400">
              ALLOCATION DECISION
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Recorded at {allocationDecision?.timestamp || formatTime()}
          </span>
        </div>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-5 space-y-2.5">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Decision:</span>
              <span className="text-sm font-bold text-white font-mono block">
                {allocationDecision?.decision || 'Allocate DC-03 to Retail'}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Decision Logic:</span>
              <p className="text-xs text-slate-200 leading-relaxed bg-slate-800/70 p-2.5 rounded border border-slate-700/60">
                {allocationDecision?.decisionLogic || 'Fleet demand is below protected capacity threshold while retail waiting demand is elevated.'}
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Action:</span>
              <p className="text-xs text-emerald-300 font-medium leading-relaxed bg-emerald-950/40 p-2.5 rounded border border-emerald-800/40">
                {allocationDecision?.action || 'Release 1 temporarily reserved fleet bay to retail.'}
              </p>
            </div>
          </div>

          <div className="col-span-7 bg-slate-800/80 rounded-lg p-4 border border-slate-700 text-xs font-mono space-y-2.5">
            <span className="text-[10px] text-slate-400 uppercase font-sans font-bold block mb-1">
              Active State-Dependent Algorithmic Inputs:
            </span>
            <div className="grid grid-cols-2 gap-2 text-slate-300">
              <div className="p-2.5 bg-slate-900/90 rounded border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block font-sans">Fleet forecast next 30 min:</span>
                <span className="text-sm font-bold text-white">{allocationDecision?.inputs?.fleetForecastNext30Min ?? 1.2} arrivals</span>
              </div>
              <div className="p-2.5 bg-slate-900/90 rounded border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block font-sans">Retail queue:</span>
                <span className="text-sm font-bold text-amber-400">{allocationDecision?.inputs?.retailQueue ?? 2} vehicles</span>
              </div>
              <div className="p-2.5 bg-slate-900/90 rounded border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block font-sans">Fleet protected capacity:</span>
                <span className="text-sm font-bold text-blue-400">{allocationDecision?.inputs?.fleetProtectedCapacityBays ?? 1} bay</span>
              </div>
              <div className="p-2.5 bg-slate-900/90 rounded border border-slate-700/60">
                <span className="text-[10px] text-slate-400 block font-sans">Retail waiting tolerance:</span>
                <span className="text-sm font-bold text-white">{allocationDecision?.inputs?.retailWaitingToleranceMin ?? 10} min</span>
              </div>
            </div>
            <div className="p-2.5 bg-slate-900/90 rounded border border-slate-700/60 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-sans">Available operational chargers:</span>
              <span className="text-sm font-bold text-emerald-400">{allocationDecision?.inputs?.availableChargers ?? chargers.filter(c => c.status === 'available').length} bays</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Dynamic Decision Log Table */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Transparent Dynamic Allocation Decision History
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            {dynamicDecisionHistory.length} State-Triggered Transitions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold">
                <th className="py-2 px-3">Simulation Time</th>
                <th className="py-2 px-3">Policy Shift Delta</th>
                <th className="py-2 px-3">Analytical Mathematical Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {dynamicDecisionHistory.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-4 text-center text-slate-400 italic font-sans">
                    Nominal policy operating within bounds · No threshold crossings recorded yet
                  </td>
                </tr>
              ) : (
                dynamicDecisionHistory.slice(0, 8).map((decision, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-2 px-3 text-slate-800 font-semibold">{formatTime(decision.minute)}</td>
                    <td className="py-2 px-3 text-emerald-700 font-bold">{decision.delta}</td>
                    <td className="py-2 px-3 text-slate-600 font-sans">{decision.text}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
