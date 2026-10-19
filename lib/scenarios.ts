import { ScenarioPreset, SimulationConfig } from './types';

export const DEFAULT_CONFIG: SimulationConfig = {
  randomSeed: 20261020,
  simulationDay: 1,
  totalDays: 1,
  dayStartMinutes: 360,  // 06:00 AM
  dayEndMinutes: 1380,   // 23:00 PM (18 operational hours)
  operationalHoursPerDay: 18,
  numChargers: 4,        // 4 DC Fast chargers default
  chargerPowerKW: 60,    // 60 kW dual-gun / single active standard
  policy: 'dynamic_allocation',

  // Policy thresholds
  fleetReservationPercent: 50,
  retailReservationPercent: 50,
  dynamicQueueThreshold: 2,          // Release when retail queue >= 2
  dynamicForecastHorizonMin: 30,     // 30 min arrival lookahead
  dynamicMinFleetSLA: 90,            // 90% SLA minimum

  // Baseline Arrival rates (vehicles per hour)
  fleetArrivalRatePerHour: 2.2,
  retailArrivalRatePerHour: 3.4,
  morningPeakMultiplier: 1.45,       // 07:00 - 09:30
  eveningPeakMultiplier: 1.75,       // 16:30 - 20:30
  offPeakMultiplier: 0.60,

  // Energy & Battery assumptions
  avgFleetRequiredKWh: 24.5,
  avgRetailRequiredKWh: 18.0,
  fleetRequiredKWhVariance: 6.0,
  retailRequiredKWhVariance: 7.5,

  // Stochastic behavioral parameters
  fleetNoShowProbability: 0.05,
  retailAvgWaitingToleranceMin: 18,
  retailAbandonmentProbabilityPerMin: 0.08,

  // Tariffs & Economics (INR)
  retailTariffPerKWh: 21.50,
  fleetTariffPerKWh: 17.20,
  gridElectricityCostPerKWh: 8.50,
  demandChargeINRPerMonth: 45000,
  chargerCapitalCostLakhINR: 18.5,
};

export const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: 'normal_demand',
    name: 'Normal Demand (Baseline)',
    code: 'SCENARIO-02',
    description: 'Calibrated operational baseline with typical fleet scheduled windows and standard walk-in stochastic arrival intensity.',
    badge: 'Baseline',
    iconName: 'Activity',
    overrideConfig: {
      fleetArrivalRatePerHour: 2.2,
      retailArrivalRatePerHour: 3.4,
      fleetNoShowProbability: 0.05,
      retailAvgWaitingToleranceMin: 18,
    },
  },
  {
    id: 'low_demand',
    name: 'Low Demand',
    code: 'SCENARIO-01',
    description: 'Subdued corridor traffic with low walk-in arrivals and occasional fleet recharge. Tests capacity underutilization.',
    badge: 'Off-Peak',
    iconName: 'TrendingDown',
    overrideConfig: {
      fleetArrivalRatePerHour: 1.2,
      retailArrivalRatePerHour: 1.5,
      morningPeakMultiplier: 1.1,
      eveningPeakMultiplier: 1.2,
    },
  },
  {
    id: 'high_retail_demand',
    name: 'High Retail Demand',
    code: 'SCENARIO-03',
    description: 'Holiday weekend or regional festival traffic spike causing elevated walk-in demand. Tests walk-in queue crowding & policy spillover.',
    badge: 'Retail Stress',
    iconName: 'Users',
    overrideConfig: {
      retailArrivalRatePerHour: 6.5,
      eveningPeakMultiplier: 2.2,
      retailAvgWaitingToleranceMin: 15,
    },
  },
  {
    id: 'high_fleet_demand',
    name: 'High Fleet Demand',
    code: 'SCENARIO-04',
    description: 'Aggressive commercial fleet shift-change schedule requiring frequent turnarounds. Tests fleet reservation adequacy and walk-in starvation.',
    badge: 'Fleet Priority',
    iconName: 'Truck',
    overrideConfig: {
      fleetArrivalRatePerHour: 4.8,
      avgFleetRequiredKWh: 28.0,
      fleetNoShowProbability: 0.02,
    },
  },
  {
    id: 'fleet_no_show',
    name: 'Fleet No-show Shock',
    code: 'SCENARIO-05',
    description: 'Commercial fleet dispatch disruptions lead to a 35% no-show rate. Static reservation policies waste expensive bay capacity.',
    badge: 'Uncertainty',
    iconName: 'AlertCircle',
    overrideConfig: {
      fleetArrivalRatePerHour: 3.2,
      fleetNoShowProbability: 0.35,
    },
  },
  {
    id: 'peak_evening',
    name: 'Peak Evening Congestion',
    code: 'SCENARIO-06',
    description: 'Intense convergence of intercity highway commuters and local fleet shift handovers between 16:30 and 20:30.',
    badge: 'Peak Hour',
    iconName: 'Zap',
    overrideConfig: {
      eveningPeakMultiplier: 2.6,
      fleetArrivalRatePerHour: 3.0,
      retailArrivalRatePerHour: 5.5,
    },
  },
  {
    id: 'charger_failure',
    name: 'Charger Failure (Hardware Trip)',
    code: 'SCENARIO-07',
    description: '1 of 4 DC Fast Chargers trips on ground-fault/thermal overload. Capacity drops 25% under normal demand, testing resilience.',
    badge: 'Resilience Test',
    iconName: 'AlertTriangle',
    overrideConfig: {
      fleetArrivalRatePerHour: 2.4,
      retailArrivalRatePerHour: 3.6,
    },
  },
  {
    id: 'sudden_retail_surge',
    name: 'Sudden Retail Surge',
    code: 'SCENARIO-08',
    description: 'Unexpected traffic diversion or nearby station outage causes a sudden +120% spike in walk-in arrivals within a 2-hour window.',
    badge: 'Demand Shock',
    iconName: 'TrendingUp',
    overrideConfig: {
      retailArrivalRatePerHour: 7.2,
      retailAvgWaitingToleranceMin: 12,
    },
  },
  {
    id: 'fleet_contract_expansion',
    name: 'Fleet Contract Expansion',
    code: 'SCENARIO-09',
    description: 'New corporate contract with 15 scheduled e-vans daily with tight 12-minute SLA penalty clauses and high battery requirements.',
    badge: 'SLA Critical',
    iconName: 'ShieldAlert',
    overrideConfig: {
      fleetArrivalRatePerHour: 4.2,
      avgFleetRequiredKWh: 32.0,
      fleetTariffPerKWh: 18.00,
    },
  },
  {
    id: 'mixed_uncertainty',
    name: 'Mixed Demand Uncertainty',
    code: 'SCENARIO-10',
    description: 'High variance in both fleet arrivals (±40%) and retail walk-ins (±60%) under changing weather and corridor traffic conditions.',
    badge: 'Stochastic Risk',
    iconName: 'Shuffle',
    overrideConfig: {
      fleetRequiredKWhVariance: 10.0,
      retailRequiredKWhVariance: 12.0,
      fleetArrivalRatePerHour: 2.8,
      retailArrivalRatePerHour: 4.2,
    },
  },
];
