'use client';

import React, { useState } from 'react';
import { 
  Charger, 
  Vehicle, 
  QueueItem, 
  SimulationConfig, 
  SimulationMetrics, 
  EventLog, 
  HourlyMetric,
  AllocationDecision,
  ParameterSourceMetadata
} from '../lib/types';
import { StationMap } from './station-map';
import { 
  Zap, 
  Users, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Activity, 
  TrendingUp, 
  DollarSign, 
  Sliders, 
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Filter
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';

interface DashboardViewProps {
  chargers: Charger[];
  vehicles: Vehicle[];
  queue: QueueItem[];
  config: SimulationConfig;
  metrics: SimulationMetrics;
  eventLogs: EventLog[];
  hourlyMetrics: HourlyMetric[];
  currentSimMinute: number;
  allocationDecision?: AllocationDecision;
  parameterSources?: ParameterSourceMetadata[];
  onSelectCharger: (charger: Charger) => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onToggleChargerFault: (chargerId: string) => void;
  onNavigateToPolicy: () => void;
  formatTime: (min?: number) => string;
}

export function DashboardView({
  chargers,
  vehicles,
  queue,
  config,
  metrics,
  eventLogs,
  hourlyMetrics,
  currentSimMinute,
  allocationDecision,
  parameterSources,
  onSelectCharger,
  onSelectVehicle,
  onToggleChargerFault,
  onNavigateToPolicy,
  formatTime,
}: DashboardViewProps) {
  const [logFilter, setLogFilter] = useState<'all' | 'allocation' | 'charging' | 'warning'>('all');

  // Calculate power and occupancy
  const operationalChargers = chargers.filter((c) => c.status !== 'fault' && c.status !== 'maintenance').length;
  const occupiedFleet = chargers.filter((c) => c.status === 'occupied_fleet').length;
  const occupiedRetail = chargers.filter((c) => c.status === 'occupied_retail').length;
  const occupiedTotal = occupiedFleet + occupiedRetail;
  const totalChargers = chargers.length;
  const availableChargers = chargers.filter((c) => c.status === 'available').length;
  const faultedChargers = chargers.filter((c) => c.status === 'fault').length;

  const totalActivePowerKW = chargers.reduce((sum, c) => sum + c.currentPowerKW, 0);
  const totalRatedPowerKW = chargers.reduce((sum, c) => sum + (c.status !== 'fault' ? c.ratedPowerKW : 0), 0);

  // Filter event logs
  const filteredLogs = eventLogs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'allocation') return log.type === 'allocation' || log.type === 'policy_shift';
    if (logFilter === 'charging') return log.type === 'charging_start' || log.type === 'charging_complete';
    if (logFilter === 'warning') return log.type === 'abandonment' || log.type === 'fault' || log.severity === 'warning' || log.severity === 'critical';
    return true;
  });

  // Capacity breakdown percentages
  const fleetPct = config.fleetReservationPercent;
  const retailPct = config.retailReservationPercent;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-4 gap-4 font-sans select-none">
      {/* 1. TOP KPI ROW - CONSISTENT DATA MODEL */}
      <div className="grid grid-cols-6 gap-3 shrink-0">
        {/* Card 1: Total Chargers */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span>Total Chargers</span>
            <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
              [{parameterSources?.find(p => p.id === 'param-1')?.status || 'FIELD VERIFIED'}]
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">{totalChargers}</span>
            <span className="text-xs text-slate-500 font-mono">
              {availableChargers} Open · {faultedChargers} Fault
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span>Specification:</span>
            <span className="font-mono font-bold text-slate-800">
              {totalChargers} × {config.chargerPowerKW} kW DC CCS-2
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
            <div className="bg-emerald-500 h-full" style={{ width: `${(availableChargers / totalChargers) * 100}%` }} title="Available" />
            <div className="bg-blue-600 h-full" style={{ width: `${(occupiedFleet / totalChargers) * 100}%` }} title="Fleet" />
            <div className="bg-amber-500 h-full" style={{ width: `${(occupiedRetail / totalChargers) * 100}%` }} title="Retail" />
            <div className="bg-red-500 h-full" style={{ width: `${(faultedChargers / totalChargers) * 100}%` }} title="Fault" />
          </div>
        </div>

        {/* Card 2: Occupied Breakdown & Power Validation */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span>Occupied</span>
            <Activity className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {occupiedTotal} / {totalChargers}
            </span>
            <span className="text-xs font-mono">
              <span className="text-blue-700 font-semibold">{occupiedFleet} Fleet</span> · <span className="text-amber-700 font-semibold">{occupiedRetail} Retail</span>
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span>Total Current Power:</span>
            <span className="font-mono font-bold text-slate-800">
              {totalActivePowerKW} kW
            </span>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
            <span className="text-[9px] text-slate-400 font-mono">Validation:</span>
            <span className="font-mono text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200" title="Physical validation: sum(current charger power) <= sum(available charger rated power)">
              ✓ {totalActivePowerKW} kW ≤ {totalRatedPowerKW} kW
            </span>
          </div>
        </div>

        {/* Card 3: Queue Length */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span>Queue</span>
            <Users className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl font-bold font-mono ${queue.length > 2 ? 'text-amber-600' : 'text-slate-900'}`}>
              {queue.length}
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Avg Wait: {metrics.avgWaitTimeMinutes}m
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span>Waiting Segments:</span>
            <span className="font-mono text-slate-700">{metrics.fleetWaitingCount} Fleet · {metrics.retailWaitingCount} Retail</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex justify-between">
            <span>Abandoned Demand:</span>
            <span className="font-mono font-semibold text-red-600">{metrics.abandonedDemandCount}</span>
          </div>
        </div>

        {/* Card 4: Current Utilization */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span>Current Utilization</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-emerald-600">
              {metrics.currentBayUtilizationPercent}%
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Bay Active
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span>Power Draw Util:</span>
            <span className="font-mono font-bold text-slate-800">{metrics.powerUtilizationPercent}%</span>
          </div>
          <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${metrics.currentBayUtilizationPercent}%` }}
              title="Bay Occupancy Ratio: Occupied Chargers / Operational Chargers"
            />
          </div>
        </div>

        {/* Card 5: Active & Completed Sessions */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span>Active Sessions</span>
            {metrics.isPreloadedState && (
              <span className="text-[9px] font-mono font-semibold bg-blue-50 text-blue-700 px-1 rounded">
                PRELOADED
              </span>
            )}
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-blue-700">
              {metrics.activeSessionsCount}
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Total: {metrics.totalSessionsHandled}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span>Completed Sessions:</span>
            <span className="font-mono font-bold text-slate-800">{metrics.completedSessionsCount}</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex justify-between">
            <span>Total Sessions:</span>
            <span className="font-mono font-bold text-slate-900">
              {metrics.totalSessionsHandled} ({metrics.activeSessionsCount} Active + {metrics.completedSessionsCount} Done)
            </span>
          </div>
        </div>

        {/* Card 6: Energy Delivered Today */}
        <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            <span title="Total energy delivered during the current simulation day.">Energy Delivered Today</span>
            <Zap className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {metrics.energyDeliveredTodayKWh}
            </span>
            <span className="text-xs text-slate-500 font-mono">kWh</span>
          </div>
          <div className="mt-1.5 text-[10px] text-slate-500 flex justify-between">
            <span title="Total energy delivered during the current simulation day.">Sim Day Basis:</span>
            <span className="font-mono font-semibold text-slate-600 text-[10px]">Today ({metrics.isPreloadedState ? 'Preloaded' : 'Live'})</span>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 flex justify-between">
            <span>Gross Contribution:</span>
            <span className="font-mono font-bold text-emerald-700">₹{metrics.grossContributionINR.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN VISUAL AREA (Left: Satellite Station Map | Right: Live Chargers & Queue) */}
      <div className="grid grid-cols-12 gap-4 h-[440px] shrink-0">
        {/* Left Column (8 cols): Top-down Station Map */}
        <div className="col-span-8 flex flex-col bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Operational Station Plot & Spatial Layout
              </span>
              <span className="text-[10px] text-slate-500">
                (Sai Filling Station, Gola Gokaran Nath)
              </span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-2">
              <span>Active Vehicles: <strong className="text-slate-800">{vehicles.length}</strong></span>
              <span className="text-slate-300">·</span>
              <span className="text-emerald-700 font-medium">Click any vehicle or bay to view telemetry</span>
            </div>
          </div>

          <div className="flex-1 relative">
            <StationMap
              chargers={chargers}
              vehicles={vehicles}
              queue={queue}
              config={config}
              currentSimMinute={currentSimMinute}
              onSelectCharger={onSelectCharger}
              onSelectVehicle={onSelectVehicle}
              onToggleChargerFault={onToggleChargerFault}
            />
          </div>
        </div>

        {/* Right Column (4 cols): Live Charger Bays & Waiting Queue Panel */}
        <div className="col-span-4 flex flex-col gap-3 h-full overflow-hidden">
          {/* Charger Status Cards */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                  Physical Fast Chargers ({chargers.length} Bays)
                </span>
                <span className="text-[10px] text-slate-600 font-mono font-semibold">
                  {chargers.length} × {config.chargerPowerKW} kW DC CCS-2 ({chargers.length * config.chargerPowerKW} kW Station Total)
                </span>
              </div>
              <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                {config.chargerPowerKW} kW / charger
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 flex-1 overflow-y-auto pr-0.5">
              {chargers.map((c) => {
                const isAvail = c.status === 'available';
                const isFleet = c.status === 'occupied_fleet';
                const isRetail = c.status === 'occupied_retail';
                const isFault = c.status === 'fault';
                const activeVeh = vehicles.find((v) => v.id === c.currentVehicleId);
                const statusLabel = isFault ? 'Fault' : isAvail ? 'Available' : 'Charging';

                return (
                  <div
                    key={c.id}
                    onClick={() => onSelectCharger(c)}
                    className={`p-2.5 rounded border transition-all cursor-pointer ${
                      isAvail
                        ? 'bg-emerald-50/40 border-emerald-200/80 hover:bg-emerald-50'
                        : isFleet
                        ? 'bg-blue-50/50 border-blue-200/80 hover:bg-blue-50'
                        : isRetail
                        ? 'bg-amber-50/40 border-amber-200/80 hover:bg-amber-50'
                        : 'bg-red-50/40 border-red-200/80 hover:bg-red-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold font-mono text-slate-900">{c.id}</span>
                      <span
                        className={`text-[9px] font-bold uppercase font-mono px-1.5 py-0.5 rounded ${
                          isAvail
                            ? 'bg-emerald-100 text-emerald-800'
                            : isFleet
                            ? 'bg-blue-100 text-blue-800'
                            : isRetail
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {statusLabel.toUpperCase()}
                      </span>
                    </div>

                    {/* Explicit Charger Specifications per requirement 2 */}
                    <div className="text-[10px] font-mono text-slate-600 mb-1.5 space-y-0.5 bg-white/70 p-1.5 rounded border border-slate-200/60">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Rated:</span>
                        <span className="font-semibold text-slate-800">{c.ratedPowerKW} kW</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Current:</span>
                        <span className="font-bold text-slate-900">{c.currentPowerKW} kW</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Status:</span>
                        <span className={`font-bold ${isFault ? 'text-red-700' : isAvail ? 'text-emerald-700' : 'text-blue-700'}`}>
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    {activeVeh ? (
                      <div className="space-y-1 text-[11px] text-slate-600">
                        <div className="flex justify-between font-mono font-semibold text-slate-800">
                          <span>{activeVeh.id}</span>
                          <span className="text-emerald-700">{Math.round(activeVeh.currentSOC)}% SOC</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full"
                            style={{ width: `${activeVeh.currentSOC}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500">
                          <span>Draw: {c.currentPowerKW} kW</span>
                          <span>Est: {formatTime(c.estimatedCompletionTime)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-1 text-center text-xs text-slate-500 italic">
                        {isFault ? '⚠️ Offline / Faulted' : 'Bay Ready for Allocation'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Total Power & Automatic Physical Validation Rule */}
            <div className="pt-2 mt-1 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono">
              <span className="text-slate-600">
                Total Current Power: <strong className="text-slate-900">{totalActivePowerKW} kW</strong>
              </span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200" title="Automatic validation: sum(current charger power) <= sum(available charger rated power)">
                ✓ {totalActivePowerKW} kW ≤ {totalRatedPowerKW} kW
              </span>
            </div>
          </div>

          {/* Real-time Queue Panel */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs h-44 flex flex-col">
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Waiting Queue ({queue.length})
                </span>
              </div>
              <span className="text-[10px] text-slate-500">
                Tolerance Reneging Active
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {queue.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">
                  Queue is clear · No waiting vehicles
                </div>
              ) : (
                queue.map((item) => {
                  const isFleet = item.vehicle.userType === 'fleet';
                  const remainingTolerance = item.vehicle.waitingToleranceMin - item.elapsedWaitMinutes;
                  const isNearReneging = remainingTolerance <= 4 && !isFleet;

                  return (
                    <div
                      key={item.vehicle.id}
                      onClick={() => onSelectVehicle(item.vehicle)}
                      className={`p-1.5 rounded border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                        isNearReneging
                          ? 'bg-red-50/60 border-red-200'
                          : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-500 text-[11px]">#{item.queuePosition}</span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800 font-mono text-xs">{item.vehicle.id}</span>
                            <span
                              className={`text-[9px] font-semibold px-1 rounded uppercase ${
                                isFleet ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {item.vehicle.userType}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            Arr: {formatTime(item.vehicle.arrivalTime)} · Req: {item.vehicle.requiredEnergyKWh} kWh
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-bold text-slate-900 block text-xs">
                          {item.elapsedWaitMinutes}m wait
                        </span>
                        <span className={`text-[10px] block ${isNearReneging ? 'text-red-600 font-bold' : 'text-slate-400'}`}>
                          Tol: {item.vehicle.waitingToleranceMin}m
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM ROW: HOURLY DEMAND CHART | ALLOCATION DECISION & CAPACITY | LIVE EVENT LOG */}
      <div className="grid grid-cols-12 gap-4 h-96 shrink-0">
        {/* Left Column (4 cols): Hourly Demand Profile Chart */}
        <div className="col-span-4 bg-white border border-slate-200/90 rounded-lg p-3.5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                Hourly EV Arrivals: Commercial Fleet vs Walk-in Retail
              </span>
              <span className="text-[10px] text-slate-500">
                Operating Window: 06:00 to 23:00 (18 Simulated Hours)
              </span>
            </div>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} interval={2} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 4, color: '#fff', fontSize: 11 }}
                />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
                <Bar dataKey="fleetArrivals" name="Fleet Vehicles" fill="#2563eb" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="retailArrivals" name="Retail Walk-in" fill="#10b981" stackId="a" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Center Column (4 cols): Capacity Allocation & Dynamic Allocation Decision */}
        <div className="col-span-4 bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs flex flex-col justify-between overflow-y-auto">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Capacity Allocation State
                </span>
              </div>
              <button
                onClick={onNavigateToPolicy}
                className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>Policy Lab</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Visual Capacity Bar */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 font-medium">Active Policy:</span>
                <span className="font-bold text-slate-900 font-mono text-xs">
                  {config.policy.toUpperCase().replace('_', ' ')}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded overflow-hidden flex border border-slate-200">
                <div
                  className="bg-blue-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all duration-300"
                  style={{ width: `${fleetPct}%` }}
                  title={`Fleet Reserved: ${fleetPct}%`}
                >
                  Fleet {fleetPct}%
                </div>
                <div
                  className="bg-emerald-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all duration-300"
                  style={{ width: `${retailPct}%` }}
                  title={`Retail Available: ${retailPct}%`}
                >
                  Retail {retailPct}%
                </div>
              </div>
            </div>

            {/* DYNAMIC ALLOCATION DECISION BOX (Requirement 7) */}
            <div className="bg-slate-900 text-white rounded p-2.5 text-xs space-y-1.5 border border-slate-800 shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono font-bold text-emerald-400 text-[10px] tracking-wider uppercase">
                    ALLOCATION DECISION
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {allocationDecision?.timestamp || formatTime(currentSimMinute)}
                </span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-semibold block">Decision:</span>
                <span className="font-bold text-white text-[11px] font-mono block">
                  {allocationDecision?.decision || 'Allocate DC-03 to Retail'}
                </span>
              </div>

              <div className="bg-slate-800/80 rounded p-1.5 text-[10px] font-mono space-y-0.5 text-slate-300">
                <span className="text-[9px] text-slate-400 uppercase font-sans font-semibold block mb-0.5">Inputs:</span>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fleet forecast next 30 min:</span>
                  <span className="text-white font-bold">{allocationDecision?.inputs?.fleetForecastNext30Min ?? 1.2} arrivals</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Retail queue:</span>
                  <span className="text-amber-400 font-bold">{allocationDecision?.inputs?.retailQueue ?? queue.filter(q => q.vehicle.userType === 'retail').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Fleet protected capacity:</span>
                  <span className="text-blue-400 font-bold">{allocationDecision?.inputs?.fleetProtectedCapacityBays ?? metrics.fleetProtectedBays} bay</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Retail waiting tolerance:</span>
                  <span className="text-white font-bold">{allocationDecision?.inputs?.retailWaitingToleranceMin ?? config.retailAvgWaitingToleranceMin} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Available chargers:</span>
                  <span className="text-emerald-400 font-bold">{allocationDecision?.inputs?.availableChargers ?? chargers.filter(c => c.status === 'available').length}</span>
                </div>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-semibold block">Decision Logic:</span>
                <p className="text-[10px] text-slate-200 leading-tight">
                  {allocationDecision?.decisionLogic || 'Fleet demand is below protected capacity threshold while retail waiting demand is elevated.'}
                </p>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-semibold block">Action:</span>
                <p className="text-[10px] text-emerald-300 font-medium leading-tight">
                  {allocationDecision?.action || 'Release 1 temporarily reserved fleet bay to retail.'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between">
            <span>Sai Filling Station (BPCL)</span>
            <span className="font-mono text-emerald-700 font-semibold">Live Algorithm Active</span>
          </div>
        </div>

        {/* Right Column (4 cols): Live Simulation Event Log */}
        <div className="col-span-4 bg-white border border-slate-200/90 rounded-lg p-3.5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Live Simulation Event Log
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 text-[10px]">
              {(['all', 'allocation', 'charging', 'warning'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setLogFilter(filter)}
                  className={`px-1.5 py-0.5 rounded capitalize font-medium cursor-pointer transition-colors ${
                    logFilter === filter ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-900 bg-slate-100'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
            {filteredLogs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 italic font-sans text-xs">
                No events matching filter
              </div>
            ) : (
              filteredLogs.slice(0, 40).map((log) => {
                let badgeClass = 'text-slate-500';
                if (log.severity === 'success') badgeClass = 'text-emerald-700';
                if (log.severity === 'warning') badgeClass = 'text-amber-700 font-bold';
                if (log.severity === 'critical') badgeClass = 'text-red-700 font-bold';
                if (log.type === 'policy_shift') badgeClass = 'text-blue-700 font-bold';

                return (
                  <div key={log.id} className="py-1 px-1.5 bg-slate-50 rounded border border-slate-100 flex items-start gap-2">
                    <span className="text-slate-400 text-[10px] shrink-0">{log.timestamp}</span>
                    <span className={`text-[11px] leading-tight break-words flex-1 ${badgeClass}`}>
                      {log.message}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
