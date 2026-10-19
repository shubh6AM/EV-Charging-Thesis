'use client';

import React from 'react';
import { RESEARCH_METADATA } from '../lib/academic-data';
import { Info, Building2, GraduationCap, BookOpen, ShieldCheck, X } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-emerald-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-semibold block">
                Academic Research Project
              </span>
              <h3 className="text-base font-bold text-white">
                About the Research & Simulator
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs">
          <div className="space-y-3">
            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Application Title</span>
              <h4 className="text-sm font-bold text-slate-900">
                EV Operations Lab · Charging Capacity Allocation Simulator
              </h4>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Researcher:</span>
                <span className="font-bold text-slate-900">{RESEARCH_METADATA.researcher}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Academic Program:</span>
                <span className="font-semibold text-slate-800">{RESEARCH_METADATA.program}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Institution:</span>
                <span className="font-semibold text-slate-800">{RESEARCH_METADATA.institution}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Research Area:</span>
                <span className="font-semibold text-slate-800">Operations Management & Quantitative Methods</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Research Thesis Topic</span>
              <p className="text-xs font-semibold text-slate-900 leading-snug bg-emerald-50/50 p-2.5 rounded border border-emerald-200/60">
                &ldquo;{RESEARCH_METADATA.thesisTitle}&rdquo;
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Case Study Site</span>
              <p className="text-xs text-slate-700">
                <strong>{RESEARCH_METADATA.caseStudySite}</strong> ({RESEARCH_METADATA.stationBrand})<br />
                {RESEARCH_METADATA.caseStudyLocation}
              </p>
            </div>

            {/* Academic Integrity Disclaimer */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded text-[11px] text-amber-900 leading-relaxed space-y-1">
              <span className="font-bold uppercase tracking-wide block text-[10px] text-amber-950">
                Academic Integrity & Data Source Disclaimer
              </span>
              <p>
                {RESEARCH_METADATA.academicDisclaimer}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
