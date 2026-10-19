'use client';

import React, { useState } from 'react';
import { Zap, Lock, Mail, CheckCircle2, ShieldCheck, Info, Sparkles, Building2, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  onSuccess: () => void;
}

export function AuthModal({ onSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('demo@evoperations.in');
  const [password, setPassword] = useState('demo123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Initialization loading state
  const [isInitializing, setIsInitializing] = useState(false);
  const [initStage, setInitStage] = useState(0);

  const initStages = [
    'Initializing Charging Station...',
    'Loading operational environment...',
    'Preparing simulation engine...',
  ];

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    // Accepts demo credentials or standard inputs
    setIsInitializing(true);
    setInitStage(0);

    setTimeout(() => {
      setInitStage(1);
    }, 700);

    setTimeout(() => {
      setInitStage(2);
    }, 1400);

    setTimeout(() => {
      setIsInitializing(false);
      onSuccess();
    }, 2200);
  };

  const handleFillDemo = () => {
    setEmail('demo@evoperations.in');
    setPassword('demo123');
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 font-sans">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden">
        {/* Academic Header Banner */}
        <div className="bg-slate-900 text-white px-6 py-6 border-b border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded bg-emerald-600 flex items-center justify-center shadow-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                  EV OPERATIONS LAB
                </div>
                <div className="text-xs text-slate-300 font-medium">
                  Charging Capacity Allocation Simulator
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-semibold block">
                MBA Thesis
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                IIM Indore
              </span>
            </div>
          </div>
          
          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <span>Case Study: Sai Filling Station (BPCL, Gola Gokaran Nath, Kheri)</span>
          </div>
        </div>

        {/* Content Body */}
        {isInitializing ? (
          <div className="p-8 text-center py-14">
            <div className="w-12 h-12 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            
            <h3 className="text-base font-semibold text-slate-900 mb-2">
              {initStages[initStage]}
            </h3>
            
            <p className="text-xs text-slate-500 mb-6">
              Calibrating stochastic arrival processes & station layout parameters...
            </p>

            {/* Stepper indicators */}
            <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
              {initStages.map((stage, idx) => (
                <div
                  key={stage}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx <= initStage ? 'w-8 bg-emerald-600' : 'w-2 bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Researcher Sign In
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your credentials or click Demo Access below to launch the simulation.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700 flex items-start gap-2">
                <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 text-slate-900"
                    placeholder="name@institution.in"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-xs text-emerald-700 hover:text-emerald-800 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 text-slate-900"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-slate-600 select-none">Remember credentials</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Sign In to Simulator</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Demo Access Card */}
            <div className="mt-5 pt-4 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200/80 rounded p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Demo Access Credentials</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline decoration-emerald-500/50 cursor-pointer"
                  >
                    Auto-Fill
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600">
                  <div>
                    <span className="text-slate-400 block font-sans text-[10px]">Email:</span>
                    <span className="text-slate-800 font-medium">demo@evoperations.in</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans text-[10px]">Password:</span>
                    <span className="text-slate-800 font-medium">demo123</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500">
            Operations Management Simulation · Researcher: Shubham Pandey (IIM Indore)
          </p>
        </div>
      </div>

      {/* Forgot Password Informational Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 border border-slate-200">
            <div className="flex items-center gap-2 text-slate-900 font-bold mb-2">
              <Info className="w-5 h-5 text-emerald-600" />
              <span>Password Recovery</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              This simulation is an academic research model for IIM Indore. You can instantly access all modules using the pre-configured academic demo credentials:
            </p>
            <div className="bg-slate-100 p-3 rounded text-xs font-mono mb-4 text-slate-800">
              Email: <strong>demo@evoperations.in</strong><br />
              Password: <strong>demo123</strong>
            </div>
            <button
              onClick={() => {
                handleFillDemo();
                setShowForgotModal(false);
              }}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded cursor-pointer"
            >
              Apply Demo Credentials & Return
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
