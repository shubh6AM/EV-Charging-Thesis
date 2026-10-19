'use client';

import React from 'react';
import { SimulationMetrics, SimulationConfig, AllocationPolicyType } from '../../lib/types';
import { Award, CheckCircle, Clock, Zap, DollarSign, Users, AlertCircle, ArrowRight, X } from 'lucide-react';

interface ResultsSummaryModalProps {
  metrics: SimulationMetrics;
  config: SimulationConfig;
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
}

export function ResultsSummaryModal({
  metrics,
  config,
  isOpen,
  onClose,
  onExport,
}: ResultsSummaryModalProps) {
  if (!isOpen) return null;

  const policyNameMap: Record<AllocationPolicyType, string> = {
    fleet_reserved: 'Fleet Reserved Capacity (Static)',
    retail_priority: 'Retail Priority (FCFS)',
    fixed_share: 'Fixed Share (50/50 Split)',
    dynamic_allocation: 'State-Dependent Dynamic Allocation',
  };

  // Generate automated explanation based on metrics
  const generateWhatChangedExplanation = () => {
    if (config.policy === 'dynamic_allocation') {
      return `State-Dependent Dynamic Allocation unlocked ${metrics.dynamicReleaseCount} temporary capacity reallocations to walk-in retail users during idle fleet arrival horizons. This reduced lost retail demand to ${metrics.lostRetailCustomers} sessions while preserving a ${metrics.fleetServiceLevelPercent}% Fleet Service Level Agreement (SLA).`;
    }
    if (config.policy === 'fleet_reserved') {
      return `Static Fleet Reservation maintained high SLA for commercial contracts (${metrics.fleetServiceLevelPercent}%), but suffered from capacity underutilization during lulls, leading to ${metrics.lostRetailCustomers} abandoned walk-in retail customers.`;
    }
    if (config.policy === 'retail_priority') {
      return `Retail Priority maximized immediate charger throughput (${metrics.totalEnergyDeliveredKWh} kWh), but introduced variance in fleet waiting times (${metrics.avgWaitTimeMinutes}m average), causing fleet service level to settle at ${metrics.fleetServiceLevelPercent}%.`;
    }
    return `Fixed Share policy enforced strict partition parity, yielding an overall charger utilization of ${metrics.overallUtilizationPercent}% with balanced operational trade-offs across segments.`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-xl w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-emerald-600 flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-semibold block">
                Simulation Run Output
              </span>
              <h3 className="text-base font-bold text-white">
                Simulation Run Results Summary
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Simulation Metadata Bar */}
          <div className="bg-slate-50 border border-slate-200/80 rounded p-3 text-xs flex items-center justify-between">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Active Policy</span>
              <span className="font-bold text-slate-800">{policyNameMap[config.policy]}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Simulation Horizon</span>
              <span className="font-bold text-slate-800">{config.totalDays} Day ({config.operationalHoursPerDay} hrs)</span>
            </div>
          </div>

          {/* Core Results KPIs Grid */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Total Sessions
              </span>
              <span className="text-xl font-bold font-mono text-slate-900">
                {metrics.totalSessions}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {metrics.fleetSessions} Fleet · {metrics.retailSessions} Retail
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Charger Utilization
              </span>
              <span className="text-xl font-bold font-mono text-emerald-600">
                {metrics.overallUtilizationPercent}%
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Target: &gt; 65%
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Average Wait Time
              </span>
              <span className="text-xl font-bold font-mono text-slate-900">
                {metrics.avgWaitTimeMinutes}m
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Max wait: {metrics.maxWaitTimeMinutes}m
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Fleet Service Level
              </span>
              <span className="text-xl font-bold font-mono text-blue-600">
                {metrics.fleetServiceLevelPercent}%
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Target SLA: 90%
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Lost Retail Demand
              </span>
              <span className={`text-xl font-bold font-mono ${metrics.lostRetailCustomers > 3 ? 'text-amber-600' : 'text-slate-900'}`}>
                {metrics.lostRetailCustomers}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Queue reneged sessions
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                Gross Contribution Proxy
              </span>
              <span className="text-xl font-bold font-mono text-emerald-700">
                ₹{metrics.grossContributionINR.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Revenue: ₹{metrics.totalRevenueINR.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Automated Analytical Explanation: "What changed?" */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
            <div className="flex items-center gap-1.5 mb-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Operational Analysis & Policy Impact
              </h4>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed font-sans">
              {generateWhatChangedExplanation()}
            </p>
          </div>

          <div className="text-[10px] text-slate-500 italic bg-amber-50/60 p-2.5 rounded border border-amber-200/60">
            Note: All numerical metrics above represent stochastic simulation outputs based on random seed {config.randomSeed} and baseline parameters for Sai Filling Station.
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onExport}
            className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded cursor-pointer"
          >
            Export Complete Dataset (CSV)
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
          >
            Close Summary
          </button>
        </div>
      </div>
    </div>
  );
}
