'use client';

import React from 'react';
import { 
  Charger, 
  Vehicle, 
  QueueItem, 
  SimulationConfig, 
  OperationalAlert 
} from '../lib/types';
import { StationMap } from './station-map';
import { 
  Activity, 
  Zap, 
  Users, 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  Battery, 
  Flame,
  Radio
} from 'lucide-react';

interface LiveSimulationViewProps {
  chargers: Charger[];
  vehicles: Vehicle[];
  queue: QueueItem[];
  alerts: OperationalAlert[];
  config: SimulationConfig;
  currentSimMinute: number;
  onSelectCharger: (charger: Charger) => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onToggleChargerFault: (chargerId: string) => void;
  onInjectBurstRetail: () => void;
  onInjectPriorityFleet: () => void;
  formatTime: (min?: number) => string;
}

export function LiveSimulationView({
  chargers,
  vehicles,
  queue,
  alerts,
  config,
  currentSimMinute,
  onSelectCharger,
  onSelectVehicle,
  onToggleChargerFault,
  onInjectBurstRetail,
  onInjectPriorityFleet,
  formatTime,
}: LiveSimulationViewProps) {
  const activeAlerts = alerts.filter((a) => !a.resolved);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-4 gap-4 font-sans select-none">
      {/* Top Control Room Bar */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-3.5 shadow-xs flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Live Charging Control Room Telemetry
            </h1>
            <p className="text-[11px] text-slate-500">
              Real-time hardware telemetry and discrete-event tracking at Sai Filling Station (BPCL)
            </p>
          </div>
        </div>

        {/* Operational Stress Injection Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleChargerFault('DC-02')}
            className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Trip / Restore DC-02</span>
          </button>

          <button
            onClick={onInjectPriorityFleet}
            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Inject Fleet Arrival</span>
          </button>

          <button
            onClick={onInjectBurstRetail}
            className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Inject Retail Surge (+3)</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Station Map (Large) + Telemetry Panels */}
      <div className="grid grid-cols-12 gap-4 flex-1 min-h-[500px]">
        {/* Left Column (8 cols): Station Map Detail View */}
        <div className="col-span-8 flex flex-col bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 uppercase tracking-wide">
              Station Ground Reference & Operational Bay Movement
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              Viewport Time: {formatTime(currentSimMinute)}
            </span>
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
              isDetailedView={true}
            />
          </div>
        </div>

        {/* Right Column (4 cols): Detailed Telemetry & Active Alerts */}
        <div className="col-span-4 flex flex-col gap-3 overflow-hidden">
          {/* Active Operational Alerts */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs">
            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                Operational Alerts ({activeAlerts.length})
              </span>
              <span className="text-[10px] text-slate-400">Automated SLA Watchdog</span>
            </div>

            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-0.5">
              {activeAlerts.length === 0 ? (
                <div className="py-2 text-center text-xs text-emerald-700 bg-emerald-50/50 rounded flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>All operational parameters within safety thresholds</span>
                </div>
              ) : (
                activeAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-2 rounded text-xs border ${
                      alert.level === 'critical'
                        ? 'bg-red-50 border-red-200 text-red-900'
                        : alert.level === 'high'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-[11px] mb-0.5">
                      <span>{alert.title}</span>
                      <span className="font-mono text-[10px]">{alert.timestamp}</span>
                    </div>
                    <p className="text-[11px] leading-tight opacity-90">{alert.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Real-time Charger Hardware Telemetry Matrix */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-3 shadow-xs flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Live Bay Telemetry
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Total Load: {chargers.reduce((s, c) => s + c.currentPowerKW, 0)} kW
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
              {chargers.map((charger) => {
                const activeVeh = vehicles.find((v) => v.id === charger.currentVehicleId);
                const isAvail = charger.status === 'available';
                const isFault = charger.status === 'fault';

                return (
                  <div
                    key={charger.id}
                    onClick={() => onSelectCharger(charger)}
                    className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-lg hover:border-slate-300 transition-colors cursor-pointer text-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold font-mono text-slate-900">{charger.id}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-[11px] text-slate-600 font-medium">Bay #{charger.bayNumber}</span>
                      </div>
                      <span
                        className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                          isAvail
                            ? 'bg-emerald-100 text-emerald-800'
                            : isFault
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {charger.status.replace('_', ' ')}
                      </span>
                    </div>

                    {activeVeh ? (
                      <div className="space-y-1 text-[11px] text-slate-600">
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-800 font-mono">{activeVeh.id} ({activeVeh.userType})</span>
                          <span className="font-mono text-emerald-700 font-bold">{Math.round(activeVeh.currentSOC)}% SOC</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full"
                            style={{ width: `${activeVeh.currentSOC}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                          <span>Output: {charger.currentPowerKW} kW</span>
                          <span>Delivered: {charger.energyDeliveredTodayKWh} kWh</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-400 italic text-[11px]">
                        {isFault ? 'Hardware offline' : 'Bay vacant and ready'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
