'use client';

import React, { useState } from 'react';
import { SimulationConfig } from '../lib/types';
import { DEFAULT_CONFIG } from '../lib/scenarios';
import { 
  Sliders, 
  RotateCcw, 
  Check, 
  Zap, 
  Users, 
  DollarSign, 
  Clock, 
  Shuffle, 
  X,
  Play
} from 'lucide-react';

interface SettingsModalProps {
  config: SimulationConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newConfig: SimulationConfig) => void;
  onFastForwardDays: (days: number) => void;
}

export function SettingsModal({
  config,
  isOpen,
  onClose,
  onSave,
  onFastForwardDays,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<SimulationConfig>({ ...config });
  const [fastForwardDays, setFastForwardDays] = useState<number>(7);

  if (!isOpen) return null;

  const handleGenerateNewSeed = () => {
    const newSeed = Math.floor(10000000 + Math.random() * 90000000);
    setDraft({ ...draft, randomSeed: newSeed });
  };

  const handleResetToDefault = () => {
    setDraft({ ...DEFAULT_CONFIG });
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const handleRunMultiDay = () => {
    onSave(draft);
    onFastForwardDays(fastForwardDays);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                Simulation Settings & What-If Controls
              </h3>
              <p className="text-xs text-slate-400">
                Tune operational variables, economic tariffs, and stochastic seed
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

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* Seed Section */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block text-xs">
                  Random Number Generator Seed (Academic Reproducibility)
                </span>
                <span className="text-[11px] text-slate-500">
                  Fixed seed guarantees deterministic replicability of all stochastic Poisson processes.
                </span>
              </div>
              <button
                type="button"
                onClick={handleGenerateNewSeed}
                className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded flex items-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-slate-500" />
                <span>Generate New Seed</span>
              </button>
            </div>
            <input
              type="number"
              value={draft.randomSeed}
              onChange={(e) => setDraft({ ...draft, randomSeed: Number(e.target.value) })}
              className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded font-mono font-bold text-slate-900 text-sm"
            />
          </div>

          {/* Hardware & Physical Infrastructure */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-slate-700 text-[11px] border-b border-slate-200 pb-1">
              Physical Hardware Specifications (Simulation Parameters)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Number of DC Fast Chargers</label>
                <input
                  type="number"
                  min="2"
                  max="8"
                  value={draft.numChargers}
                  onChange={(e) => setDraft({ ...draft, numChargers: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
                <span className="text-[10px] text-slate-400">Default: 4 bays</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Charger Rated Power (kW)</label>
                <select
                  value={draft.chargerPowerKW}
                  onChange={(e) => setDraft({ ...draft, chargerPowerKW: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                >
                  <option value={30}>30 kW (DC Fast Compact)</option>
                  <option value={60}>60 kW (CCS-2 Standard Dual-Gun)</option>
                  <option value={120}>120 kW (High-Power Fleet Hub)</option>
                  <option value={180}>180 kW (Ultra-Fast Corridor)</option>
                </select>
                <span className="text-[10px] text-slate-400">Rated power output per bay</span>
              </div>
            </div>
          </div>

          {/* Stochastic Demand Parameters */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-slate-700 text-[11px] border-b border-slate-200 pb-1">
              Stochastic Demand & Arrival Rates (Poisson Process)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fleet Base Arrival Rate (veh/hr)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="12"
                  value={draft.fleetArrivalRatePerHour}
                  onChange={(e) => setDraft({ ...draft, fleetArrivalRatePerHour: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Retail Base Arrival Rate (veh/hr)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="15"
                  value={draft.retailArrivalRatePerHour}
                  onChange={(e) => setDraft({ ...draft, retailArrivalRatePerHour: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Morning Peak Multiplier</label>
                <input
                  type="number"
                  step="0.1"
                  value={draft.morningPeakMultiplier}
                  onChange={(e) => setDraft({ ...draft, morningPeakMultiplier: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Evening Peak Multiplier</label>
                <input
                  type="number"
                  step="0.1"
                  value={draft.eveningPeakMultiplier}
                  onChange={(e) => setDraft({ ...draft, eveningPeakMultiplier: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>
            </div>
          </div>

          {/* Economic Tariffs */}
          <div className="space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-slate-700 text-[11px] border-b border-slate-200 pb-1">
              Economics & Power Tariffs (INR)
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Retail Tariff (₹/kWh)</label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.retailTariffPerKWh}
                  onChange={(e) => setDraft({ ...draft, retailTariffPerKWh: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fleet Tariff (₹/kWh)</label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.fleetTariffPerKWh}
                  onChange={(e) => setDraft({ ...draft, fleetTariffPerKWh: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Grid Power Cost (₹/kWh)</label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.gridElectricityCostPerKWh}
                  onChange={(e) => setDraft({ ...draft, gridElectricityCostPerKWh: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                />
              </div>
            </div>
          </div>

          {/* Fast-Forward Simulation Runner */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-2">
            <span className="font-bold text-slate-900 block text-xs">
              Execute Multi-Day Fast Simulation
            </span>
            <div className="flex items-center gap-3">
              <select
                value={fastForwardDays}
                onChange={(e) => setFastForwardDays(Number(e.target.value))}
                className="px-3 py-1.5 bg-white border border-slate-300 rounded font-semibold text-xs"
              >
                <option value={1}>1 Operational Day (18 Hours)</option>
                <option value={7}>7 Operational Days (1 Week Horizon)</option>
                <option value={30}>30 Operational Days (1 Month Horizon)</option>
              </select>
              <button
                type="button"
                onClick={handleRunMultiDay}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Simulate & Generate Results</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3 py-1.5 text-slate-600 hover:text-slate-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Thesis Defaults</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
            >
              Apply Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
