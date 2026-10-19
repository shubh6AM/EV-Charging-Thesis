'use client';

import React, { useState } from 'react';
import { PRESET_SCENARIOS } from '../lib/scenarios';
import { ScenarioPreset, SimulationConfig } from '../lib/types';
import { 
  FlaskConical, 
  AlertTriangle, 
  CheckCircle, 
  Play, 
  Activity, 
  Sliders, 
  Zap, 
  Users, 
  Truck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface ScenarioLabViewProps {
  currentConfig: SimulationConfig;
  onApplyScenario: (scenario: ScenarioPreset) => void;
  onToggleChargerFault: (chargerId: string) => void;
  onCustomScenario: (customConfig: Partial<SimulationConfig>) => void;
}

export function ScenarioLabView({
  currentConfig,
  onApplyScenario,
  onToggleChargerFault,
  onCustomScenario,
}: ScenarioLabViewProps) {
  const [activeScenarioId, setActiveScenarioId] = useState<string>('normal_demand');
  const [customFleetRate, setCustomFleetRate] = useState(currentConfig.fleetArrivalRatePerHour);
  const [customRetailRate, setCustomRetailRate] = useState(currentConfig.retailArrivalRatePerHour);
  const [customPeakMult, setCustomPeakMult] = useState(currentConfig.eveningPeakMultiplier);
  const [customNoShowProb, setCustomNoShowProb] = useState(currentConfig.fleetNoShowProbability);

  const handleSelectScenario = (scenario: ScenarioPreset) => {
    setActiveScenarioId(scenario.id);
    onApplyScenario(scenario);
  };

  const handleApplyCustom = () => {
    onCustomScenario({
      fleetArrivalRatePerHour: customFleetRate,
      retailArrivalRatePerHour: customRetailRate,
      eveningPeakMultiplier: customPeakMult,
      fleetNoShowProbability: customNoShowProb,
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FlaskConical className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
              Operational Stress Laboratory
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Simulation Scenarios & Stress Testing
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Test policy robustness across 10 pre-calibrated operational regimes, unexpected demand surges, commercial fleet no-shows, and equipment failures.
          </p>
        </div>

        {/* Charger Failure Immediate Action Button */}
        <div className="text-right">
          <button
            onClick={() => onToggleChargerFault('DC-02')}
            className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-2 transition-colors"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Simulate Charger DC-02 Failure</span>
          </button>
          <span className="text-[10px] text-slate-400 block mt-1">
            Trips hardware into fault state instantly
          </span>
        </div>
      </div>

      {/* 10 Pre-built Scenarios Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Pre-Calibrated Research Scenarios
        </h2>

        <div className="grid grid-cols-2 gap-3.5">
          {PRESET_SCENARIOS.map((sc) => {
            const isActive = activeScenarioId === sc.id;

            return (
              <div
                key={sc.id}
                onClick={() => handleSelectScenario(sc)}
                className={`p-4 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-emerald-50/50 border-emerald-600 shadow-sm ring-1 ring-emerald-600'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-500">{sc.code}</span>
                      <span className="text-xs font-bold text-slate-900">{sc.name}</span>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {sc.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    {sc.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">
                    {isActive ? '● Scenario Loaded & Active' : 'Click to load scenario'}
                  </span>
                  <span className={`font-semibold text-xs flex items-center gap-1 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                    <span>Load Scenario</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Scenario Builder Card */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Custom Scenario Generator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Specify tailored arrival rates and behavioral variance to test unique station conditions.
            </p>
          </div>
          <button
            onClick={handleApplyCustom}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded cursor-pointer transition-colors shadow-xs"
          >
            Apply Custom Scenario
          </button>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Fleet Arrival Rate (veh/hr)
            </label>
            <input
              type="number"
              step="0.2"
              min="0.5"
              max="10"
              value={customFleetRate}
              onChange={(e) => setCustomFleetRate(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded focus:bg-white text-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Retail Arrival Rate (veh/hr)
            </label>
            <input
              type="number"
              step="0.2"
              min="0.5"
              max="15"
              value={customRetailRate}
              onChange={(e) => setCustomRetailRate(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded focus:bg-white text-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Evening Peak Multiplier
            </label>
            <input
              type="number"
              step="0.1"
              min="1.0"
              max="4.0"
              value={customPeakMult}
              onChange={(e) => setCustomPeakMult(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded focus:bg-white text-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Fleet No-Show Probability
            </label>
            <input
              type="number"
              step="0.05"
              min="0.0"
              max="0.5"
              value={customNoShowProb}
              onChange={(e) => setCustomNoShowProb(Number(e.target.value))}
              className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded focus:bg-white text-slate-900"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
