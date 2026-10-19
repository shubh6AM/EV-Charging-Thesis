'use client';

import React from 'react';
import { User, GraduationCap, Building2, BookOpen, ShieldCheck, X } from 'lucide-react';
import { RESEARCH_METADATA } from '../../lib/academic-data';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
}

export function ProfileModal({
  isOpen,
  onClose,
  onOpenSettings,
  onOpenAbout,
}: ProfileModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 font-sans backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-lg shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-white text-base">
              SP
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {RESEARCH_METADATA.researcher}
              </h3>
              <p className="text-xs text-slate-400">
                Researcher / Simulation User
              </p>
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
            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 border border-slate-200/80 rounded">
              <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Academic Program</span>
                <span className="font-semibold text-slate-900">{RESEARCH_METADATA.program}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 border border-slate-200/80 rounded">
              <Building2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Academic Institution</span>
                <span className="font-semibold text-slate-900">{RESEARCH_METADATA.institution}</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 border border-slate-200/80 rounded">
              <BookOpen className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Thesis Research Topic</span>
                <span className="font-semibold text-slate-900 leading-snug block">
                  &ldquo;{RESEARCH_METADATA.thesisTitle}&rdquo;
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 border border-slate-200/80 rounded">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Case Study Station</span>
                <span className="font-semibold text-slate-900">
                  {RESEARCH_METADATA.caseStudySite} ({RESEARCH_METADATA.stationBrand})
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {RESEARCH_METADATA.caseStudyLocation}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded text-center cursor-pointer"
            >
              Simulation Settings
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenAbout();
              }}
              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded text-center cursor-pointer"
            >
              About Research
            </button>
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
