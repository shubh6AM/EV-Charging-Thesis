'use client';

import React, { useState } from 'react';
import { SimulationConfig, SimulationMetrics, CompletedSession, EventLog } from '../../lib/types';
import { Download, FileText, Database, FileSpreadsheet, X, Check } from 'lucide-react';

interface ExportModalProps {
  config: SimulationConfig;
  metrics: SimulationMetrics;
  sessions: CompletedSession[];
  logs: EventLog[];
  isOpen: boolean;
  onClose: () => void;
}

export function ExportModal({
  config,
  metrics,
  sessions,
  logs,
  isOpen,
  onClose,
}: ExportModalProps) {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!isOpen) return null;

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportSessionsCSV = () => {
    const headers = [
      'SessionId',
      'VehicleId',
      'UserType',
      'Category',
      'FleetCompany',
      'ChargerId',
      'ArrivalTimeMin',
      'StartTimeMin',
      'EndTimeMin',
      'WaitTimeMin',
      'ChargingDurationMin',
      'InitialSOC',
      'FinalSOC',
      'EnergyDeliveredKWh',
      'TariffPerKWh',
      'RevenueINR',
      'ElectricityCostINR',
      'GrossMarginINR',
      'IsFieldData',
    ].join(',');

    const rows = sessions.map((s) => [
      s.sessionId,
      s.vehicleId,
      s.userType,
      s.category,
      `"${s.fleetCompany || 'N/A'}"`,
      s.chargerId,
      s.arrivalTime,
      s.startTime,
      s.endTime,
      s.waitTimeMin,
      s.chargingDurationMin,
      s.initialSOC,
      s.finalSOC,
      s.energyDeliveredKWh,
      s.tariffPerKWh,
      s.revenueINR,
      s.electricityCostINR,
      s.grossMarginINR,
      s.isFieldData,
    ].join(','));

    const csv = [headers, ...rows].join('\n');
    downloadFile(csv, `ev_charging_sessions_seed_${config.randomSeed}.csv`, 'text/csv');
  };

  const handleExportJSON = () => {
    const payload = {
      project: 'EV Operations Lab - Capacity Allocation Simulator',
      institution: 'IIM Indore',
      caseStudy: 'Sai Filling Station (BPCL, Gola Gokaran Nath, Kheri)',
      timestamp: new Date().toISOString(),
      config,
      metrics,
      sessionsCount: sessions.length,
      sessions,
      eventLogs: logs.slice(0, 100),
    };
    downloadFile(JSON.stringify(payload, null, 2), `ev_simulation_state_seed_${config.randomSeed}.json`, 'application/json');
  };

  const handleExportReport = () => {
    const reportText = `================================================================================
EV OPERATIONS LAB: ACADEMIC SIMULATION EXPERIMENT REPORT
IIM INDORE · MBA THESIS RESEARCH PROJECT
Case Study: Sai Filling Station (Bharat Petroleum, Gola Gokaran Nath, Kheri, UP)
================================================================================

1. EXPERIMENTAL CONFIGURATION
--------------------------------------------------------------------------------
Policy Evaluated:               ${config.policy.toUpperCase()}
Random Seed:                    ${config.randomSeed} (Mulberry32 PRNG)
Physical Fast Chargers:         ${config.numChargers} x ${config.chargerPowerKW} kW CCS-2
Operational Duration:           ${config.totalDays} Day(s) (${config.operationalHoursPerDay} hrs/day)
Fleet Reservation Ratio:        ${config.fleetReservationPercent}%
Retail Reservation Ratio:       ${config.retailReservationPercent}%
Dynamic Release Threshold:      Queue >= ${config.dynamicQueueThreshold} vehicles
Forecast Lookahead Horizon:     ${config.dynamicForecastHorizonMin} minutes

2. DEMAND & BEHAVIORAL ASSUMPTIONS
--------------------------------------------------------------------------------
Fleet Arrival Intensity:        ${config.fleetArrivalRatePerHour} vehicles/hr (Base)
Retail Arrival Intensity:       ${config.retailArrivalRatePerHour} vehicles/hr (Base)
Peak Period Multiplier:         ${config.morningPeakMultiplier}x (AM) / ${config.eveningPeakMultiplier}x (PM)
Fleet Energy Draw (Mean):       ${config.avgFleetRequiredKWh} kWh (Std: ${config.fleetRequiredKWhVariance})
Retail Energy Draw (Mean):      ${config.avgRetailRequiredKWh} kWh (Std: ${config.retailRequiredKWhVariance})
Retail Impatience Tolerance:    Mean ${config.retailAvgWaitingToleranceMin} minutes (Exponential)

3. SIMULATED OPERATIONAL PERFORMANCE METRICS
--------------------------------------------------------------------------------
Overall Charger Utilization:    ${metrics.overallUtilizationPercent}%
Total Charging Sessions:        ${metrics.totalSessions} (${metrics.fleetSessions} Fleet / ${metrics.retailSessions} Retail)
Average Queue Wait Time:        ${metrics.avgWaitTimeMinutes} minutes
Maximum Observed Wait Time:     ${metrics.maxWaitTimeMinutes} minutes
Fleet Contract SLA Level:       ${metrics.fleetServiceLevelPercent}%
Retail Service Level:           ${metrics.retailServiceLevelPercent}%
Total Energy Throughput:        ${metrics.totalEnergyDeliveredKWh} kWh
Lost Retail Demand (Reneged):   ${metrics.lostRetailCustomers} vehicles
Dynamic Capacity Shifts:        ${metrics.dynamicReleaseCount} releases

4. ECONOMIC & FINANCIAL PROXIES (INR)
--------------------------------------------------------------------------------
Total Station Revenue:          Rs. ${metrics.totalRevenueINR.toLocaleString()}
Grid Energy Cost (@ Rs. 8.5/kWh): Rs. ${metrics.totalEnergyCostINR.toLocaleString()}
Estimated Gross Contribution:   Rs. ${metrics.grossContributionINR.toLocaleString()}

5. ACADEMIC INTEGRITY DISCLAIMER
--------------------------------------------------------------------------------
This report summarizes an academic discrete-event simulation model developed for
an MBA thesis at IIM Indore. Unless tagged as verified field observation data,
all figures represent calibrated synthetic outputs for analytical comparison.
================================================================================
Generated: ${new Date().toLocaleString()}
Researcher: Shubham Pandey (IIM Indore)
================================================================================`;

    downloadFile(reportText, `ev_operations_thesis_report_${config.policy}.txt`, 'text/plain');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Download className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">
              Export Simulation Data & Report
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Download complete telemetry, discrete-event logs, or a structured academic thesis simulation report for offline econometric and queueing analysis in R, Python, or Excel.
          </p>

          <div className="space-y-3">
            {/* CSV Sessions */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Completed Sessions Dataset (CSV)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Includes all {sessions.length} charging sessions with timestamps, kWh, SOC, and tariffs
                  </span>
                </div>
              </div>
              <button
                onClick={handleExportSessionsCSV}
                className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded cursor-pointer"
              >
                Download CSV
              </button>
            </div>

            {/* Academic Thesis Report */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Academic Simulation Summary Report (TXT)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Formatted text report with thesis methodology, parameters, seed, and KPIs
                  </span>
                </div>
              </div>
              <button
                onClick={handleExportReport}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded cursor-pointer"
              >
                Download Report
              </button>
            </div>

            {/* JSON State */}
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-purple-600" />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Complete State Machine State (JSON)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Full JSON snapshot with seed, charger arrays, queue metrics, and logs
                  </span>
                </div>
              </div>
              <button
                onClick={handleExportJSON}
                className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded cursor-pointer"
              >
                Download JSON
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
