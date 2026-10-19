'use client';

import React from 'react';
import { Charger, Vehicle } from '../../lib/types';
import { Zap, AlertTriangle, CheckCircle, Clock, BatteryCharging, DollarSign, X } from 'lucide-react';

interface ChargerDetailModalProps {
  charger: Charger | null;
  activeVehicle?: Vehicle;
  onClose: () => void;
  onToggleFault: (chargerId: string) => void;
  formatTime: (min?: number) => string;
}

export function ChargerDetailModal({
  charger,
  activeVehicle,
  onClose,
  onToggleFault,
  formatTime,
}: ChargerDetailModalProps) {
  if (!charger) return null;

  const isFault = charger.status === 'fault';
  const isOccupied = charger.status.includes('occupied');
  const isFleet = charger.status === 'occupied_fleet';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded flex items-center justify-center ${
              isFault ? 'bg-red-600' : isOccupied ? (isFleet ? 'bg-blue-600' : 'bg-amber-600') : 'bg-emerald-600'
            }`}>
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{charger.name} ({charger.id})</span>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                  isFault ? 'bg-red-950 text-red-300' : isOccupied ? 'bg-slate-800 text-white' : 'bg-emerald-950 text-emerald-300'
                }`}>
                  {charger.status.replace('_', ' ')}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                CCS-2 DC Fast Charger · Sai Filling Station Bay #{charger.bayNumber}
              </p>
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
          {/* Operational Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Rated Power
              </span>
              <span className="text-lg font-bold text-slate-900 font-mono">
                {charger.ratedPowerKW} kW
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Active Draw
              </span>
              <span className="text-lg font-bold text-emerald-600 font-mono">
                {charger.currentPowerKW} kW
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Energy Delivered Today
              </span>
              <span className="text-lg font-bold text-slate-900 font-mono">
                {charger.energyDeliveredTodayKWh} kWh
              </span>
            </div>
          </div>

          {/* Active Vehicle Session Card (if occupied) */}
          {activeVehicle && (
            <div className="bg-blue-50/50 border border-blue-200/80 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-blue-700" />
                  <span className="text-xs font-bold text-blue-900 uppercase tracking-wide">
                    Active Charging Session
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded">
                  {activeVehicle.id} ({activeVehicle.userType.toUpperCase()})
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle Type / Fleet:</span>
                  <span className="font-semibold text-slate-900">
                    {activeVehicle.category.replace('_', ' ')} {activeVehicle.fleetCompany ? `· ${activeVehicle.fleetCompany}` : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Battery Level (SOC):</span>
                  <span className="font-bold font-mono text-emerald-700">
                    {Math.round(activeVehicle.currentSOC)}% → Target: {activeVehicle.targetSOC}%
                  </span>
                </div>
                {/* SOC Progress Bar */}
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, activeVehicle.currentSOC)}%` }}
                  />
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">Session Started:</span>
                  <span className="font-mono text-slate-900">
                    {formatTime(charger.sessionStartTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Est. Completion:</span>
                  <span className="font-mono text-slate-900">
                    {formatTime(charger.estimatedCompletionTime)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Lifetime Session Analytics */}
          <div className="border-t border-slate-200 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              Charger Operational History
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-[10px] text-slate-500 block">Total Sessions:</span>
                <span className="text-sm font-bold text-slate-800 font-mono">
                  {charger.sessionCountTotal}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-[10px] text-slate-500 block">Fleet / Retail Split:</span>
                <span className="text-sm font-bold text-slate-800 font-mono">
                  {charger.sessionCountFleet} / {charger.sessionCountRetail}
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200/60">
                <span className="text-[10px] text-slate-500 block">Total Revenue Proxy:</span>
                <span className="text-sm font-bold text-emerald-700 font-mono">
                  ₹{Math.round(charger.revenueGeneratedINR)}
                </span>
              </div>
            </div>
          </div>

          {/* Fault Simulation Action */}
          <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Hardware Resilience Stress Testing
              </span>
              <span className="text-[11px] text-slate-500">
                Inject or clear simulated thermal/electrical breaker fault
              </span>
            </div>
            <button
              onClick={() => onToggleFault(charger.id)}
              className={`px-3 py-2 text-xs font-semibold rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
                isFault
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isFault ? 'Restore Operational Status' : 'Simulate Charger Failure'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded cursor-pointer"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
}
