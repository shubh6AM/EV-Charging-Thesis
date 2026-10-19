// Core Discrete-Event / Time-Stepping Simulation Engine
// Academic Operations Research Model - IIM Indore MBA Thesis

import { SeededRNG } from './random';
import { 
  Charger, 
  Vehicle, 
  QueueItem, 
  SimulationConfig, 
  EventLog, 
  HourlyMetric, 
  CompletedSession, 
  SimulationMetrics, 
  OperationalAlert,
  UserType,
  VehicleCategory,
  AllocationDecision,
  ExperimentPolicySummary,
  AllocationPolicyType
} from './types';

// Spatial coordinates anchored to the Sai Filling Station top-down layout
// Viewport canvas scale: 1000 x 600
export const STATION_COORDINATES = {
  entryRoad: { x: 50, y: 120 },
  queueStart: { x: 220, y: 320 },
  queueSlots: [
    { x: 250, y: 320 },
    { x: 290, y: 320 },
    { x: 330, y: 320 },
    { x: 370, y: 320 },
    { x: 410, y: 320 },
  ],
  chargerBays: [
    { id: 'DC-01', bayNumber: 1, x: 550, y: 220, chargerBoxX: 550, chargerBoxY: 175 },
    { id: 'DC-02', bayNumber: 2, x: 640, y: 220, chargerBoxX: 640, chargerBoxY: 175 },
    { id: 'DC-03', bayNumber: 3, x: 730, y: 220, chargerBoxX: 730, chargerBoxY: 175 },
    { id: 'DC-04', bayNumber: 4, x: 820, y: 220, chargerBoxX: 820, chargerBoxY: 175 },
  ],
  petrolCanopy: { x: 480, y: 410, width: 380, height: 110 },
  adminBuilding: { x: 890, y: 210, width: 90, height: 110 },
  exitRoad: { x: 960, y: 460 },
};

export class SimulationState {
  public config: SimulationConfig;
  public rng: SeededRNG;
  public currentSimMinute: number; // 360 = 06:00
  public isRunning: boolean;
  public speedMultiplier: number;
  public day: number;

  public chargers: Charger[];
  public queue: QueueItem[];
  public activeVehicles: Vehicle[];
  public eventLogs: EventLog[];
  public alerts: OperationalAlert[];
  public completedSessions: CompletedSession[];
  public hourlyMetrics: Map<number, HourlyMetric>;

  // Dynamic policy state & detailed analytical decision object
  public releasedSlotsToRetail: number = 0;
  public lastDynamicReason: string = 'Nominal capacity allocation active';
  public latestAllocationDecision: AllocationDecision;
  public dynamicDecisionHistory: { minute: number; text: string; delta: string }[] = [];

  // Vehicle sequence counters
  private fleetCounter: number = 100;
  private retailCounter: number = 100;
  private logIdCounter: number = 1;

  constructor(config: SimulationConfig) {
    this.config = { ...config };
    this.rng = new SeededRNG(config.randomSeed);
    this.currentSimMinute = config.dayStartMinutes; // 360 (06:00)
    this.isRunning = false;
    this.speedMultiplier = 1;
    this.day = config.simulationDay;
    this.chargers = [];
    this.queue = [];
    this.activeVehicles = [];
    this.eventLogs = [];
    this.alerts = [];
    this.completedSessions = [];
    this.hourlyMetrics = new Map();

    this.latestAllocationDecision = {
      timestamp: '06:00 AM',
      minute: 360,
      decision: 'Allocate DC-01 to Fleet, DC-02 to Retail (Opening State)',
      inputs: {
        fleetForecastNext30Min: 1.1,
        retailQueue: 1,
        fleetProtectedCapacityBays: 2,
        retailWaitingToleranceMin: 18,
        availableChargers: 2,
      },
      decisionLogic: 'Initial balanced allocation: 2 bays reserved for contractual fleet, 2 bays open for walk-in retail.',
      action: 'Station opened with 2 active charging sessions (1 Fleet, 1 Retail) and 1 waiting retail vehicle.',
    };

    this.initChargers();
    this.initHourlyMetrics();
    this.seedInitialTraffic();
  }

  // Format minute of day (360 -> "06:00 AM")
  public formatTime(minuteOfDay?: number): string {
    const min = minuteOfDay !== undefined ? minuteOfDay : this.currentSimMinute;
    const normalized = Math.max(0, Math.min(1439, Math.floor(min)));
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const strH = displayH < 10 ? `0${displayH}` : `${displayH}`;
    const strM = m < 10 ? `0${m}` : `${m}`;
    return `${strH}:${strM} ${period}`;
  }

