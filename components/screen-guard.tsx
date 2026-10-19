'use client';

import React, { useEffect, useState } from 'react';
import { Monitor, AlertTriangle } from 'lucide-react';

export function ScreenGuard({ children }: { children: React.ReactNode }) {
  const [isTooNarrow, setIsTooNarrow] = useState(false);
  const [windowWidth, setWindowWidth] = useState(1440);

  useEffect(() => {
    const checkWidth = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsTooNarrow(width < 1100);
    };

    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  if (isTooNarrow) {
    return (
      <div className="fixed inset-0 z-[9999] bg-slate-900 text-white flex flex-col items-center justify-center p-8 text-center font-sans">
        <div className="max-w-md bg-slate-800/90 border border-slate-700 p-8 rounded-lg shadow-2xl flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-6">
            <Monitor className="w-8 h-8 text-amber-400" />
          </div>
          
          <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase mb-2">
            Screen Resolution Warning
          </span>
          
          <h1 className="text-2xl font-bold tracking-tight text-white mb-3">
            Desktop / Laptop Required
          </h1>
          
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            EV Charging Operations Simulator is optimized for laptop and desktop screens (minimum width: 1100px).
          </p>

          <p className="text-slate-400 text-xs leading-relaxed mb-6">
            Please open this simulation on a larger screen (1366x768, 1440x900, or 1920x1080) for the complete operational interface, station map, and analytics suite.
          </p>

          <div className="w-full bg-slate-900/80 border border-slate-700/60 rounded px-4 py-2.5 text-xs text-slate-400 flex items-center justify-between">
            <span>Current Viewport Width:</span>
            <span className="font-mono font-medium text-amber-300">{windowWidth}px</span>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700/60 w-full text-[11px] text-slate-400">
            Academic Operations Research · IIM Indore MBA Thesis
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
