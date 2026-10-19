'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sliders } from 'lucide-react';
import { ScreenGuard } from '../components/screen-guard';
import { AuthModal } from '../components/auth-modal';
import { Header } from '../components/header';
import { Sidebar, NavTab } from '../components/sidebar';
import { DashboardView } from '../components/dashboard-view';
import { LiveSimulationView } from '../components/live-simulation-view';
import { CapacityAllocationView } from '../components/capacity-allocation-view';
import { DemandAnalysisView } from '../components/demand-analysis-view';
import { ScenarioLabView } from '../components/scenario-lab-view';
import { PerformanceView } from '../components/performance-view';
import { ResearchNotesView } from '../components/research-notes-view';
import { FieldDataView } from '../components/field-data-view';
import { ChargerDetailModal } from '../components/modals/charger-detail-modal';
import { VehicleDetailModal } from '../components/modals/vehicle-detail-modal';
import { ResultsSummaryModal } from '../components/modals/results-summary-modal';
import { ExportModal } from '../components/modals/export-modal';
import { ProfileModal } from '../components/modals/profile-modal';
import { SettingsModal } from '../components/settings-modal';
import { AboutModal } from '../components/about-modal';

import { SimulationState } from '../lib/simulation-engine';
import { DEFAULT_CONFIG } from '../lib/scenarios';
import { PARAMETER_SOURCES } from '../lib/academic-data';
import { 
  SimulationConfig, 
  Charger, 
  Vehicle, 
  QueueItem, 
  SimulationMetrics, 
  EventLog, 
  HourlyMetric, 
  ScenarioPreset,
  OperationalAlert,
  CompletedSession,
  DataMode,
  AllocationDecision,
  ParameterSourceMetadata,
  ParameterSourceStatus
} from '../lib/types';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Simulation engine instance initialized once
  const [initialEngine] = useState(() => new SimulationState(DEFAULT_CONFIG));
  const simRef = useRef<SimulationState>(initialEngine);

  // Active React State synchronized with engine
  const [currentConfig, setCurrentConfig] = useState<SimulationConfig>({ ...DEFAULT_CONFIG });
  const [simMinute, setSimMinute] = useState<number>(initialEngine.currentSimMinute);
  const [day, setDay] = useState<number>(initialEngine.day);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  const [chargers, setChargers] = useState<Charger[]>(() => [...initialEngine.chargers]);
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => [...initialEngine.activeVehicles]);
  const [queue, setQueue] = useState<QueueItem[]>(() => [...initialEngine.queue]);
  const [eventLogs, setEventLogs] = useState<EventLog[]>(() => [...initialEngine.eventLogs]);
  const [alerts, setAlerts] = useState<OperationalAlert[]>(() => [...initialEngine.alerts]);
  const [completedSessions, setCompletedSessions] = useState<CompletedSession[]>(() => [...initialEngine.completedSessions]);
  const [hourlyMetricsList, setHourlyMetricsList] = useState<HourlyMetric[]>(() => Array.from(initialEngine.hourlyMetrics.values()));
  const [metrics, setMetrics] = useState<SimulationMetrics>(() => initialEngine.getMetrics());

  const [lastDynamicReason, setLastDynamicReason] = useState<string>(initialEngine.lastDynamicReason);
  const [dynamicDecisionHistory, setDynamicDecisionHistory] = useState<{ minute: number; text: string; delta: string }[]>(() => [...initialEngine.dynamicDecisionHistory]);

  // Empirical Data Transparency State (Requirements 4, 5, 7)
  const [dataMode, setDataMode] = useState<DataMode>('SYNTHETIC DEMO');
  const [parameterSources, setParameterSources] = useState<ParameterSourceMetadata[]>(() => [...PARAMETER_SOURCES]);
  const [latestAllocationDecision, setLatestAllocationDecision] = useState<AllocationDecision>(() => initialEngine.latestAllocationDecision);

  // Modals state
  const [selectedCharger, setSelectedCharger] = useState<Charger | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showResultsModal, setShowResultsModal] = useState<boolean>(false);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);

  // Sync state from engine to React components
  const syncStateFromEngine = useCallback((sim: SimulationState) => {
    setSimMinute(sim.currentSimMinute);
    setDay(sim.day);
    setIsRunning(sim.isRunning);
    setSpeedMultiplier(sim.speedMultiplier);
    setChargers([...sim.chargers]);
    setVehicles([...sim.activeVehicles]);
    setQueue([...sim.queue]);
    setEventLogs([...sim.eventLogs]);
    setAlerts([...sim.alerts]);
    setCompletedSessions([...sim.completedSessions]);
    setMetrics(sim.getMetrics());
    setHourlyMetricsList(Array.from(sim.hourlyMetrics.values()));
    setLastDynamicReason(sim.lastDynamicReason);
    setDynamicDecisionHistory([...sim.dynamicDecisionHistory]);
    setLatestAllocationDecision({ ...sim.latestAllocationDecision });
  }, []);

  // Update empirical parameter status handler (Requirement 5)
  const handleUpdateParameterSource = useCallback((id: string, newStatus: ParameterSourceStatus) => {
    setParameterSources((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );
  }, []);

  // Initialize simulation engine
  const initEngine = useCallback((config: SimulationConfig) => {
    const sim = new SimulationState(config);
    simRef.current = sim;
    setCurrentConfig({ ...config });
    syncStateFromEngine(sim);
  }, [syncStateFromEngine]);

  // Simulation step timer loop
  useEffect(() => {
    if (!isRunning) return;

    // Base interval: 1000ms / speedMultiplier
    const intervalMs = Math.max(50, Math.floor(800 / speedMultiplier));

    const timer = setInterval(() => {
      if (simRef.current) {
        simRef.current.stepMinute();
        syncStateFromEngine(simRef.current);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, speedMultiplier, syncStateFromEngine]);

  // Clock Playback Handlers
  const handleTogglePlay = () => {
    if (!simRef.current) return;
    const newState = !isRunning;
    simRef.current.isRunning = newState;
    setIsRunning(newState);
  };

  const handleSetSpeed = (speed: number) => {
    if (!simRef.current) return;
    simRef.current.speedMultiplier = speed;
    setSpeedMultiplier(speed);
  };

  const handleReset = () => {
    initEngine(currentConfig);
  };

  // Sign out handler
  const handleSignOut = () => {
    setIsRunning(false);
    setIsAuthenticated(false);
  };

  // Charger fault toggle handler
  const handleToggleChargerFault = (chargerId: string) => {
    if (!simRef.current) return;
    simRef.current.toggleChargerFault(chargerId);
    syncStateFromEngine(simRef.current);
  };

  // Stress injection handlers
  const handleInjectBurstRetail = () => {
    if (!simRef.current) return;
    for (let i = 0; i < 3; i++) {
      const v = simRef.current.createVehicle('retail', simRef.current.currentSimMinute);
      simRef.current.activeVehicles.push(v);
      v.state = 'queued';
      simRef.current.queue.push({
        queuePosition: simRef.current.queue.length + 1,
        vehicle: v,
        joinedAt: simRef.current.currentSimMinute,
        elapsedWaitMinutes: 0,
        status: 'waiting',
      });
    }
    simRef.current.addEventLog({
      type: 'queue',
      message: 'BURST INJECTION: +3 Walk-in Retail EVs joined queue simultaneously',
      severity: 'warning',
    });
    syncStateFromEngine(simRef.current);
  };

  const handleInjectPriorityFleet = () => {
    if (!simRef.current) return;
    const v = simRef.current.createVehicle('fleet', simRef.current.currentSimMinute);
    v.priority = 'contract_guaranteed';
    simRef.current.activeVehicles.push(v);
    simRef.current.queue.unshift({
      queuePosition: 1,
      vehicle: v,
      joinedAt: simRef.current.currentSimMinute,
      elapsedWaitMinutes: 0,
      status: 'waiting',
    });
    simRef.current.addEventLog({
      type: 'queue',
      vehicleId: v.id,
      message: `PRIORITY INJECTION: ${v.id} (${v.fleetCompany}) arrived with SLA priority contract`,
      severity: 'info',
    });
    syncStateFromEngine(simRef.current);
  };

  // Scenario selection handler
  const handleApplyScenario = (scenario: ScenarioPreset) => {
    const updated = {
      ...currentConfig,
      ...scenario.overrideConfig,
    };
    initEngine(updated);
    if (scenario.id === 'charger_failure') {
      setTimeout(() => {
        if (simRef.current) {
          simRef.current.toggleChargerFault('DC-02');
          syncStateFromEngine(simRef.current);
        }
      }, 100);
    }
  };

  const handleCustomScenario = (customOverrides: Partial<SimulationConfig>) => {
    const updated = {
      ...currentConfig,
      ...customOverrides,
    };
    initEngine(updated);
  };

  // Fast forward multi-day runner
  const handleFastForwardDays = (numDays: number) => {
    if (!simRef.current) return;
    simRef.current.fastForwardDays(numDays);
    syncStateFromEngine(simRef.current);
    setShowResultsModal(true);
  };

  // Format minutes helper
  const formatTime = (min?: number) => {
    if (simRef.current) {
      return simRef.current.formatTime(min);
    }
    const val = min !== undefined ? min : simMinute;
    const h = Math.floor(val / 60);
    const m = val % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH < 10 ? `0${displayH}` : displayH}:${m < 10 ? `0${m}` : m} ${period}`;
  };

  return (
    <ScreenGuard>
      <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 font-sans">
        {/* Authentication Wall */}
        {!isAuthenticated && (
          <AuthModal onSuccess={() => setIsAuthenticated(true)} />
        )}

        {/* Global Application Header */}
        <Header
          currentSimMinute={simMinute}
          day={day}
          isRunning={isRunning}
          speedMultiplier={speedMultiplier}
          onTogglePlay={handleTogglePlay}
          onSetSpeed={handleSetSpeed}
          onReset={handleReset}
          onSignOut={handleSignOut}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenAbout={() => setShowAboutModal(true)}
          formatTime={formatTime}
          activeTab={activeTab}
          onNavigateHome={() => setActiveTab('dashboard')}
        />

        {/* Body Workspace: Sidebar + Dynamic Main View */}
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            queueCount={queue.length}
            alertCount={alerts.filter((a) => !a.resolved).length}
          />

          <main className="flex-1 flex overflow-hidden">
            {activeTab === 'dashboard' && (
              <DashboardView
                chargers={chargers}
                vehicles={vehicles}
                queue={queue}
                config={currentConfig}
                metrics={metrics}
                eventLogs={eventLogs}
                hourlyMetrics={hourlyMetricsList}
                currentSimMinute={simMinute}
                onSelectCharger={(c) => setSelectedCharger(c)}
                onSelectVehicle={(v) => setSelectedVehicle(v)}
                onToggleChargerFault={handleToggleChargerFault}
                onNavigateToPolicy={() => setActiveTab('capacity_allocation')}
                formatTime={formatTime}
              />
            )}

            {activeTab === 'map' && (
              <div className="flex-1 p-4 bg-slate-100 flex flex-col overflow-hidden">
                <div className="flex-1 bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden flex flex-col">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Station Spatial Map View · Sai Filling Station (BPCL, Gola Gokaran Nath)
                      </h2>
                      <span className="text-[11px] text-slate-500">
                        Orthophoto satellite ground reference with live vehicle tracking & operational infrastructure
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 relative">
                    <LiveSimulationView
                      chargers={chargers}
                      vehicles={vehicles}
                      queue={queue}
                      alerts={alerts}
                      config={currentConfig}
                      currentSimMinute={simMinute}
                      onSelectCharger={(c) => setSelectedCharger(c)}
                      onSelectVehicle={(v) => setSelectedVehicle(v)}
                      onToggleChargerFault={handleToggleChargerFault}
                      onInjectBurstRetail={handleInjectBurstRetail}
                      onInjectPriorityFleet={handleInjectPriorityFleet}
                      formatTime={formatTime}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'live_sim' && (
              <LiveSimulationView
                chargers={chargers}
                vehicles={vehicles}
                queue={queue}
                alerts={alerts}
                config={currentConfig}
                currentSimMinute={simMinute}
                onSelectCharger={(c) => setSelectedCharger(c)}
                onSelectVehicle={(v) => setSelectedVehicle(v)}
                onToggleChargerFault={handleToggleChargerFault}
                onInjectBurstRetail={handleInjectBurstRetail}
                onInjectPriorityFleet={handleInjectPriorityFleet}
                formatTime={formatTime}
              />
            )}

            {activeTab === 'capacity_allocation' && (
              <CapacityAllocationView
                config={currentConfig}
                metrics={metrics}
                chargers={chargers}
                lastDynamicReason={lastDynamicReason}
                dynamicDecisionHistory={dynamicDecisionHistory}
                onUpdateConfig={(updates) => {
                  const updated = { ...currentConfig, ...updates };
                  if (simRef.current) {
                    simRef.current.config = updated;
                    syncStateFromEngine(simRef.current);
                  }
                  setCurrentConfig(updated);
                }}
                formatTime={formatTime}
              />
            )}

            {activeTab === 'demand_analysis' && (
              <DemandAnalysisView
                hourlyMetrics={hourlyMetricsList}
                config={currentConfig}
              />
            )}

            {activeTab === 'scenario_lab' && (
              <ScenarioLabView
                currentConfig={currentConfig}
                onApplyScenario={handleApplyScenario}
                onToggleChargerFault={handleToggleChargerFault}
                onCustomScenario={handleCustomScenario}
              />
            )}

            {activeTab === 'performance' && (
              <PerformanceView
                metrics={metrics}
                config={currentConfig}
                onOpenExport={() => setShowExportModal(true)}
              />
            )}

            {activeTab === 'research_notes' && (
              <ResearchNotesView />
            )}

            {activeTab === 'field_data' && (
              <FieldDataView />
            )}

            {activeTab === 'settings' && (
              <div className="flex-1 p-6 bg-slate-100 flex flex-col justify-center items-center">
                <div className="max-w-md bg-white border border-slate-200/90 rounded-lg p-6 shadow-sm text-center space-y-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
                    <Sliders className="w-6 h-6" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    Simulation What-If Controls
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Adjust number of chargers, rated kW power, arrival rates, economic power tariffs, and seeded PRNG reproducibility parameters.
                  </p>
                  <button
                    onClick={() => setShowSettingsModal(true)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
                  >
                    Open Parameters Control Panel
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="flex-1 p-6 bg-slate-100 flex flex-col justify-center items-center">
                <div className="max-w-md bg-white border border-slate-200/90 rounded-lg p-6 shadow-sm text-center space-y-4">
                  <h2 className="text-base font-bold text-slate-900">
                    About EV Operations Lab
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Developed as part of an MBA thesis at IIM Indore on Capacity Allocation at Public EV Charging Stations.
                  </p>
                  <button
                    onClick={() => setShowAboutModal(true)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
                  >
                    View Academic Research Profile & Disclaimers
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Modals Suite */}
        <ChargerDetailModal
          charger={selectedCharger}
          activeVehicle={vehicles.find((v) => v.id === selectedCharger?.currentVehicleId)}
          onClose={() => setSelectedCharger(null)}
          onToggleFault={(id) => {
            handleToggleChargerFault(id);
            if (selectedCharger) {
              const updated = chargers.find((c) => c.id === id);
              if (updated) setSelectedCharger(updated);
            }
          }}
          formatTime={formatTime}
        />

        <VehicleDetailModal
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
          formatTime={formatTime}
        />

        <ResultsSummaryModal
          metrics={metrics}
          config={currentConfig}
          isOpen={showResultsModal}
          onClose={() => setShowResultsModal(false)}
          onExport={() => {
            setShowResultsModal(false);
            setShowExportModal(true);
          }}
        />

        <ExportModal
          config={currentConfig}
          metrics={metrics}
          sessions={completedSessions}
          logs={eventLogs}
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
        />

        <ProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenAbout={() => setShowAboutModal(true)}
        />

        <SettingsModal
          config={currentConfig}
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          onSave={(newCfg) => {
            initEngine(newCfg);
          }}
          onFastForwardDays={handleFastForwardDays}
        />

        <AboutModal
          isOpen={showAboutModal}
          onClose={() => setShowAboutModal(false)}
        />
      </div>
    </ScreenGuard>
  );
}
