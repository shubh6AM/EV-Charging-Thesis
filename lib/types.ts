// Types for EV Charging Capacity Allocation & Operations Simulation
// Academic Operations Research Model - IIM Indore MBA Thesis Case Study

export type UserType = 'fleet' | 'retail';

export type ChargerStatus = 
  | 'available' 
  | 'reserved' 
  | 'occupied_fleet' 
  | 'occupied_retail' 
  | 'fault' 
  | 'maintenance';

export type VehicleCategory = 
  | 'taxi' 
  | 'delivery_van' 
  | 'commercial_sedan' 
  | 'e3w' 
  | 'private_sedan' 
  | 'private_suv' 
  | 'private_hatchback';

export type SessionState = 
  | 'WAITING' 
  | 'ALLOCATED' 
  | 'CHARGING' 
  | 'COMPLETED' 
  | 'ABANDONED' 
  | 'CANCELLED' 
  | 'FAULT';

export type DataMode = 
  | 'SYNTHETIC DEMO' 
  | 'FIELD DATA' 
  | 'FIELD + SIMULATION' 
  | 'RESEARCH EXPERIMENT';

export type ParameterSourceStatus = 
  | 'FIELD VERIFIED' 
  | 'ENGINEER VERIFIED' 
  | 'SECONDARY SOURCE' 
  | 'ASSUMPTION' 
  | 'SYNTHETIC' 
  | 'SIMULATED';

export interface ParameterSourceMetadata {
  id: string;
  name: string;
  value: string;
  status: ParameterSourceStatus;
  description: string;
  authority: string;
}

export interface Vehicle {
  id: string;
  userType: UserType;
  category: VehicleCategory;
  fleetCompany?: string;
  batteryCapacityKWh: number;
  initialSOC: number; // 0 to 100
  currentSOC: number; // 0 to 100
  targetSOC: number;  // typically 80 or 90
  maxChargingRateKW: number;
  arrivalTime: number; // minutes from midnight
  waitingToleranceMin: number;
  requiredEnergyKWh: number;
  tariffPerKWh: number;
  priority: 'low' | 'normal' | 'high' | 'contract_guaranteed';
  contractPenaltyPerMin?: number;
  // Spatial coordinates for animation
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;
  state: 'arriving' | 'queued' | 'moving_to_bay' | 'charging' | 'departing' | 'abandoned';
  sessionState: SessionState;
  assignedChargerId?: string;
  chargingStartedTime?: number;
  chargingFinishedTime?: number;
}

export interface Charger {
  id: string;
  name: string;
  type: 'DC_FAST' | 'AC_TYPE2';
  ratedPowerKW: number;
  currentPowerKW: number;
  status: ChargerStatus;
  currentVehicleId?: string;
  reservedFor?: UserType;
  reservationExpiryTime?: number;
  sessionStartTime?: number;
  estimatedCompletionTime?: number;
  energyDeliveredTodayKWh: number;
  sessionCountTotal: number;
  sessionCountFleet: number;
  sessionCountRetail: number;
  revenueGeneratedINR: number;
  cumulativeOccupiedMinutes: number;
  // Station map coordinates
  bayNumber: number;
  x: number;
  y: number;
}

export interface QueueItem {
  queuePosition: number;
  vehicle: Vehicle;
  joinedAt: number; // minutes from midnight
  elapsedWaitMinutes: number;
  status: 'waiting' | 'called' | 'abandoned';
}

export type AllocationPolicyType = 
  | 'fleet_reserved' 
  | 'retail_priority' 
  | 'fixed_share' 
  | 'dynamic_allocation';

export interface DynamicAllocationRule {
  id: string;
  condition: string;
  action: string;
  active: boolean;
  lastTriggered?: string;
}

export interface AllocationDecision {
  timestamp: string;
  minute: number;
  decision: string;
  inputs: {
    fleetForecastNext30Min: number;
    retailQueue: number;
    fleetProtectedCapacityBays: number;
    retailWaitingToleranceMin: number;
    availableChargers: number;
  };
  decisionLogic: string;
  action: string;
}

export interface SimulationConfig {
  randomSeed: number;
  simulationDay: number;
  totalDays: number;
  dayStartMinutes: number; // 360 = 06:00
  dayEndMinutes: number;   // 1380 = 23:00
  operationalHoursPerDay: number; // 18
  numChargers: number;
  chargerPowerKW: number;
  policy: AllocationPolicyType;
  
  // Policy parameters
  fleetReservationPercent: number; // e.g. 50%
  retailReservationPercent: number; // e.g. 50%
  dynamicQueueThreshold: number;   // retail queue length to trigger release
  dynamicForecastHorizonMin: number; // time window to look ahead for fleet arrivals
  dynamicMinFleetSLA: number;      // target fleet SLA minimum (e.g. 90%)
  
  // Demand generation assumptions
  fleetArrivalRatePerHour: number;  // base arrival rate
  retailArrivalRatePerHour: number; // base arrival rate
  morningPeakMultiplier: number;
  eveningPeakMultiplier: number;
  offPeakMultiplier: number;
  
  // Vehicle & battery assumptions
  avgFleetRequiredKWh: number;
  avgRetailRequiredKWh: number;
  fleetRequiredKWhVariance: number;
  retailRequiredKWhVariance: number;
  
