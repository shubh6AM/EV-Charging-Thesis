'use client';

import React from 'react';
import { Vehicle } from '../../lib/types';
import { Car, Battery, Clock, DollarSign, ShieldAlert, X, Zap } from 'lucide-react';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  formatTime: (min?: number) => string;
}

export function VehicleDetailModal({
  vehicle,
  onClose,
  formatTime,
}: VehicleDetailModalProps) {
  if (!vehicle) return null;

  const isFleet = vehicle.userType === 'fleet';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded flex items-center justify-center ${isFleet ? 'bg-blue-600' : 'bg-emerald-600'}`}>
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{vehicle.id}</span>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-semibold ${
                  isFleet ? 'bg-blue-950 text-blue-300' : 'bg-emerald-950 text-emerald-300'
                }`}>
                  {vehicle.userType}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {vehicle.category.replace('_', ' ').toUpperCase()} {vehicle.fleetCompany ? `· ${vehicle.fleetCompany}` : ''}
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
        <div className="p-6 space-y-4 text-xs">
          {/* Battery State */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                <Battery className="w-4 h-4 text-emerald-600" />
                State of Charge (SOC)
              </span>
              <span className="font-mono font-bold text-slate-900">
                {Math.round(vehicle.currentSOC)}% / Target {vehicle.targetSOC}%
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full"
                style={{ width: `${vehicle.currentSOC}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 pt-1">
              <span>Initial SOC: {vehicle.initialSOC}%</span>
              <span>Pack Capacity: {vehicle.batteryCapacityKWh} kWh</span>
            </div>
          </div>

          {/* Operational Metrics */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Required Energy</span>
              <span className="font-mono text-sm font-bold text-slate-900">{vehicle.requiredEnergyKWh} kWh</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Tariff Rate</span>
              <span className="font-mono text-sm font-bold text-slate-900">₹{vehicle.tariffPerKWh.toFixed(2)}/kWh</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Arrival Timestamp</span>
              <span className="font-mono text-sm font-medium text-slate-900">{formatTime(vehicle.arrivalTime)}</span>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">Max Wait Tolerance</span>
              <span className="font-mono text-sm font-bold text-amber-700">{vehicle.waitingToleranceMin} min</span>
            </div>
          </div>

          {/* SLA & Contract Note */}
          <div className="bg-slate-50 border border-slate-200/80 rounded p-3 text-slate-600">
            <span className="font-semibold text-slate-800 block mb-1">
              Operational Priority: {vehicle.priority.toUpperCase()}
            </span>
            <p className="text-[11px] leading-relaxed">
              {isFleet
                ? 'Commercial B2B contracted user subject to corporate delivery SLA schedules. Delays beyond threshold trigger contractual penalty proxies.'
                : 'Walk-in retail EV customer without prior booking. High risk of reneging (lost demand) if queue wait exceeds tolerance.'}
            </p>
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
