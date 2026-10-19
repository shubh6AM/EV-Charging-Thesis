'use client';

import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  FastForward, 
  Maximize2, 
  Minimize2, 
  ArrowLeft, 
  LogOut, 
  User, 
  ChevronDown, 
  Settings, 
  Info, 
  Building2, 
  Sparkles, 
  SlidersHorizontal 
} from 'lucide-react';
import { RESEARCH_METADATA } from '../lib/academic-data';
import { DataMode } from '../lib/types';

interface HeaderProps {
  currentSimMinute: number;
  day: number;
  isRunning: boolean;
  speedMultiplier: number;
  dataMode?: DataMode;
  onChangeDataMode?: (mode: DataMode) => void;
  onTogglePlay: () => void;
  onSetSpeed: (speed: number) => void;
  onReset: () => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onOpenAbout: () => void;
  formatTime: (min?: number) => string;
  activeTab: string;
  onNavigateHome: () => void;
}

export function Header({
  currentSimMinute,
  day,
  isRunning,
  speedMultiplier,
  dataMode = 'SYNTHETIC DEMO',
  onChangeDataMode,
  onTogglePlay,
  onSetSpeed,
  onReset,
  onSignOut,
  onOpenSettings,
  onOpenProfile,
  onOpenAbout,
  formatTime,
  activeTab,
  onNavigateHome,
}: HeaderProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [showDataModeMenu, setShowDataModeMenu] = useState(false);

  // Monitor browser fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        setIsFullscreen(true);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {
          setIsFullscreen(false);
        });
      }
      setIsFullscreen(false);
    }
  };

  const getDataModeBadgeStyle = (mode: DataMode) => {
    switch (mode) {
      case 'FIELD DATA':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'FIELD + SIMULATION':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'RESEARCH EXPERIMENT':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'SYNTHETIC DEMO':
      default:
        return 'bg-amber-100/90 text-amber-900 border-amber-300';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-5 flex items-center justify-between font-sans select-none z-30 shrink-0">
      {/* Left: Branding & Case Study Anchor */}
      <div className="flex items-center gap-4">
        {isFullscreen && activeTab !== 'dashboard' && (
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            EV
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-slate-900">
                EV OPERATIONS LAB
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-xs font-semibold text-slate-700">
                Public Charging Capacity Allocation Simulator
              </span>
              {/* Persistent Header Data Mode Badge (Requirement 4) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDataModeMenu(!showDataModeMenu)}
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all hover:opacity-90 ${getDataModeBadgeStyle(dataMode)}`}
                  title="Click to switch empirical data mode"
                >
                  <span>DATA MODE: {dataMode}</span>
                  <ChevronDown className="w-2.5 h-2.5 opacity-70" />
                </button>

                {showDataModeMenu && (
                  <div className="absolute left-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-lg shadow-xl py-1.5 z-50 text-xs">
                    <div className="px-3 py-1 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400">
                      Select Data Mode
                    </div>
                    {(['SYNTHETIC DEMO', 'FIELD DATA', 'FIELD + SIMULATION', 'RESEARCH EXPERIMENT'] as DataMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          onChangeDataMode?.(mode);
                          setShowDataModeMenu(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                          dataMode === mode ? 'font-bold text-slate-900 bg-slate-50' : 'text-slate-600'
                        }`}
                      >
                        <span className="font-mono text-[10px]">{mode}</span>
                        {dataMode === mode && <span className="text-emerald-600 text-xs font-bold">✓</span>}
                      </button>
                    ))}
                    <div className="px-3 py-1.5 mt-1 border-t border-slate-100 text-[10px] text-slate-400 leading-tight">
                      Synthetic values are strictly segregated from verified field observations.
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1 text-slate-600 font-medium">
                <Building2 className="w-3 h-3 text-slate-400" />
                Case Study: Sai Filling Station (BPCL, Gola Gokaran Nath, Kheri, UP)
              </span>
              <span className="text-slate-300">·</span>
              <span className="flex items-center gap-1 text-emerald-700 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                Simulation Online
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Center: Central Simulation Clock & Controls */}
      <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 rounded px-3 py-1.5">
        {/* Clock & Day Counter */}
        <div className="flex items-center gap-2.5 pr-3 border-r border-slate-200">
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-semibold leading-none">
              Sim Day {day < 10 ? `0${day}` : day}
            </span>
            <span className="text-base font-bold font-mono text-slate-900 tracking-tight leading-tight">
              {formatTime(currentSimMinute)}
            </span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onTogglePlay}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
            title={isRunning ? 'Pause Simulation' : 'Start / Resume Simulation'}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start</span>
              </>
            )}
          </button>

          {/* Speed Selector Buttons */}
          <div className="flex items-center bg-white border border-slate-200 rounded p-0.5 text-xs">
            {[1, 2, 5, 10].map((s) => (
              <button
                key={s}
                onClick={() => onSetSpeed(s)}
                className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                  speedMultiplier === s
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Reset */}
          <button
            onClick={onReset}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white rounded border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
            title="Reset Simulation to 06:00 AM"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Fullscreen, Researcher Profile & Sign Out */}
      <div className="flex items-center gap-2.5">
        {/* Fullscreen Button */}
        <button
          onClick={toggleFullscreen}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded cursor-pointer transition-colors border border-slate-200/60"
          title="Toggle Full Screen Mode"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Exit Full Screen</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Enter Full Screen</span>
            </>
          )}
        </button>

        {/* User Account Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded hover:bg-slate-100 transition-colors cursor-pointer text-left"
          >
            <div className="w-7 h-7 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
              SP
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block leading-tight">
                Shubham Pandey
              </span>
              <span className="text-[10px] text-slate-500 block leading-tight">
                Researcher · IIM Indore
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Dropdown Menu */}
          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-xl py-1.5 z-40 text-xs">
              <div className="px-3.5 py-2 border-b border-slate-100">
                <span className="font-semibold text-slate-900 block">Shubham Pandey</span>
                <span className="text-[11px] text-slate-500">Executive MBA / EMP - MMS</span>
                <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">IIM Indore Thesis Case</span>
              </div>

              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  onOpenProfile();
                }}
                className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Profile & Thesis Info</span>
              </button>

              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  onOpenSettings();
                }}
                className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <span>Simulation Settings</span>
              </button>

              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  onOpenAbout();
                }}
                className="w-full px-3.5 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>About Research</span>
              </button>

              <div className="border-t border-slate-100 my-1" />

              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  setShowSignOutConfirm(true);
                }}
                className="w-full px-3.5 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer font-semibold"
              >
                <LogOut className="w-3.5 h-3.5 text-red-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      {showSignOutConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 border border-slate-200">
            <h4 className="text-base font-bold text-slate-900 mb-2">
              Confirm Sign Out
            </h4>
            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Are you sure you want to sign out? Your current simulation state will be saved in local session memory.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setShowSignOutConfirm(false)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowSignOutConfirm(false);
                  onSignOut();
                }}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
