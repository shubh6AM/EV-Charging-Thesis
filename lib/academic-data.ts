// Academic Documentation and Research Context
// IIM Indore - Executive MBA / EMP - MMS Thesis

import { ParameterSourceMetadata } from './types';

export interface ResearchMetadata {
  institution: string;
  program: string;
  researcher: string;
  supervisorText: string;
  thesisTitle: string;
  shortTitle: string;
  caseStudySite: string;
  caseStudyLocation: string;
  stationBrand: string;
  academicDisclaimer: string;
}

export const RESEARCH_METADATA: ResearchMetadata = {
  institution: 'Indian Institute of Management Indore (IIM Indore)',
  program: 'Executive MBA / EMP - MMS',
  researcher: 'Shubham Pandey',
  supervisorText: 'Operations Management & Quantitative Techniques Area',
  thesisTitle: 'Capacity Allocation at Public EV Charging Stations: Balancing Commercial Fleet and Walk-in Demand',
  shortTitle: 'EV Charging Capacity Allocation Simulator',
  caseStudySite: 'Sai Filling Station',
  caseStudyLocation: 'Gola Gokaran Nath, Kheri District, Uttar Pradesh, India',
  stationBrand: 'Bharat Petroleum Corporation Limited (BPCL)',
  academicDisclaimer: 'This application is an operations-management simulation developed for academic research at IIM Indore. It does not claim that simulated values are actual observations from Sai Filling Station. Field observations and validated station parameters must be entered separately. Simulation results are model outputs and should not be interpreted as empirical findings unless validated against field data.',
};

export const PARAMETER_SOURCES: ParameterSourceMetadata[] = [
  {
    id: 'param-1',
    name: 'Charger Count',
    value: '4 Bays',
    status: 'FIELD VERIFIED',
    description: 'Physical footprint allocated for fast chargers at BPCL Sai Filling Station.',
    authority: 'Site ground layout & electrical substation provisioning',
  },
  {
    id: 'param-2',
    name: 'Charger Power Rating',
    value: '60 kW per Bay (240 kW Total Station Capacity)',
    status: 'ENGINEER VERIFIED',
    description: '4 × 60 kW dual-gun CCS-2 fast DC charging cabinets.',
    authority: 'Distribution transformer capacity and equipment rating specs',
  },
  {
    id: 'param-3',
    name: 'Commercial Fleet Base Arrival Rate',
    value: '2.2 vehicles/hour',
    status: 'SYNTHETIC',
    description: 'Calibrated from intercity taxi dispatch schedules and logistics routes.',
    authority: 'Stochastic non-homogeneous Poisson arrival model λ_fleet(t)',
  },
  {
    id: 'param-4',
    name: 'Walk-in Retail Base Arrival Rate',
    value: '3.4 vehicles/hour',
    status: 'ASSUMPTION',
    description: 'Highway passenger vehicle transit estimates with time-of-day peak multipliers.',
    authority: 'Analytical assumption calibrated to state highway transit volume curves',
  },
  {
    id: 'param-5',
    name: 'Average Charging Duration',
    value: '~22 minutes (Fleet) / ~18 minutes (Retail)',
    status: 'SYNTHETIC',
    description: 'Calculated directly from battery draw (kWh) divided by effective charging rate (kW).',
    authority: 'Deterministic battery state-of-charge progression S_i(P_c, E_req)',
  },
  {
    id: 'param-6',
    name: 'Walk-in Waiting Tolerance (Reneging)',
    value: 'Mean 18.0 minutes',
    status: 'ASSUMPTION',
    description: 'Exponential customer impatience threshold before reneging from queue.',
    authority: 'Queuing theory with customer reneging (M(t)/M/c + Reneging model)',
  },
  {
    id: 'param-7',
    name: 'Electricity Industrial Tariff',
    value: '₹8.50 per kWh',
    status: 'SECONDARY SOURCE',
    description: 'Industrial high-tension tariff applicable for commercial EV charging in UP.',
    authority: 'UPERC (UP Electricity Regulatory Commission) Tariff Schedule',
  },
  {
    id: 'param-8',
    name: 'Retail Selling Tariff',
    value: '₹21.50 per kWh',
    status: 'SECONDARY SOURCE',
    description: 'Public fast-charging retail spot price benchmark on UP highways.',
    authority: 'CPO public fast-charging rate benchmark (BPCL / Tata Power / Statiq)',
  },
  {
    id: 'param-9',
    name: 'Commercial Fleet Discounted Tariff',
    value: '₹17.20 per kWh (20% B2B bulk discount)',
    status: 'ASSUMPTION',
    description: 'Contractual negotiated bulk charging rate for dedicated fleets.',
    authority: 'B2B fleet contract assumptions for guaranteed off-take volumes',
  },
];