  public get24hTimeString(minuteOfDay?: number): string {
    const min = minuteOfDay !== undefined ? minuteOfDay : this.currentSimMinute;
    const normalized = Math.max(0, Math.min(1439, Math.floor(min)));
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}`;
  }

  public initChargers(): void {
    this.chargers = [];
    const count = this.config.numChargers;
    for (let i = 0; i < count; i++) {
      const bay = STATION_COORDINATES.chargerBays[i] || {
        id: `DC-0${i + 1}`,
        bayNumber: i + 1,
        x: 550 + i * 85,
        y: 220,
      };

      // Determine initial reservation based on policy
      let reservedFor: UserType | undefined = undefined;
      if (this.config.policy === 'fleet_reserved' || this.config.policy === 'fixed_share') {
        const fleetBays = Math.round(count * (this.config.fleetReservationPercent / 100));
        reservedFor = i < fleetBays ? 'fleet' : 'retail';
      }

      this.chargers.push({
        id: `DC-0${i + 1}`,
        name: `Fast Charger #${i + 1}`,
        type: 'DC_FAST',
        ratedPowerKW: this.config.chargerPowerKW, // 60 kW per charger
        currentPowerKW: 0,
        status: 'available',
        reservedFor,
        energyDeliveredTodayKWh: 0,
        sessionCountTotal: 0,
        sessionCountFleet: 0,
        sessionCountRetail: 0,
        revenueGeneratedINR: 0,
        cumulativeOccupiedMinutes: 0,
        bayNumber: i + 1,
        x: bay.x,
        y: bay.y,
      });
    }
  }

  private initHourlyMetrics(): void {
    for (let h = 6; h <= 23; h++) {
      this.hourlyMetrics.set(h, {
        hour: h,
        label: `${h < 10 ? '0' : ''}${h}:00`,
        fleetArrivals: 0,
        retailArrivals: 0,
        totalArrivals: 0,
        utilizationPercent: 0,
        energyDeliveredKWh: 0,
        avgWaitTimeMin: 0,
        queueLength: 0,
        fleetAllocatedChargers: 0,
        retailAllocatedChargers: 0,
        lostRetailCount: 0,
      });
    }
  }

  // Pre-seed a realistic active charging session so the demo starts lively
  // Ensures complete consistency: 2 of 4 chargers occupied, active sessions = 2, completed = 0, queue = 1
  private seedInitialTraffic(): void {
    if (this.chargers.length >= 2) {
      // Seed 1 active fleet vehicle on DC-01 (draw: 58 kW <= 60 kW)
      const fleetVeh = this.createVehicle('fleet', this.currentSimMinute - 14);
      fleetVeh.currentSOC = 48;
      fleetVeh.targetSOC = 85;
      fleetVeh.state = 'charging';
      fleetVeh.sessionState = 'CHARGING';
      fleetVeh.assignedChargerId = 'DC-01';
      fleetVeh.chargingStartedTime = this.currentSimMinute - 14;
      fleetVeh.x = this.chargers[0].x;
      fleetVeh.y = this.chargers[0].y;
      this.activeVehicles.push(fleetVeh);

      this.chargers[0].status = 'occupied_fleet';
      this.chargers[0].currentVehicleId = fleetVeh.id;
      this.chargers[0].currentPowerKW = 58;
      this.chargers[0].sessionStartTime = fleetVeh.chargingStartedTime;
      this.chargers[0].estimatedCompletionTime = this.currentSimMinute + 12;
      this.chargers[0].energyDeliveredTodayKWh = 12.8;
      this.chargers[0].cumulativeOccupiedMinutes = 14;

      // Seed 1 active retail vehicle on DC-02 (draw: 54 kW <= 60 kW)
      const retailVeh = this.createVehicle('retail', this.currentSimMinute - 8);
      retailVeh.currentSOC = 52;
      retailVeh.targetSOC = 80;
      retailVeh.state = 'charging';
      retailVeh.sessionState = 'CHARGING';
      retailVeh.assignedChargerId = 'DC-02';
      retailVeh.chargingStartedTime = this.currentSimMinute - 8;
      retailVeh.x = this.chargers[1].x;
      retailVeh.y = this.chargers[1].y;
      this.activeVehicles.push(retailVeh);

      this.chargers[1].status = 'occupied_retail';
      this.chargers[1].currentVehicleId = retailVeh.id;
      this.chargers[1].currentPowerKW = 54;
      this.chargers[1].sessionStartTime = retailVeh.chargingStartedTime;
      this.chargers[1].estimatedCompletionTime = this.currentSimMinute + 16;
      this.chargers[1].energyDeliveredTodayKWh = 7.4;
      this.chargers[1].cumulativeOccupiedMinutes = 8;

      // Seed 1 queued retail vehicle
      const queuedVeh = this.createVehicle('retail', this.currentSimMinute - 3);
      queuedVeh.state = 'queued';
      queuedVeh.sessionState = 'WAITING';
      queuedVeh.x = STATION_COORDINATES.queueSlots[0].x;
      queuedVeh.y = STATION_COORDINATES.queueSlots[0].y;
      this.activeVehicles.push(queuedVeh);
      this.queue.push({
        queuePosition: 1,
        vehicle: queuedVeh,
        joinedAt: this.currentSimMinute - 3,
        elapsedWaitMinutes: 3,
        status: 'waiting',
      });
    }

    this.addEventLog({
      type: 'allocation',
      message: 'Simulation engine initialized at Sai Filling Station (Day 01, 06:00 AM) — Preloaded Opening State',
      severity: 'info',
    });
    this.addEventLog({
      type: 'charging_start',
      vehicleId: 'FLEET-100',
      chargerId: 'DC-01',
      message: 'FLEET-100 active on DC-01 (Rated: 60 kW | Current Draw: 58 kW | SOC: 48%)',
      severity: 'info',
    });
    this.addEventLog({
      type: 'charging_start',
      vehicleId: 'RET-100',
      chargerId: 'DC-02',
      message: 'RET-100 active on DC-02 (Rated: 60 kW | Current Draw: 54 kW | SOC: 52%)',
      severity: 'info',
    });
  }

  // Generate stochastic vehicle arrival
  public createVehicle(userType: UserType, arrivalMinute: number): Vehicle {
    const isFleet = userType === 'fleet';
    let category: VehicleCategory;
    let fleetCompany: string | undefined;

    if (isFleet) {
      this.fleetCounter++;
      const catRoll = this.rng.next();
      if (catRoll < 0.45) category = 'taxi';
      else if (catRoll < 0.80) category = 'delivery_van';
      else if (catRoll < 0.92) category = 'commercial_sedan';
      else category = 'e3w';

      const companies = ['City Cabs Express', 'GreenLogistics India', 'Apex Corporate Mobility', 'Gola Transit EV'];
      fleetCompany = companies[this.rng.int(0, companies.length - 1)];
    } else {
      this.retailCounter++;
      const catRoll = this.rng.next();
      if (catRoll < 0.50) category = 'private_sedan';
      else if (catRoll < 0.85) category = 'private_suv';
      else category = 'private_hatchback';
    }

    const id = isFleet ? `FLEET-${this.fleetCounter}` : `RET-${this.retailCounter}`;
    
    // Battery capacity and energy demand
    const batteryCapacity = isFleet ? 32.0 : 40.0;
    const initialSOC = isFleet ? this.rng.range(18, 38) : this.rng.range(22, 45);
    const targetSOC = isFleet ? 85 : 80; // Fast charge typical cutoff
    
    const meanReq = isFleet ? this.config.avgFleetRequiredKWh : this.config.avgRetailRequiredKWh;
    const stdDev = isFleet ? this.config.fleetRequiredKWhVariance : this.config.retailRequiredKWhVariance;
    const rawReq = Math.max(6.0, this.rng.gaussian(meanReq, stdDev));
    const requiredEnergyKWh = Number(Math.min(rawReq, batteryCapacity * ((targetSOC - initialSOC) / 100)).toFixed(1));

    const tariff = isFleet ? this.config.fleetTariffPerKWh : this.config.retailTariffPerKWh;
    
    // Impatience tolerance
    const tolerance = isFleet 
      ? this.rng.int(25, 45) // Fleet contracts tolerate more if guaranteed
      : Math.max(8, Math.round(this.rng.exponential(1 / this.config.retailAvgWaitingToleranceMin)));

    const priority = isFleet ? (this.rng.bool(0.7) ? 'high' : 'contract_guaranteed') : 'normal';

    return {
      id,
      userType,
      category,
      fleetCompany,
      batteryCapacityKWh: batteryCapacity,
      initialSOC: Math.round(initialSOC),
      currentSOC: Math.round(initialSOC),
      targetSOC,
      maxChargingRateKW: isFleet ? 60 : 75,
      arrivalTime: arrivalMinute,
      waitingToleranceMin: tolerance,
      requiredEnergyKWh,
      tariffPerKWh: tariff,
      priority,
      contractPenaltyPerMin: isFleet ? 12.5 : 0,
      x: STATION_COORDINATES.entryRoad.x,
      y: STATION_COORDINATES.entryRoad.y,
      state: 'arriving',
      sessionState: 'WAITING',
    };
  }

  // Discrete-event step (1 simulation minute elapsed)
  public stepMinute(): void {
    this.currentSimMinute++;

    // Wrap day if passed end of day (23:00 = 1380 min)
    if (this.currentSimMinute > this.config.dayEndMinutes) {
      this.currentSimMinute = this.config.dayStartMinutes;
      this.day++;
      // Reset daily energy delivered counter on day rollover
      this.chargers.forEach(c => {
        c.energyDeliveredTodayKWh = 0;
      });
      this.addEventLog({
        type: 'allocation',
        message: `Simulation day advanced to Day ${this.day < 10 ? '0' : ''}${this.day} (Daily energy counters reset)`,
        severity: 'info',
      });
    }

    const currentHour = Math.floor(this.currentSimMinute / 60);

    // 1. Process active charging sessions (energy delivered, SOC, completion)
    this.processActiveCharging();

    // 2. Process arrivals based on time-of-day Poisson rate
    this.processArrivals(currentHour);

    // 3. Process Queue & Abandonment (reneging)
    this.processQueueAbandonment();

    // 4. Execute Capacity Allocation Policy
    this.executeAllocationPolicy();

    // 5. Update hourly tracking metrics
    this.updateHourlyMetrics(currentHour);

    // 6. Check Operational Alerts
    this.evaluateOperationalAlerts();
  }

  private processActiveCharging(): void {
    for (const charger of this.chargers) {
      if (charger.status === 'fault' || charger.status === 'maintenance' || charger.status === 'available') {
        continue;
      }

      if (!charger.currentVehicleId) continue;
      const vehicle = this.activeVehicles.find(v => v.id === charger.currentVehicleId);
      if (!vehicle) continue;

      charger.cumulativeOccupiedMinutes += 1;
      
      // Enforce power constraint: draw cannot exceed charger rated power or vehicle limit
      const effectiveKW = Math.min(charger.ratedPowerKW, vehicle.maxChargingRateKW);
      charger.currentPowerKW = effectiveKW;

      // Energy transferred in 1 minute at effective power: (kW / 60) * efficiency
      const kwhThisMinute = (effectiveKW / 60) * 0.94; // 94% AC-DC inverter efficiency
      charger.energyDeliveredTodayKWh = Number((charger.energyDeliveredTodayKWh + kwhThisMinute).toFixed(2));
      
      const socGain = (kwhThisMinute / vehicle.batteryCapacityKWh) * 100;
      vehicle.currentSOC = Math.min(vehicle.targetSOC, Number((vehicle.currentSOC + socGain).toFixed(1)));

      // Check if session completed
      const reachedTargetSOC = vehicle.currentSOC >= vehicle.targetSOC;
      const elapsedCharge = charger.sessionStartTime ? (this.currentSimMinute - charger.sessionStartTime) : 0;
      const targetTimeReached = charger.estimatedCompletionTime ? (this.currentSimMinute >= charger.estimatedCompletionTime) : false;

      if (reachedTargetSOC || (elapsedCharge > 10 && targetTimeReached)) {
        this.completeChargingSession(charger, vehicle);
      }
    }

    // Advance departed vehicles along exit road
    this.activeVehicles = this.activeVehicles.filter(v => {
      if (v.state === 'departing') {
        v.x += 18;
        if (v.x > 1020) return false; // left the station
      }
      return true;
    });
  }

  private completeChargingSession(charger: Charger, vehicle: Vehicle): void {
    const startTime = charger.sessionStartTime || (this.currentSimMinute - 20);
    const chargingDurationMin = Math.max(1, this.currentSimMinute - startTime);
    const waitTimeMin = vehicle.chargingStartedTime ? Math.max(0, vehicle.chargingStartedTime - vehicle.arrivalTime) : 0;
    
    // Energy delivered during this session
    const energyKWh = vehicle.requiredEnergyKWh;
    const revenueINR = energyKWh * vehicle.tariffPerKWh;
    const costINR = energyKWh * this.config.gridElectricityCostPerKWh;
    const marginINR = revenueINR - costINR;

    charger.revenueGeneratedINR += revenueINR;
    charger.sessionCountTotal++;
    if (vehicle.userType === 'fleet') {
      charger.sessionCountFleet++;
    } else {
      charger.sessionCountRetail++;
    }

    // Record completed session with COMPLETED state
    const sessionRecord: CompletedSession = {
      sessionId: `SESS-${Date.now().toString().slice(-6)}-${this.completedSessions.length + 1}`,
      vehicleId: vehicle.id,
      userType: vehicle.userType,
      category: vehicle.category,
      fleetCompany: vehicle.fleetCompany,
      chargerId: charger.id,
      arrivalTime: vehicle.arrivalTime,
      startTime,
      endTime: this.currentSimMinute,
      waitTimeMin,
      chargingDurationMin,
      initialSOC: vehicle.initialSOC,
      finalSOC: Math.round(vehicle.currentSOC),
      energyDeliveredKWh: energyKWh,
      tariffPerKWh: vehicle.tariffPerKWh,
      revenueINR: Number(revenueINR.toFixed(2)),
      electricityCostINR: Number(costINR.toFixed(2)),
      grossMarginINR: Number(marginINR.toFixed(2)),
      isFieldData: false,
      sessionState: 'COMPLETED',
    };
    this.completedSessions.unshift(sessionRecord);

    // Free charger
    charger.status = 'available';
    charger.currentVehicleId = undefined;
    charger.currentPowerKW = 0;
    charger.sessionStartTime = undefined;
    charger.estimatedCompletionTime = undefined;

    // Vehicle transitions to departing
    vehicle.state = 'departing';
    vehicle.sessionState = 'COMPLETED';
    vehicle.chargingFinishedTime = this.currentSimMinute;
    vehicle.targetX = STATION_COORDINATES.exitRoad.x;
    vehicle.targetY = STATION_COORDINATES.exitRoad.y;

    this.addEventLog({
      type: 'charging_complete',
      vehicleId: vehicle.id,
      chargerId: charger.id,
      message: `${vehicle.id} (${vehicle.userType.toUpperCase()}) completed charging on ${charger.id} (+${energyKWh} kWh, ₹${revenueINR.toFixed(0)})`,
      severity: 'success',
    });
  }

  private processArrivals(currentHour: number): void {
    // Peak hour multiplier
    let hourMultiplier = 1.0;
    if ((currentHour >= 7 && currentHour <= 9) || (currentHour >= 17 && currentHour <= 20)) {
      hourMultiplier = currentHour <= 9 ? this.config.morningPeakMultiplier : this.config.eveningPeakMultiplier;
    } else if (currentHour >= 12 && currentHour <= 15) {
      hourMultiplier = 1.1; // midday fleet top-up
    } else if (currentHour < 7 || currentHour >= 21) {
      hourMultiplier = this.config.offPeakMultiplier;
    }

    // Fleet arrival probability per minute (λ / 60)
    const fleetMinuteRate = (this.config.fleetArrivalRatePerHour * hourMultiplier) / 60;
    if (this.rng.next() < fleetMinuteRate) {
      // Check fleet no-show shock
      if (this.rng.next() < this.config.fleetNoShowProbability) {
        this.addEventLog({
          type: 'arrival',
          message: `Fleet scheduled arrival missed (No-show recorded in dispatch)`,
          severity: 'warning',
        });
      } else {
        const fleetVeh = this.createVehicle('fleet', this.currentSimMinute);
        this.handleNewArrival(fleetVeh);
      }
    }

    // Retail walk-in arrival probability per minute
    const retailMinuteRate = (this.config.retailArrivalRatePerHour * hourMultiplier) / 60;
    if (this.rng.next() < retailMinuteRate) {
      const retailVeh = this.createVehicle('retail', this.currentSimMinute);
      this.handleNewArrival(retailVeh);
    }
  }

  private handleNewArrival(vehicle: Vehicle): void {
    this.activeVehicles.push(vehicle);

    this.addEventLog({
      type: 'arrival',
      vehicleId: vehicle.id,
      message: `${vehicle.id} (${vehicle.userType === 'fleet' ? vehicle.fleetCompany || 'Fleet' : 'Walk-in Retail'}) arrived (SOC: ${vehicle.initialSOC}%, Req: ${vehicle.requiredEnergyKWh} kWh)`,
      severity: 'info',
    });

    // Check if it can directly board a charger or join queue
    const assignedCharger = this.findAvailableChargerFor(vehicle);

    if (assignedCharger) {
      this.boardCharger(assignedCharger, vehicle);
    } else {
      vehicle.state = 'queued';
      vehicle.sessionState = 'WAITING';
      // Assign physical queue slot
      const queuePos = this.queue.length + 1;
      const slot = STATION_COORDINATES.queueSlots[Math.min(queuePos - 1, STATION_COORDINATES.queueSlots.length - 1)];
      vehicle.x = slot.x;
      vehicle.y = slot.y;

      this.queue.push({
        queuePosition: queuePos,
        vehicle,
        joinedAt: this.currentSimMinute,
        elapsedWaitMinutes: 0,
        status: 'waiting',
      });

      this.addEventLog({
        type: 'queue',
        vehicleId: vehicle.id,
        message: `${vehicle.id} joined waiting queue at position #${queuePos}`,
        severity: 'info',
      });
    }
  }

  private findAvailableChargerFor(vehicle: Vehicle): Charger | null {
    // Filter available operational chargers
    const openChargers = this.chargers.filter(c => c.status === 'available');
    if (openChargers.length === 0) return null;

    if (this.config.policy === 'fleet_reserved') {
      if (vehicle.userType === 'fleet') {
        // Fleet can use reserved fleet bays OR open bays
        return openChargers.find(c => c.reservedFor === 'fleet') || openChargers[0];
      } else {
        // Retail can ONLY use retail bays
        return openChargers.find(c => c.reservedFor === 'retail') || null;
      }
    }

    if (this.config.policy === 'retail_priority') {
      // Any open charger is accessible; retail given first priority
      return openChargers[0];
    }

    if (this.config.policy === 'fixed_share') {
      const targetReservation = vehicle.userType;
      return openChargers.find(c => c.reservedFor === targetReservation) || null;
    }

    if (this.config.policy === 'dynamic_allocation') {
      // Dynamic allocation rules:
      if (vehicle.userType === 'fleet') return openChargers[0];

      // If vehicle is retail:
      const fleetExpectedSoon = this.countFleetExpectedInNext(this.config.dynamicForecastHorizonMin);
      const operationalCount = this.chargers.filter(c => c.status !== 'fault').length;
      const fleetReservedCount = Math.round(operationalCount * (this.config.fleetReservationPercent / 100));
      const activeFleetCount = this.chargers.filter(c => c.status === 'occupied_fleet').length;
      const fleetBufferNeeded = Math.max(0, fleetReservedCount - activeFleetCount);

      if (openChargers.length > fleetBufferNeeded || fleetExpectedSoon === 0) {
        return openChargers[0];
      }

      // If retail queue is high, allow release
      if (this.queue.filter(q => q.vehicle.userType === 'retail').length >= this.config.dynamicQueueThreshold) {
        return openChargers[0];
      }

      return null;
    }

    return openChargers[0];
  }

  private boardCharger(charger: Charger, vehicle: Vehicle): void {
    charger.status = vehicle.userType === 'fleet' ? 'occupied_fleet' : 'occupied_retail';
    charger.currentVehicleId = vehicle.id;
    // Ensure power does not exceed charger rated power (60 kW)
    charger.currentPowerKW = Math.min(charger.ratedPowerKW, vehicle.maxChargingRateKW);
    charger.sessionStartTime = this.currentSimMinute;

    // Estimate duration: (required kWh / power) * 60 + 3 min connect overhead
    const chargeMinutes = Math.round((vehicle.requiredEnergyKWh / charger.currentPowerKW) * 60) + 3;
    charger.estimatedCompletionTime = this.currentSimMinute + chargeMinutes;

    vehicle.state = 'charging';
    vehicle.sessionState = 'CHARGING';
    vehicle.assignedChargerId = charger.id;
    vehicle.chargingStartedTime = this.currentSimMinute;
    vehicle.x = charger.x;
    vehicle.y = charger.y;

    const fleetForecast = this.countFleetExpectedInNext(this.config.dynamicForecastHorizonMin);
    const retailQueue = this.queue.filter(q => q.vehicle.userType === 'retail').length;
    const operationalCount = this.chargers.filter(c => c.status !== 'fault').length;
    const fleetProtected = Math.round(operationalCount * (this.config.fleetReservationPercent / 100));
    const availableChargersCount = this.chargers.filter(c => c.status === 'available').length;

    let decisionLogic = '';
    let action = '';

    if (vehicle.userType === 'retail') {
      if (this.config.policy === 'dynamic_allocation') {
        decisionLogic = 'Fleet demand is below protected capacity threshold while retail waiting demand is elevated.';
        action = `Release 1 temporarily reserved fleet bay to retail. Assigned ${charger.id} to ${vehicle.id}.`;
      } else if (this.config.policy === 'retail_priority') {
        decisionLogic = 'First-come first-served priority applied; open bay allocated directly to retail.';
        action = `Allocate ${charger.id} to Retail vehicle ${vehicle.id}.`;
      } else {
        decisionLogic = 'Bay within dedicated retail quota allocated to queued retail vehicle.';
        action = `Allocate ${charger.id} to Retail vehicle ${vehicle.id}.`;
      }
    } else {
      decisionLogic = 'Contractual fleet priority validated; bay assigned to maintain agreed SLA bounds.';
      action = `Allocate ${charger.id} to Fleet vehicle ${vehicle.id} (${vehicle.fleetCompany || 'Commercial Fleet'}).`;
    }

    this.latestAllocationDecision = {
      timestamp: this.formatTime(),
      minute: this.currentSimMinute,
      decision: `Allocate ${charger.id} to ${vehicle.userType === 'fleet' ? 'Fleet' : 'Retail'}`,
      inputs: {
        fleetForecastNext30Min: Number(fleetForecast.toFixed(1)),
        retailQueue: retailQueue,
        fleetProtectedCapacityBays: fleetProtected,
        retailWaitingToleranceMin: this.config.retailAvgWaitingToleranceMin,
        availableChargers: availableChargersCount,
      },
      decisionLogic,
      action,
    };

    this.addEventLog({
      type: 'charging_start',
      vehicleId: vehicle.id,
      chargerId: charger.id,
      message: `${vehicle.id} docked on ${charger.id} (Rated: ${charger.ratedPowerKW} kW | Draw: ${charger.currentPowerKW} kW | Est: ${chargeMinutes}m)`,
      severity: 'info',
    });
  }

  private processQueueAbandonment(): void {
    const survivingQueue: QueueItem[] = [];

    for (let i = 0; i < this.queue.length; i++) {
      const item = this.queue[i];
      item.elapsedWaitMinutes = this.currentSimMinute - item.joinedAt;
      item.queuePosition = i + 1;

      // Check walk-in abandonment
      if (item.vehicle.userType === 'retail' && item.elapsedWaitMinutes > item.vehicle.waitingToleranceMin) {
        // Customer reneges from queue!
        item.status = 'abandoned';
        item.vehicle.state = 'abandoned';
        item.vehicle.sessionState = 'ABANDONED';
        item.vehicle.targetX = STATION_COORDINATES.exitRoad.x;
        item.vehicle.targetY = STATION_COORDINATES.exitRoad.y;

        this.addEventLog({
          type: 'abandonment',
          vehicleId: item.vehicle.id,
          message: `LOST DEMAND: ${item.vehicle.id} (Retail) reneged after ${item.elapsedWaitMinutes}m wait (tolerance: ${item.vehicle.waitingToleranceMin}m)`,
          severity: 'warning',
        });
      } else {
        survivingQueue.push(item);
      }
    }

    this.queue = survivingQueue;

    // Reposition visual coordinates of queue vehicles
    this.queue.forEach((item, index) => {
      const slot = STATION_COORDINATES.queueSlots[Math.min(index, STATION_COORDINATES.queueSlots.length - 1)];
      item.vehicle.x = slot.x;
      item.vehicle.y = slot.y;
    });
  }

  // Core Capacity Allocation Engine & Policy Execution
  private executeAllocationPolicy(): void {
    const availableChargers = this.chargers.filter(c => c.status === 'available');
    const operationalCount = this.chargers.filter(c => c.status !== 'fault').length;
    const retailQueueCount = this.queue.filter(q => q.vehicle.userType === 'retail').length;
    const fleetQueueCount = this.queue.filter(q => q.vehicle.userType === 'fleet').length;
    const expectedFleetArrivals = this.countFleetExpectedInNext(this.config.dynamicForecastHorizonMin);
    const fleetReservedQuota = Math.round(operationalCount * (this.config.fleetReservationPercent / 100));
    const activeFleetCount = this.chargers.filter(c => c.status === 'occupied_fleet').length;
    const idleReservedFleetSlots = Math.max(0, fleetReservedQuota - activeFleetCount);

    if (this.config.policy === 'dynamic_allocation') {
      // Dynamic Rule 1: Release reserved fleet capacity if retail queue is backed up and fleet demand is low
      if (idleReservedFleetSlots > 0 && expectedFleetArrivals === 0 && retailQueueCount >= this.config.dynamicQueueThreshold) {
        const slotsToRelease = Math.min(idleReservedFleetSlots, retailQueueCount, availableChargers.length);
        this.releasedSlotsToRetail = slotsToRelease;
        
        const decisionReason = `Dynamic release: ${slotsToRelease} reserved fleet bay(s) temporarily unlocked for retail queue (Retail Queue=${retailQueueCount}, no fleet arrival projected in next ${this.config.dynamicForecastHorizonMin}m)`;
        
        this.latestAllocationDecision = {
          timestamp: this.formatTime(),
          minute: this.currentSimMinute,
          decision: `Release ${slotsToRelease} Reserved Fleet Bay(s) to Walk-in Retail`,
          inputs: {
            fleetForecastNext30Min: Number(expectedFleetArrivals.toFixed(1)),
            retailQueue: retailQueueCount,
            fleetProtectedCapacityBays: fleetReservedQuota,
            retailWaitingToleranceMin: this.config.retailAvgWaitingToleranceMin,
            availableChargers: availableChargers.length,
          },
          decisionLogic: 'Fleet forecast demand is zero in lookahead window while retail queue exceeds threshold and protected quota has idle capacity.',
          action: `Temporarily unlocked ${slotsToRelease} fleet bay(s) for immediate walk-in retail allocation to mitigate reneging risk.`,
        };

        if (this.lastDynamicReason !== decisionReason) {
          this.lastDynamicReason = decisionReason;
          this.dynamicDecisionHistory.unshift({
            minute: this.currentSimMinute,
            text: decisionReason,
            delta: `Fleet: ${this.config.fleetReservationPercent}% → ${this.config.fleetReservationPercent - 25}% | Retail: +25%`,
          });
          this.addEventLog({
            type: 'policy_shift',
            message: decisionReason,
            severity: 'info',
          });
        }
      } else if (expectedFleetArrivals > 0 && availableChargers.length <= expectedFleetArrivals) {
        // Dynamic Rule 2: Reclaim capacity for approaching contracted fleet
        this.releasedSlotsToRetail = 0;
        const decisionReason = `Dynamic reclaim: ${expectedFleetArrivals} slot(s) guarded for impending contracted fleet arrival (Horizon: ${this.config.dynamicForecastHorizonMin}m)`;
        
        this.latestAllocationDecision = {
          timestamp: this.formatTime(),
          minute: this.currentSimMinute,
          decision: `Guarding ${expectedFleetArrivals} Bay(s) for Impending Fleet Arrival`,
          inputs: {
            fleetForecastNext30Min: Number(expectedFleetArrivals.toFixed(1)),
            retailQueue: retailQueueCount,
            fleetProtectedCapacityBays: fleetReservedQuota,
            retailWaitingToleranceMin: this.config.retailAvgWaitingToleranceMin,
            availableChargers: availableChargers.length,
          },
          decisionLogic: 'Approaching contracted fleet arrival detected within lookahead horizon. Reclaiming protected quota to avert SLA penalty.',
          action: 'Reserved open bays for incoming fleet vehicles.',
        };

        if (this.lastDynamicReason !== decisionReason) {
          this.lastDynamicReason = decisionReason;
          this.dynamicDecisionHistory.unshift({
            minute: this.currentSimMinute,
            text: decisionReason,
            delta: `Fleet: Reclaimed guaranteed reserve`,
          });
          this.addEventLog({
            type: 'policy_shift',
            message: decisionReason,
            severity: 'info',
          });
        }
      }
    }

    if (availableChargers.length === 0 || this.queue.length === 0) return;

    // Prioritize dispatch from queue based on policy
    let candidateIndex = -1;

    for (let i = 0; i < this.queue.length; i++) {
      const qItem = this.queue[i];
      const compatibleCharger = this.findAvailableChargerFor(qItem.vehicle);
      if (compatibleCharger) {
        candidateIndex = i;
        break;
      }
    }

    if (candidateIndex !== -1) {
      const [calledItem] = this.queue.splice(candidateIndex, 1);
      const targetCharger = this.findAvailableChargerFor(calledItem.vehicle);
      if (targetCharger) {
        this.boardCharger(targetCharger, calledItem.vehicle);
      }
    }
  }

  private countFleetExpectedInNext(minutes: number): number {
    const hour = Math.floor(this.currentSimMinute / 60);
    const multiplier = (hour >= 7 && hour <= 9) ? this.config.morningPeakMultiplier : 
                       (hour >= 17 && hour <= 20) ? this.config.eveningPeakMultiplier : 1.0;
    const ratePerMin = (this.config.fleetArrivalRatePerHour * multiplier) / 60;
    const expected = ratePerMin * minutes;
    return Number(expected.toFixed(1));
  }

  private updateHourlyMetrics(currentHour: number): void {
    const metric = this.hourlyMetrics.get(currentHour);
    if (!metric) return;

    const operationalCount = this.chargers.filter(c => c.status !== 'fault').length;
    const occupiedCount = this.chargers.filter(c => c.status.includes('occupied')).length;
    const instantUtil = operationalCount > 0 ? (occupiedCount / operationalCount) * 100 : 0;

    metric.utilizationPercent = Number(((metric.utilizationPercent * 59 + instantUtil) / 60).toFixed(1));
    metric.queueLength = this.queue.length;
    metric.fleetAllocatedChargers = this.chargers.filter(c => c.status === 'occupied_fleet').length;
    metric.retailAllocatedChargers = this.chargers.filter(c => c.status === 'occupied_retail').length;
    metric.energyDeliveredKWh = Number(this.chargers.reduce((sum, c) => sum + c.energyDeliveredTodayKWh, 0).toFixed(1));

    // Sessions completed in this hour
    const sessionsThisHour = this.completedSessions.filter(s => Math.floor(s.endTime / 60) === currentHour);
    metric.fleetArrivals = sessionsThisHour.filter(s => s.userType === 'fleet').length;
    metric.retailArrivals = sessionsThisHour.filter(s => s.userType === 'retail').length;
    metric.totalArrivals = metric.fleetArrivals + metric.retailArrivals;

    if (sessionsThisHour.length > 0) {
      const avgWait = sessionsThisHour.reduce((sum, s) => sum + s.waitTimeMin, 0) / sessionsThisHour.length;
      metric.avgWaitTimeMin = Number(avgWait.toFixed(1));
    }
  }

  private evaluateOperationalAlerts(): void {
    const retailQueue = this.queue.filter(q => q.vehicle.userType === 'retail').length;
    const available = this.chargers.filter(c => c.status === 'available').length;
    const faulted = this.chargers.filter(c => c.status === 'fault').length;

    // Alert 1: Retail queue congestion
    if (retailQueue >= 3) {
      if (!this.alerts.some(a => a.id === 'queue_congestion' && !a.resolved)) {
        this.alerts.unshift({
          id: 'queue_congestion',
          timestamp: this.formatTime(),
          level: 'medium',
          title: 'Retail Queue Congestion',
          message: `Walk-in queue has reached ${retailQueue} vehicles. Impatience reneging risk elevated.`,
          resolved: false,
        });
      }
    } else {
      const alert = this.alerts.find(a => a.id === 'queue_congestion');
      if (alert) alert.resolved = true;
    }

    // Alert 2: Capacity exhaustion
    if (available === 0 && faulted === 0) {
      if (!this.alerts.some(a => a.id === 'zero_capacity' && !a.resolved)) {
        this.alerts.unshift({
          id: 'zero_capacity',
          timestamp: this.formatTime(),
          level: 'high',
          title: 'Charging Capacity Saturated',
          message: 'All physical fast charging bays are currently occupied. Entering queuing regime.',
          resolved: false,
        });
      }
    } else {
      const alert = this.alerts.find(a => a.id === 'zero_capacity');
      if (alert) alert.resolved = true;
    }

    // Alert 3: Hardware fault
    if (faulted > 0) {
      if (!this.alerts.some(a => a.id === 'hardware_fault' && !a.resolved)) {
        this.alerts.unshift({
          id: 'hardware_fault',
          timestamp: this.formatTime(),
          level: 'critical',
          title: 'Hardware Fault / Breaker Trip',
          message: `${faulted} charger unit(s) offline. Effective station capacity reduced.`,
          resolved: false,
        });
      }
    } else {
      const alert = this.alerts.find(a => a.id === 'hardware_fault');
      if (alert) alert.resolved = true;
    }
  }

  // Trigger manual charger fault / restore
  public toggleChargerFault(chargerId: string): void {
    const charger = this.chargers.find(c => c.id === chargerId);
    if (!charger) return;

    if (charger.status === 'fault') {
      charger.status = 'available';
      this.addEventLog({
        type: 'fault',
        chargerId,
        message: `Charger ${chargerId} restored to operational status`,
        severity: 'success',
      });
    } else {
      // If vehicle was charging, eject it to queue
      if (charger.currentVehicleId) {
        const vehicle = this.activeVehicles.find(v => v.id === charger.currentVehicleId);
        if (vehicle) {
          vehicle.state = 'queued';
          vehicle.sessionState = 'WAITING';
          this.queue.unshift({
            queuePosition: 1,
            vehicle,
            joinedAt: this.currentSimMinute,
            elapsedWaitMinutes: 0,
            status: 'waiting',
          });
        }
      }
      charger.status = 'fault';
      charger.currentVehicleId = undefined;
      charger.currentPowerKW = 0;
      this.addEventLog({
        type: 'fault',
        chargerId,
        message: `SIMULATED FAULT: Charger ${chargerId} tripped offline (Thermal / Ground Fault)`,
        severity: 'critical',
      });
    }

    this.evaluateOperationalAlerts();
  }

  public addEventLog(params: Omit<EventLog, 'id' | 'timestamp' | 'simMinute'>): void {
    this.logIdCounter++;
    const log: EventLog = {
      id: `EVT-${this.logIdCounter}`,
      timestamp: this.formatTime(),
      simMinute: this.currentSimMinute,
      ...params,
    };
    this.eventLogs.unshift(log);
    if (this.eventLogs.length > 150) {
      this.eventLogs.pop();
    }
  }

  // Compute completely consistent KPI aggregates from single source of truth
  public getMetrics(): SimulationMetrics {
    const totalChargers = this.chargers.length;
    const operationalChargers = this.chargers.filter(c => c.status !== 'fault' && c.status !== 'maintenance').length;
    const occupiedChargers = this.chargers.filter(c => c.status.includes('occupied')).length;
    const availableChargers = this.chargers.filter(c => c.status === 'available').length;
    const faultedChargers = this.chargers.filter(c => c.status === 'fault').length;

    // Active sessions: vehicles currently in CHARGING state
    const activeSessionsCount = this.activeVehicles.filter(v => v.sessionState === 'CHARGING' || v.state === 'charging').length;
    const completedSessionsCount = this.completedSessions.length;
    const totalSessionsHandled = activeSessionsCount + completedSessionsCount;

    // Power measurements
    const activePowerDrawKW = this.chargers.reduce((sum, c) => sum + c.currentPowerKW, 0);
    const totalRatedPowerKW = this.chargers.reduce((sum, c) => sum + (c.status !== 'fault' ? c.ratedPowerKW : 0), 0);
    const powerUtilizationPercent = totalRatedPowerKW > 0 ? (activePowerDrawKW / totalRatedPowerKW) * 100 : 0;

    // Current Bay Utilization: explicitly (occupied / operational) * 100
    const currentBayUtilizationPercent = operationalChargers > 0 
      ? Number(((occupiedChargers / operationalChargers) * 100).toFixed(1))
      : 0;

    // Cumulative utilization across time
    const totalBayMinutes = operationalChargers * Math.max(1, this.currentSimMinute - this.config.dayStartMinutes);
    const totalOccupiedMinutes = this.chargers.reduce((sum, c) => sum + c.cumulativeOccupiedMinutes, 0);
    const overallUtilizationPercent = totalBayMinutes > 0 
      ? Number(Math.min(100, (totalOccupiedMinutes / totalBayMinutes) * 100).toFixed(1))
      : currentBayUtilizationPercent;

    // Energy delivered today (kWh)
    const energyDeliveredTodayKWh = Number(this.chargers.reduce((sum, c) => sum + c.energyDeliveredTodayKWh, 0).toFixed(1));

    // Queue metrics
    const currentQueueLength = this.queue.length;
    const fleetWaitingCount = this.queue.filter(q => q.vehicle.userType === 'fleet').length;
    const retailWaitingCount = this.queue.filter(q => q.vehicle.userType === 'retail').length;
    const abandonedDemandCount = this.eventLogs.filter(e => e.type === 'abandonment').length;

    // Waiting times
    const waitTimes = this.completedSessions.map(s => s.waitTimeMin);
    if (this.queue.length > 0) {
      this.queue.forEach(q => waitTimes.push(q.elapsedWaitMinutes));
    }
    const avgWaitTimeMinutes = waitTimes.length > 0 
      ? Number((waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length).toFixed(1))
      : 0;
    const maxWaitTimeMinutes = waitTimes.length > 0 ? Math.max(...waitTimes) : 0;

    // 95th Percentile wait time
    let percentile95WaitTimeMinutes = 0;
    if (waitTimes.length > 0) {
      const sorted = [...waitTimes].sort((a, b) => a - b);
      const idx95 = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
      percentile95WaitTimeMinutes = sorted[idx95];
    }

    // Service Level Agreements (SLA)
    const fleetCompleted = this.completedSessions.filter(s => s.userType === 'fleet');
    const fleetViolations = fleetCompleted.filter(s => s.waitTimeMin > 15).length;
    const fleetServiceLevelPercent = fleetCompleted.length > 0
      ? Number((((fleetCompleted.length - fleetViolations) / fleetCompleted.length) * 100).toFixed(1))
      : 100;

    const completedRetailSessions = this.completedSessions.filter(s => s.userType === 'retail').length;
    const totalRetailDemanded = completedRetailSessions + abandonedDemandCount;
    const retailServiceLevelPercent = totalRetailDemanded > 0
      ? Number(((completedRetailSessions / totalRetailDemanded) * 100).toFixed(1))
      : 100;

    // Financial calculations
    const totalRevenueINR = Math.round(this.completedSessions.reduce((sum, s) => sum + s.revenueINR, 0));
    const totalEnergyCostINR = Math.round(this.completedSessions.reduce((sum, s) => sum + s.electricityCostINR, 0));
    const grossContributionINR = totalRevenueINR - totalEnergyCostINR;

    // Protected & released capacity
    const fleetProtectedBays = Math.round(operationalChargers * (this.config.fleetReservationPercent / 100));
    const retailAvailableBays = operationalChargers - fleetProtectedBays + this.releasedSlotsToRetail;

    const fleetSessions = this.completedSessions.filter(s => s.userType === 'fleet').length +
      this.activeVehicles.filter(v => v.userType === 'fleet' && (v.sessionState === 'CHARGING' || v.state === 'charging')).length;
    const retailSessions = completedRetailSessions +
      this.activeVehicles.filter(v => v.userType === 'retail' && (v.sessionState === 'CHARGING' || v.state === 'charging')).length;

    const isPreloadedState = completedSessionsCount === 0 && activeSessionsCount > 0;

    return {
      totalChargers,
      operationalChargers,
      occupiedChargers,
      availableChargers,
      faultedChargers,
      activeSessionsCount,
      completedSessionsCount,
      totalSessionsHandled,
      totalSessions: totalSessionsHandled,
      fleetSessions,
      retailSessions,
      currentBayUtilizationPercent,
      overallUtilizationPercent,
      activePowerDrawKW,
      totalRatedPowerKW,
      powerUtilizationPercent: Number(powerUtilizationPercent.toFixed(1)),
      energyDeliveredTodayKWh,
      totalEnergyDeliveredKWh: energyDeliveredTodayKWh,
      currentQueueLength,
      fleetWaitingCount,
      retailWaitingCount,
      avgWaitTimeMinutes,
      maxWaitTimeMinutes,
      percentile95WaitTimeMinutes,
      abandonedDemandCount,
      lostRetailCustomers: abandonedDemandCount,
      fleetServiceLevelPercent,
      retailServiceLevelPercent,
      fleetSLAViolations: fleetViolations,
      totalRevenueINR,
      totalEnergyCostINR,
      grossContributionINR,
      fleetProtectedBays,
      retailAvailableBays,
      dynamicReleaseCount: this.dynamicDecisionHistory.length,
      dynamicReclaimCount: Math.floor(this.dynamicDecisionHistory.length / 2),
      isPreloadedState,
    };
  }

  // Fast-forward multi-day or batch simulation for analytical results
  public fastForwardDays(numDays: number): void {
    const minutesToSimulate = numDays * this.config.operationalHoursPerDay * 60;
    for (let m = 0; m < minutesToSimulate; m++) {
      this.stepMinute();
    }
  }

  // Policy comparison runner: creates identical clones with different policies and runs them for 1 day
  public static runPolicyComparison(baseConfig: SimulationConfig): {
    fleet: SimulationMetrics;
    retail: SimulationMetrics;
    fixed: SimulationMetrics;
    dynamic: SimulationMetrics;
  } {
    const policies: AllocationPolicyType[] = [
      'fleet_reserved',
      'retail_priority',
      'fixed_share',
      'dynamic_allocation',
    ];

    const results: Record<string, SimulationMetrics> = {};

    for (const policy of policies) {
      const sim = new SimulationState({
        ...baseConfig,
        policy,
        randomSeed: baseConfig.randomSeed,
      });
      for (let m = 0; m < 1080; m++) {
        sim.stepMinute();
      }
      results[policy] = sim.getMetrics();
    }

    return {
      fleet: results['fleet_reserved'],
      retail: results['retail_priority'],
      fixed: results['fixed_share'],
      dynamic: results['dynamic_allocation'],
    };
  }

  // Research Experiment Multi-Replication Runner (Stochastic Monte Carlo / Replication Suite)
  public static runExperimentReplications(
    replicationsCount: number,
    baseConfig: SimulationConfig
  ): ExperimentPolicySummary[] {
    const policies: { id: AllocationPolicyType; name: string }[] = [
      { id: 'fleet_reserved', name: 'Fleet Reserved' },
      { id: 'retail_priority', name: 'Retail Priority' },
      { id: 'fixed_share', name: 'Fixed Share (50/50)' },
      { id: 'dynamic_allocation', name: 'Dynamic Allocation (Proposed)' },
    ];

    const summaries: ExperimentPolicySummary[] = [];

    for (const p of policies) {
      const utilList: number[] = [];
      const energyList: number[] = [];
      const avgWaitList: number[] = [];
      const p95WaitList: number[] = [];
      const fleetSLAList: number[] = [];
      const retailSLAList: number[] = [];
      const abandList: number[] = [];
      const completedList: number[] = [];
      const slaViolationsList: number[] = [];
      const revList: number[] = [];
      const contribList: number[] = [];

      for (let rep = 0; rep < replicationsCount; rep++) {
        const seed = baseConfig.randomSeed + rep * 1007;
        const sim = new SimulationState({
          ...baseConfig,
          policy: p.id,
          randomSeed: seed,
        });

        // Run 1 day (1080 minutes)
        for (let m = 0; m < 1080; m++) {
          sim.stepMinute();
        }

        const m = sim.getMetrics();
        utilList.push(m.currentBayUtilizationPercent > 0 ? m.currentBayUtilizationPercent : m.overallUtilizationPercent);
        energyList.push(m.energyDeliveredTodayKWh);
        avgWaitList.push(m.avgWaitTimeMinutes);
        p95WaitList.push(m.percentile95WaitTimeMinutes);
        fleetSLAList.push(m.fleetServiceLevelPercent);
        retailSLAList.push(m.retailServiceLevelPercent);
        abandList.push(m.abandonedDemandCount);
        completedList.push(m.completedSessionsCount);
        slaViolationsList.push(m.fleetSLAViolations);
        revList.push(m.totalRevenueINR);
        contribList.push(m.grossContributionINR);
      }

      const mean = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
      const std = (arr: number[], m: number) => Math.sqrt(arr.reduce((acc, v) => acc + Math.pow(v - m, 2), 0) / arr.length);

      const uMean = mean(utilList);
      const uStd = std(utilList, uMean);

      summaries.push({
        policy: p.id,
        policyName: p.name,
        replications: replicationsCount,
        utilizationMean: Number(uMean.toFixed(1)),
        utilizationStd: Number(uStd.toFixed(1)),
        energyDeliveredMean: Number(mean(energyList).toFixed(1)),
        avgWaitTimeMean: Number(mean(avgWaitList).toFixed(1)),
        percentile95WaitTimeMean: Number(mean(p95WaitList).toFixed(1)),
        fleetSLAMean: Number(mean(fleetSLAList).toFixed(1)),
        retailSLAMean: Number(mean(retailSLAList).toFixed(1)),
        abandonmentRateMean: Number(mean(abandList).toFixed(1)),
        completedSessionsMean: Math.round(mean(completedList)),
        fleetSLAViolationsMean: Number(mean(slaViolationsList).toFixed(1)),
        revenueProxyMean: Math.round(mean(revList)),
        contributionProxyMean: Math.round(mean(contribList)),
      });
    }

    return summaries;
  }
}
