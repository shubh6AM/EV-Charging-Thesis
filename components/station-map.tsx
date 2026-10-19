'use client';

import React, { useState, useRef } from 'react';
import { 
  Charger, 
  Vehicle, 
  QueueItem, 
  SimulationConfig 
} from '../lib/types';
import { STATION_COORDINATES } from '../lib/simulation-engine';
import { 
  Zap, 
  Layers, 
  Maximize2, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  AlertTriangle, 
  Info, 
  Car, 
  Truck, 
  ShieldCheck, 
  Activity,
  Compass,
  MapPin,
  ExternalLink
} from 'lucide-react';

interface StationMapProps {
  chargers: Charger[];
  vehicles: Vehicle[];
  queue: QueueItem[];
  config: SimulationConfig;
  currentSimMinute: number;
  onSelectCharger: (charger: Charger) => void;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onToggleChargerFault: (chargerId: string) => void;
  isDetailedView?: boolean;
}

export function StationMap({
  chargers,
  vehicles,
  queue,
  config,
  currentSimMinute,
  onSelectCharger,
  onSelectVehicle,
  onToggleChargerFault,
  isDetailedView = false,
}: StationMapProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Map layer toggles
  const [layerSatellite, setLayerSatellite] = useState(true);
  const [layerOverlay, setLayerOverlay] = useState(true);
  const [layerTraffic, setLayerTraffic] = useState(true);
  const [layerChargers, setLayerChargers] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const resetView = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const renderVehicleSVG = (vehicle: Vehicle) => {
    const isFleet = vehicle.userType === 'fleet';
    const isTaxi = vehicle.category === 'taxi';
    const isVan = vehicle.category === 'delivery_van';
    const isE3W = vehicle.category === 'e3w';
    const isSUV = vehicle.category === 'private_suv';

    // Width and height of top-down vehicle
    let width = 24;
    let height = 48;
    let bodyColor = isFleet ? '#2563eb' : '#059669'; // blue for fleet, emerald for retail
    if (isTaxi) bodyColor = '#d97706'; // commercial taxi yellow/amber
    if (isVan) {
      width = 28;
      height = 56;
      bodyColor = '#1d4ed8';
    }
    if (isE3W) {
      width = 20;
      height = 36;
      bodyColor = '#0284c7';
    }
    if (isSUV) {
      width = 26;
      height = 52;
      bodyColor = '#0f766e';
    }

    return (
      <g
        key={vehicle.id}
        transform={`translate(${vehicle.x - width / 2}, ${vehicle.y - height / 2})`}
        onClick={(e) => {
          e.stopPropagation();
          onSelectVehicle(vehicle);
        }}
        className="cursor-pointer group"
      >
        {/* Soft shadow */}
        <rect
          x={2}
          y={4}
          width={width}
          height={height}
          rx={isVan ? 4 : 7}
          fill="rgba(0,0,0,0.35)"
        />

        {/* Vehicle Body Chassis */}
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          rx={isVan ? 4 : 7}
          fill={bodyColor}
          stroke="#ffffff"
          strokeWidth="1.5"
        />

        {/* Windshield front */}
        <path
          d={`M 3 ${height * 0.25} L ${width - 3} ${height * 0.25} L ${width - 4} ${height * 0.38} L 4 ${height * 0.38} Z`}
          fill="#0f172a"
          opacity="0.85"
        />

        {/* Rear window */}
        <path
          d={`M 4 ${height * 0.72} L ${width - 4} ${height * 0.72} L ${width - 3} ${height * 0.82} L 3 ${height * 0.82} Z`}
          fill="#0f172a"
          opacity="0.85"
        />

        {/* Roof / Cabin Indicator */}
        <rect
          x={4}
          y={height * 0.40}
          width={width - 8}
          height={height * 0.30}
          rx="2"
          fill="#ffffff"
          opacity="0.3"
        />

        {/* Headlights */}
        <circle cx={4} cy={3} r={1.5} fill="#fef08a" />
        <circle cx={width - 4} cy={3} r={1.5} fill="#fef08a" />

        {/* Tail lights */}
        <circle cx={4} cy={height - 2} r={1.5} fill="#ef4444" />
        <circle cx={width - 4} cy={height - 2} r={1.5} fill="#ef4444" />

        {/* Vehicle ID Tag */}
        <text
          x={width / 2}
          y={-6}
          textAnchor="middle"
          fill="#ffffff"
          fontSize="9"
          fontWeight="bold"
          className="filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] select-none pointer-events-none"
        >
          {vehicle.id}
        </text>

        {/* State SOC Badge */}
        {vehicle.state === 'charging' && (
          <g transform={`translate(${width / 2 - 14}, ${height + 4})`}>
            <rect
              x={0}
              y={0}
              width={28}
              height={12}
              rx={2}
              fill="#065f46"
              stroke="#10b981"
              strokeWidth="1"
            />
            <text
              x={14}
              y={9}
              textAnchor="middle"
              fill="#a7f3d0"
              fontSize="8"
              fontWeight="bold"
              className="font-mono"
            >
              {Math.round(vehicle.currentSOC)}%
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden select-none border border-slate-200/80 rounded-lg shadow-sm flex flex-col">
      {/* Top Map Action Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        {/* Left Ground Context Pill */}
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded px-3 py-1.5 shadow-lg pointer-events-auto flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-white tracking-tight">
              Bharat Petroleum Petrol Pump · Sai Filling Station
            </span>
          </div>
          <span className="text-slate-500">|</span>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-red-400" />
            <span>Gola Gokaran Nath, Kheri, UP (State Highway)</span>
          </div>
        </div>

        {/* Right Layer & Navigation Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Layer toggles: FIELD MAP / SIMULATION LAYOUT / TRAFFIC */}
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded p-1 shadow-lg flex items-center gap-1 text-xs">
            <button
              onClick={() => setLayerSatellite(!layerSatellite)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                layerSatellite ? 'bg-emerald-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle Field Ground Reference Layer"
            >
              FIELD MAP
            </button>
            <button
              onClick={() => setLayerOverlay(!layerOverlay)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                layerOverlay ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle Simulation Layout & Infrastructure"
            >
              SIMULATION LAYOUT
            </button>
            <button
              onClick={() => setLayerTraffic(!layerTraffic)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                layerTraffic ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Toggle Traffic Circulation & Queue Lanes"
            >
              TRAFFIC
            </button>
          </div>

          {/* Zoom controls */}
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded p-1 shadow-lg flex items-center gap-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={resetView}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded cursor-pointer"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SVG Canvas Area */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`w-full h-full relative ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <svg
          viewBox="0 0 1050 620"
          className="w-full h-full transition-transform duration-75 ease-out"
          style={{
            transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            {/* Pattern for surrounding farmland/soil */}
            <pattern id="farmlandPattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="#2d3728" />
              <line x1="0" y1="10" x2="40" y2="10" stroke="#252f21" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="0" y1="30" x2="40" y2="30" stroke="#252f21" strokeWidth="2" strokeDasharray="5,5" />
            </pattern>

            {/* Pattern for station concrete forecourt */}
            <pattern id="concreteForecourt" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" fill="#334155" />
              <line x1="0" y1="0" x2="20" y2="20" stroke="#3b4a60" strokeWidth="0.5" />
            </pattern>

            {/* Linear gradient for highway */}
            <linearGradient id="highwayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* Pulse glow for active charger */}
            <filter id="chargerGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* LAYER 1: SATELLITE BASE & TERRAIN */}
          {layerSatellite && (
            <g id="satelliteBase">
              {/* Outer agricultural & roadside land */}
              <rect x="0" y="0" width="1050" height="620" fill="url(#farmlandPattern)" />

              {/* Surrounding tree clusters */}
              <circle cx="90" cy="530" r="32" fill="#1e3a1f" opacity="0.8" />
              <circle cx="140" cy="550" r="28" fill="#19331a" opacity="0.8" />
              <circle cx="360" cy="560" r="26" fill="#1b361c" opacity="0.8" />
              <circle cx="980" cy="110" r="38" fill="#1e3a1f" opacity="0.8" />
              <circle cx="930" cy="70" r="30" fill="#203d21" opacity="0.8" />

              {/* State Highway Roadway Running at Bottom */}
              <rect x="0" y="500" width="1050" height="120" fill="url(#highwayGrad)" />
              {/* Center dashed dividing line */}
              <line x1="0" y1="560" x2="1050" y2="560" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="16,16" />
              {/* Road shoulders */}
              <line x1="0" y1="505" x2="1050" y2="505" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="8,8" opacity="0.7" />

              {/* Highway Label */}
              <text x="70" y="585" fill="#94a3b8" fontSize="11" fontWeight="bold" letterSpacing="1">
                STATE HIGHWAY · GOLA GOKARAN NATH CORRIDOR
              </text>
            </g>
          )}

          {/* LAYER 2: SAI FILLING STATION PLOT & CONCRETE APRON */}
          <g id="stationPlot">
            {/* Deceleration entrance curb & apron */}
            <path
              d="M 30 500 L 80 430 L 180 340 L 460 300 L 910 300 L 980 430 L 1020 500 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="2"
            />

            {/* Inner Tarmac / Concrete Forecourt */}
            <polygon
              points="150,390 190,260 490,140 880,140 940,260 920,440 220,440"
              fill="url(#concreteForecourt)"
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Painted Circulation Arrow */}
            <path
              d="M 90 410 Q 150 330 240 320"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2"
              strokeDasharray="6,4"
              opacity="0.6"
            />
            <polygon points="245,320 235,315 235,325" fill="#e2e8f0" opacity="0.8" />
          </g>

          {/* LAYER 3: INFRASTRUCTURE STRUCTURES */}
          {layerOverlay && (
            <g id="infrastructure">
              {/* Bharat Petroleum Petrol Pump Fuel Canopy */}
              <g transform={`translate(${STATION_COORDINATES.petrolCanopy.x}, ${STATION_COORDINATES.petrolCanopy.y})`}>
                {/* Ground shadow */}
                <rect x="6" y="8" width="370" height="95" rx="4" fill="rgba(0,0,0,0.5)" />
                {/* Canopy Roof - Signature BPCL Blue & Yellow Trim */}
                <rect
                  x="0"
                  y="0"
                  width="370"
                  height="95"
                  rx="4"
                  fill="#0284c7"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                />
                {/* Yellow center stripe */}
                <rect x="0" y="42" width="370" height="12" fill="#fbbf24" />
                {/* BPCL Label */}
                <text
                  x="185"
                  y="28"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="900"
                  letterSpacing="1.5"
                >
                  BHARAT PETROLEUM · SAI FILLING STATION
                </text>
                <text
                  x="185"
                  y="72"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9"
                  fontWeight="bold"
                  opacity="0.85"
                >
                  FUEL FORECOURT & CONVENTIONAL DISPENSERS
                </text>
                {/* 4 Fuel Dispenser Island Pillars */}
                <rect x="50" y="82" width="22" height="6" fill="#f8fafc" />
                <rect x="140" y="82" width="22" height="6" fill="#f8fafc" />
                <rect x="220" y="82" width="22" height="6" fill="#f8fafc" />
                <rect x="300" y="82" width="22" height="6" fill="#f8fafc" />
              </g>

              {/* Administrative Building & Driver Waiting Lounge */}
              <g transform={`translate(${STATION_COORDINATES.adminBuilding.x}, ${STATION_COORDINATES.adminBuilding.y})`}>
                <rect x="4" y="6" width="90" height="105" rx="3" fill="rgba(0,0,0,0.45)" />
                <rect
                  x="0"
                  y="0"
                  width="90"
                  height="105"
                  rx="3"
                  fill="#475569"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
                <rect x="8" y="12" width="74" height="20" fill="#334155" rx="2" />
                <text
                  x="45"
                  y="26"
                  textAnchor="middle"
                  fill="#f1f5f9"
                  fontSize="8"
                  fontWeight="bold"
                >
                  STATION OFFICE
                </text>
                <text
                  x="45"
                  y="60"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="7.5"
                  fontWeight="medium"
                >
                  WAITING LOUNGE
                </text>
                <text
                  x="45"
                  y="75"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="7"
                >
                  & CONVENIENCE
                </text>
              </g>

              {/* Dedicated EV Charging Zone Canopy / Marking */}
              <g id="evChargingZone">
                <rect
                  x="500"
                  y="140"
                  width="370"
                  height="130"
                  rx="4"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="6,4"
                  opacity="0.8"
                />
                <rect x="510" y="145" width="135" height="16" rx="2" fill="#064e3b" />
                <text x="516" y="157" fill="#6ee7b7" fontSize="8.5" fontWeight="bold">
                  ⚡ DEDICATED EV CHARGING ZONE
                </text>
              </g>

              {/* Staging / Queue Holding Bay Area */}
              <g id="queueHoldingZone">
                <rect
                  x="200"
                  y="280"
                  width="250"
                  height="75"
                  rx="4"
                  fill="#1e293b"
                  stroke="#e2e8f0"
                  strokeWidth="1.5"
                  strokeDasharray="4,4"
                  opacity="0.7"
                />
                <text x="210" y="300" fill="#cbd5e1" fontSize="9" fontWeight="bold">
                  QUEUE STAGING AREA (SLOTS 1–5)
                </text>
                {/* Demarcated Queue Slot Lines */}
                {STATION_COORDINATES.queueSlots.map((slot, i) => (
                  <g key={i} transform={`translate(${slot.x - 16}, ${slot.y - 25})`}>
                    <rect
                      x="0"
                      y="0"
                      width="32"
                      height="50"
                      rx="2"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="1"
                    />
                    <text
                      x="16"
                      y="44"
                      textAnchor="middle"
                      fill="#64748b"
                      fontSize="8"
                      fontWeight="bold"
                    >
                      #{i + 1}
                    </text>
                  </g>
                ))}
              </g>
            </g>
          )}

          {/* LAYER 4: CHARGER HARDWARE & BAYS */}
          {layerChargers && (
            <g id="chargers">
              {chargers.map((charger, idx) => {
                const bay = STATION_COORDINATES.chargerBays[idx] || {
                  x: 550 + idx * 85,
                  y: 220,
                  chargerBoxX: 550 + idx * 85,
                  chargerBoxY: 175,
                };

                const isAvailable = charger.status === 'available';
                const isOccupiedFleet = charger.status === 'occupied_fleet';
                const isOccupiedRetail = charger.status === 'occupied_retail';
                const isFault = charger.status === 'fault';
                const isReserved = charger.status === 'reserved';

                let statusColor = '#10b981'; // Green = Available
                if (isOccupiedFleet) statusColor = '#2563eb'; // Blue = Fleet
                if (isOccupiedRetail) statusColor = '#f59e0b'; // Amber = Retail
                if (isFault) statusColor = '#ef4444'; // Red = Fault
                if (isReserved) statusColor = '#8b5cf6'; // Purple = Reserved

                return (
                  <g
                    key={charger.id}
                    className="cursor-pointer group"
                    onClick={() => onSelectCharger(charger)}
                  >
                    {/* Parking Bay outline */}
                    <rect
                      x={bay.x - 30}
                      y={bay.y - 35}
                      width="60"
                      height="70"
                      rx="3"
                      fill={isAvailable ? 'rgba(16, 185, 129, 0.08)' : 'rgba(30, 41, 59, 0.6)'}
                      stroke={statusColor}
                      strokeWidth={isAvailable ? '1.5' : '2'}
                      strokeDasharray={isAvailable ? '4,3' : 'none'}
                    />

                    {/* EV Road Surface Marking Symbol */}
                    <g transform={`translate(${bay.x - 8}, ${bay.y - 20})`} opacity="0.4">
                      <Zap className="w-4 h-4 text-white" />
                    </g>

                    {/* Charger Cabinet Hardware Kiosk (Top of bay) */}
                    <g transform={`translate(${bay.chargerBoxX - 16}, ${bay.chargerBoxY - 14})`}>
                      {/* Shadow */}
                      <rect x="2" y="3" width="32" height="24" rx="3" fill="rgba(0,0,0,0.6)" />
                      {/* Body */}
                      <rect
                        x="0"
                        y="0"
                        width="32"
                        height="24"
                        rx="3"
                        fill="#0f172a"
                        stroke={statusColor}
                        strokeWidth="2"
                        filter={isOccupiedFleet || isOccupiedRetail ? 'url(#chargerGlow)' : 'none'}
                      />
                      {/* LED Status Bar */}
                      <rect x="4" y="4" width="24" height="4" rx="1" fill={statusColor} />
                      {/* Text */}
                      <text
                        x="16"
                        y="17"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="8.5"
                        fontWeight="bold"
                        className="font-mono"
                      >
                        {charger.id}
                      </text>
                    </g>

                    {/* Visual Charging Cable to Vehicle when active */}
                    {(isOccupiedFleet || isOccupiedRetail) && (
                      <path
                        d={`M ${bay.chargerBoxX} ${bay.chargerBoxY + 10} Q ${bay.chargerBoxX + 8} ${bay.y - 10} ${bay.x} ${bay.y - 2}`}
                        fill="none"
                        stroke={statusColor}
                        strokeWidth="2.5"
                        strokeDasharray="4,2"
                        className="animate-pulse"
                      />
                    )}

                    {/* Bay Label & Reservation badge */}
                    <text
                      x={bay.x}
                      y={bay.y + 46}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="8.5"
                      fontWeight="bold"
                    >
                      BAY {idx + 1}
                    </text>

                    {charger.reservedFor && isAvailable && (
                      <text
                        x={bay.x}
                        y={bay.y + 57}
                        textAnchor="middle"
                        fill="#38bdf8"
                        fontSize="7"
                        fontWeight="bold"
                      >
                        [{charger.reservedFor.toUpperCase()} RES]
                      </text>
                    )}

                    {/* Status Pill on Bay */}
                    <text
                      x={bay.x}
                      y={bay.y - 39}
                      textAnchor="middle"
                      fill={statusColor}
                      fontSize="8"
                      fontWeight="bold"
                    >
                      {charger.status.toUpperCase().replace('_', ' ')}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* LAYER 5: ANIMATED VEHICLES (Active, Queued, Charging, Departing) */}
          <g id="vehicles">
            {vehicles.map((v) => renderVehicleSVG(v))}
          </g>

          {/* Compass Rose & Spatial Scale */}
          <g transform="translate(980, 50)">
            <circle cx="0" cy="0" r="18" fill="rgba(15, 23, 42, 0.85)" stroke="#64748b" strokeWidth="1" />
            <polygon points="0,-14 4,-2 0,-5 -4,-2" fill="#ef4444" />
            <polygon points="0,14 4,2 0,5 -4,2" fill="#94a3b8" />
            <text x="0" y="-17" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="bold">N</text>
          </g>
        </svg>

        {/* Floating Quick Legend (Bottom-Left) */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded px-3 py-2 text-xs shadow-lg text-slate-300 flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            <span className="text-[11px]">Fleet Vehicle</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            <span className="text-[11px]">Retail Vehicle</span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            <span className="text-[11px]">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
            <span className="text-[11px]">Fleet Charging</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
            <span className="text-[11px]">Retail Charging</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" />
            <span className="text-[11px]">Fault</span>
          </div>
        </div>

        {/* Spatial Integrity Notice (Bottom-Right) per Requirement 6 */}
        <div className="absolute bottom-3 right-3 max-w-lg bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded px-3 py-1.5 text-[10px] text-slate-300 shadow-lg leading-tight flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            <strong className="text-emerald-400 font-semibold">Simulation Layout</strong> — Physical dimensions and bay positions are approximate unless field verified.
          </span>
        </div>
      </div>
    </div>
  );
}