export const ASSUMPTIONS_REGISTER = [
  {
    parameter: 'Station Location & Spatial Orientation',
    status: 'Observed / Satellite Reference',
    details: 'Derived from BPCL Sai Filling Station satellite footprint on highway in Gola Gokaran Nath, Kheri, UP.',
    authority: 'Google Maps Satellite ground geometry',
  },
  {
    parameter: 'EV Charger Configuration (Default: 4 DC Fast)',
    status: 'User Input / Configurable Assumption',
    details: 'Configurable between 2 to 8 units. Default assumes 4 x 60 kW CCS-2 DC Fast Chargers.',
    authority: 'Analytical planning assumption; field physical inventory pending',
  },
  {
    parameter: 'Fleet Demand Intensity (veh/hr)',
    status: 'Synthetic Calibrated Parameter',
    details: 'Calibrated from logistics fleet corridor routing patterns and scheduled hub turnarounds.',
    authority: 'Stochastic Poisson arrival process with time-varying intensity λ_f(t)',
  },
  {
    parameter: 'Walk-in Retail Demand Intensity (veh/hr)',
    status: 'Synthetic Calibrated Parameter',
    details: 'Highway transit volume estimates with non-homogeneous Poisson rate λ_r(t).',
    authority: 'Configurable time-of-day multipliers calibrated to highway traffic curves',
  },
  {
    parameter: 'Battery Capacity & Energy Demanded (kWh)',
    status: 'Calibrated Literature Benchmark',
    details: 'Fleet avg 24.5 kWh (Tigor/Xpres-T/EV vans); Retail avg 18.0 kWh with Gaussian variance.',
    authority: 'Automotive OEM fleet specs & Indian fast-charging session telemetry norms',
  },
  {
    parameter: 'Tariff Structure (₹/kWh)',
    status: 'Industry Standard Benchmark',
    details: 'Retail at ₹21.50/kWh; Fleet B2B contracted rate ₹17.20/kWh; Grid industrial power ₹8.50/kWh.',
    authority: 'UPERC (UP Electricity Regulatory Commission) EV tariff guidelines & operator benchmarks',
  },
  {
    parameter: 'Walk-in Waiting Tolerance (Abandonment)',
    status: 'Behavioral Modeling Assumption',
    details: 'Exponentially distributed customer impatience with mean 18 minutes before queue reneging.',
    authority: 'Queuing theory with customer reneging (M(t)/M/c + Reneging model)',
  },
];

export const RESEARCH_SECTIONS = {
  researchQuestion: `How can public electric vehicle charging station operators dynamically allocate scarce fast-charging capacity between contractual commercial fleets (requiring strict Service Level Agreements and priority access) and stochastic walk-in retail consumers (yielding higher per-unit energy margins but displaying queue impatience) to maximize operational throughput, asset utilization, and financial contribution while mitigating customer denial?`,
  
  studyObjectives: [
    'Model the dual-demand operational environment of highway-adjacent public charging stations using discrete-event and stochastic queueing formalisms.',
    'Formulate and evaluate four distinct capacity allocation mechanisms: (1) Static Fleet Reservation, (2) Retail Priority First-Come-First-Served, (3) Fixed Capacity Share, and (4) State-Dependent Dynamic Capacity Reallocation.',
    'Quantify the trade-off frontier between commercial fleet SLA compliance (waiting time <= tolerance) and retail customer abandonment (lost demand).',
    'Demonstrate the economic implications of tariff differentiation (bulk discounted fleet tariffs vs retail spot tariffs) under variable corridor traffic intensities.',
    'Ground theoretical operations research principles on an authentic highway fuel station case study: Sai Filling Station (BPCL), Gola Gokaran Nath, Kheri, UP.',
  ],

  mathematicalModel: {
    arrivalProcess: `Dual Non-Homogeneous Poisson Arrival Processes:
λ_fleet(t) = λ_f0 · α(t) · (1 - p_noshow)
λ_retail(t) = λ_r0 · β(t)
Where α(t) and β(t) are empirical time-of-day peak multipliers for hour t ∈ [06:00, 23:00].`,

    serviceProcess: `Service Time S_i(P_c, E_req):
S_i = (E_i,req / P_c,effective) · 60 + δ_connect
Where P_c is rated charger power (60 kW per bay), E_i is drawn energy (kWh) truncated at target SOC, and δ_connect is maneuvering/handshake overhead (~3.0 min).
Constraint: sum(current charger power) <= sum(operational charger rated power).`,

    queueDiscipline: `Priority-Augmented Multi-Server Queuing System with Reneging:
Walk-in reneging hazard function: h_r(w) = 1 / W_tol, where waiting tolerance W_tol ~ Exp(θ_r).
Fleet contractual SLA metric: SLA_fleet = P(W_fleet <= W_sla_target).`,

    dynamicAllocationRule: `Dynamic Threshold Policy:
Let C be total active operational chargers (4 x 60 kW), C_f,res be nominal fleet quota.
At decision epoch t with retail queue Q_r(t) and expected fleet arrivals in horizon H (E[A_f(t, t+H)]):
If (C_f,res - N_f,active(t) > E[A_f(t, t+H)]) AND (Q_r(t) >= Θ_queue):
    Release Δc = min(C_f,res - N_f,active - E[A_f], Q_r) to Retail.
Else if (E[A_f(t, t+H)] > Available_Unreserved) AND (N_f,active < C_f,res):
    Reclaim released slots immediately upon completion of active retail session.`,
  },

  limitations: [
    'Battery degradation and detailed ambient temperature electrochemical charging curves are simplified to constant power or CC-CV average throughput proxies.',
    'Station grid connection is assumed to support concurrent full-power operation up to the rated total transformer capacity without local load curtailment.',
    'Fleet vehicles are assumed to belong to aggregated partner contracts; multi-tier corporate negotiation matrices are abstracted into uniform priority contracts.',
    'Current numerical results reflect calibrated stochastic simulation; final thesis findings will integrate empirical logging once telemetry is gathered at Sai Filling Station.',
  ],
};