  // Behavioral assumptions
  fleetNoShowProbability: number;
  retailAvgWaitingToleranceMin: number;
  retailAbandonmentProbabilityPerMin: number;
  
  // Economic parameters (INR)
  retailTariffPerKWh: number;      // e.g. ₹21.50/kWh
  fleetTariffPerKWh: number;       // e.g. ₹17.20/kWh (contract discount)
  gridElectricityCostPerKWh: number; // e.g. ₹8.50/kWh
  demandChargeINRPerMonth: number;
  chargerCapitalCostLakhINR: number;
}

export interface EventLog {
  id: string;
  timestamp: string; // HH:MM:SS
  simMinute: number;
  type: 'arrival' | 'queue' | 'allocation' | 'charging_start' | 'charging_complete' | 'abandonment' | 'fault' | 'policy_shift';
  vehicleId?: string;
  chargerId?: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'critical';
  details?: string;
}

export interface OperationalAlert {
  id: string;
  timestamp: string;
  level: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  resolved: boolean;
}

export interface HourlyMetric {
  hour: number; // 6 to 23
  label: string; // "06:00"
  fleetArrivals: number;
  retailArrivals: number;
  totalArrivals: number;
  utilizationPercent: number;
  energyDeliveredKWh: number;
  avgWaitTimeMin: number;
  queueLength: number;
  fleetAllocatedChargers: number;
  retailAllocatedChargers: number;
  lostRetailCount: number;
}

export interface CompletedSession {
  sessionId: string;
  vehicleId: string;
  userType: UserType;
  category: VehicleCategory;
  fleetCompany?: string;
  chargerId: string;
  arrivalTime: number;
  startTime: number;
  endTime: number;
  waitTimeMin: number;
  chargingDurationMin: number;
  initialSOC: number;
  finalSOC: number;
  energyDeliveredKWh: number;
  tariffPerKWh: number;
  revenueINR: number;
  electricityCostINR: number;
  grossMarginINR: number;
  isFieldData: boolean;
  sessionState: SessionState;
}

export interface SimulationMetrics {
  totalChargers: number;
  operationalChargers: number;
  occupiedChargers: number;
  availableChargers: number;
  faultedChargers: number;
  activeSessionsCount: number;
  completedSessionsCount: number;
  totalSessionsHandled: number;
  
  // Utilization
  currentBayUtilizationPercent: number;
  overallUtilizationPercent: number;
  activePowerDrawKW: number;
  totalRatedPowerKW: number;
  powerUtilizationPercent: number;
  
  // Energy
  energyDeliveredTodayKWh: number;
  totalEnergyDeliveredKWh: number;
  
  // Queue specifics
  currentQueueLength: number;
  fleetWaitingCount: number;
  retailWaitingCount: number;
  avgWaitTimeMinutes: number;
  maxWaitTimeMinutes: number;
  percentile95WaitTimeMinutes: number;
  abandonedDemandCount: number;
  lostRetailCustomers: number;
  
  // Sessions
  totalSessions: number;
  fleetSessions: number;
  retailSessions: number;
  
  // Service Levels
  fleetServiceLevelPercent: number;
  retailServiceLevelPercent: number;
  fleetSLAViolations: number;
  
  // Financial Proxies (INR)
  totalRevenueINR: number;
  totalEnergyCostINR: number;
  grossContributionINR: number;
  
  // Policy Capacity
  fleetProtectedBays: number;
  retailAvailableBays: number;
  dynamicReleaseCount: number;
  dynamicReclaimCount: number;
  isPreloadedState: boolean;
}

export interface PolicyComparisonResult {
  policy: AllocationPolicyType;
  policyName: string;
  utilization: number;
  avgWaitTimeMin: number;
  percentile95WaitTimeMin: number;
  fleetSLA: number;
  retailSLA: number;
  lostRetailDemand: number;
  energyThroughputKWh: number;
  revenueProxyINR: number;
  contributionProxyINR: number;
}

export interface ScenarioPreset {
  id: string;
  name: string;
  code: string;
  description: string;
  badge: string;
  iconName: string;
  overrideConfig: Partial<SimulationConfig>;
}

export interface FieldObservationRecord {
  id: string;
  date: string;
  time: string;
  vehicleId: string;
  vehicleType: VehicleCategory;
  userType: UserType;
  fleetCompany?: string;
  arrivalTime: string;
  chargingStart: string;
  chargingEnd: string;
  energyDeliveredKWh: number;
  initialSOC: number;
  finalSOC: number;
  chargerId: string;
  waitingTimeMin: number;
  tariffPerKWh: number;
  revenueINR: number;
  source: 'Field Observation' | 'Imported CSV' | 'Synthetic Calibrated';
  notes?: string;
}

export interface ExperimentPolicySummary {
  policy: AllocationPolicyType;
  policyName: string;
  replications: number;
  utilizationMean: number;
  utilizationStd: number;
  energyDeliveredMean: number;
  avgWaitTimeMean: number;
  percentile95WaitTimeMean: number;
  fleetSLAMean: number;
  retailSLAMean: number;
  abandonmentRateMean: number;
  completedSessionsMean: number;
  fleetSLAViolationsMean: number;
  revenueProxyMean: number;
  contributionProxyMean: number;
}
