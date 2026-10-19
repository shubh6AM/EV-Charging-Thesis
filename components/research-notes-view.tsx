'use client';

import React from 'react';
import { RESEARCH_METADATA, ASSUMPTIONS_REGISTER, RESEARCH_SECTIONS, PARAMETER_SOURCES } from '../lib/academic-data';
import { ParameterSourceMetadata, ParameterSourceStatus } from '../lib/types';
import { 
  BookOpen, 
  GraduationCap, 
  Building2, 
  CheckCircle2, 
  FileText, 
  AlertCircle, 
  Layers,
  MapPin,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

interface ResearchNotesViewProps {
  parameterSources?: ParameterSourceMetadata[];
  onUpdateParameterSource?: (id: string, newStatus: ParameterSourceStatus) => void;
}

export function ResearchNotesView({
  parameterSources = PARAMETER_SOURCES,
  onUpdateParameterSource,
}: ResearchNotesViewProps) {
  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-6 shadow-xs">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
                Academic Research Documentation
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {RESEARCH_METADATA.thesisTitle}
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Executive MBA / EMP - MMS Thesis · {RESEARCH_METADATA.institution} · {RESEARCH_METADATA.supervisorText}
            </p>
          </div>

          <div className="text-right text-xs bg-slate-50 border border-slate-200 p-3 rounded">
            <span className="text-slate-400 block text-[10px] font-semibold uppercase">Researcher</span>
            <span className="font-bold text-slate-900 text-sm block">{RESEARCH_METADATA.researcher}</span>
            <span className="text-[11px] text-emerald-700 font-medium">IIM Indore Candidate</span>
          </div>
        </div>
      </div>

      {/* Case Study Context Card */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-slate-800 font-bold text-sm uppercase tracking-wide border-b border-slate-100 pb-2">
          <MapPin className="w-4 h-4 text-red-500" />
          <span>Case Study Station Ground Profile</span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="space-y-2 text-slate-700 leading-relaxed">
            <p>
              <strong>Site Name:</strong> Sai Filling Station (Bharat Petroleum Petrol Pump)
            </p>
            <p>
              <strong>Location:</strong> State Highway Alignment, Gola Gokaran Nath, District Kheri, Uttar Pradesh, India.
            </p>
            <p>
              <strong>Corridor Context:</strong> Serves high-density regional transit between Lakhimpur Kheri, Shahjahanpur, and Sitapur, alongside growing adoption of commercial electric three-wheelers, app-based feeder taxis, and intercity passenger EVs.
            </p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-600 text-[11px] space-y-1.5">
            <span className="font-bold text-slate-800 block text-xs">Spatial & Surveying Notice</span>
            <p>
              The satellite spatial overlay in this simulation uses the authentic Google Maps footprint of Sai Filling Station as a structural reference. Charger counts, electrical power draws, and arrival rates are analytical research parameters unless tagged as verified on-site field measurements.
            </p>
          </div>
        </div>
      </div>

      {/* Research Question & Objectives */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            Core Research Question
          </span>
          <p className="text-xs text-slate-700 leading-relaxed italic bg-slate-50 p-3.5 rounded border border-slate-200/60">
            &ldquo;{RESEARCH_SECTIONS.researchQuestion}&rdquo;
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Study Objectives
          </span>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {RESEARCH_SECTIONS.studyObjectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">·</span>
                <span className="leading-snug">{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Parameter Source Status & Verification Taxonomy (Requirement 5) */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
              Parameter Source & Validation Register (Requirement 5)
            </span>
            <span className="text-[10px] text-slate-500">
              Clear academic distinction between Field Verified, Engineer Verified, Secondary Source, Assumption, Synthetic, and Simulated values.
            </span>
          </div>
          <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
            THESIS TRANSPARENCY
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 text-[10px] uppercase font-semibold bg-slate-50">
                <th className="py-2.5 px-3">Parameter Name</th>
                <th className="py-2.5 px-3">Nominal Model Value</th>
                <th className="py-2.5 px-3">Empirical Source Status</th>
                <th className="py-2.5 px-3">Methodology / Authority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {parameterSources.map((param) => {
                const getBadgeClass = (s: ParameterSourceStatus) => {
                  switch (s) {
                    case 'FIELD VERIFIED':
                      return 'bg-emerald-100 text-emerald-900 border-emerald-300';
                    case 'ENGINEER VERIFIED':
                      return 'bg-blue-100 text-blue-900 border-blue-300';
                    case 'SECONDARY SOURCE':
                      return 'bg-indigo-100 text-indigo-900 border-indigo-300';
                    case 'ASSUMPTION':
                      return 'bg-amber-100 text-amber-900 border-amber-300';
                    case 'SYNTHETIC':
                      return 'bg-orange-100 text-orange-900 border-orange-300';
                    case 'SIMULATED':
                      return 'bg-purple-100 text-purple-900 border-purple-300';
                    default:
                      return 'bg-slate-100 text-slate-700 border-slate-300';
                  }
                };

                return (
                  <tr key={param.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{param.name}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{param.value}</td>
                    <td className="py-2.5 px-3">
                      {onUpdateParameterSource ? (
                        <select
                          value={param.status}
                          onChange={(e) => onUpdateParameterSource(param.id, e.target.value as ParameterSourceStatus)}
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase cursor-pointer ${getBadgeClass(param.status)}`}
                        >
                          <option value="FIELD VERIFIED">FIELD VERIFIED</option>
                          <option value="ENGINEER VERIFIED">ENGINEER VERIFIED</option>
                          <option value="SECONDARY SOURCE">SECONDARY SOURCE</option>
                          <option value="ASSUMPTION">ASSUMPTION</option>
                          <option value="SYNTHETIC">SYNTHETIC</option>
                          <option value="SIMULATED">SIMULATED</option>
                        </select>
                      ) : (
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${getBadgeClass(param.status)}`}>
                          [{param.status}]
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-600">{param.authority}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assumptions Register Table */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Academic Assumptions & Taxonomy Register
          </span>
          <span className="text-[10px] text-slate-400">
            Categorized by Empirical Status
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold bg-slate-50">
                <th className="py-2.5 px-3">Parameter / Dimension</th>
                <th className="py-2.5 px-3">Status Taxonomy</th>
                <th className="py-2.5 px-3">Analytical Details & Value</th>
                <th className="py-2.5 px-3">Source / Benchmark Authority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {ASSUMPTIONS_REGISTER.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{item.parameter}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold bg-slate-100 text-slate-700">
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{item.details}</td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-500 italic">{item.authority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mathematical Formulations */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-800 block border-b border-slate-100 pb-2">
          Operations Research Queuing & Dynamic State Formalism
        </span>

        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1">
            <span className="text-slate-500 font-sans font-bold text-[11px] block">1. Non-Homogeneous Poisson Arrival</span>
            <pre className="text-[11px] text-slate-800 whitespace-pre-wrap">{RESEARCH_SECTIONS.mathematicalModel.arrivalProcess}</pre>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1">
            <span className="text-slate-500 font-sans font-bold text-[11px] block">2. Service & Charging Duration</span>
            <pre className="text-[11px] text-slate-800 whitespace-pre-wrap">{RESEARCH_SECTIONS.mathematicalModel.serviceProcess}</pre>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1">
            <span className="text-slate-500 font-sans font-bold text-[11px] block">3. Queue Reneging & SLA Discipline</span>
            <pre className="text-[11px] text-slate-800 whitespace-pre-wrap">{RESEARCH_SECTIONS.mathematicalModel.queueDiscipline}</pre>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1">
            <span className="text-slate-500 font-sans font-bold text-[11px] block">4. Dynamic Allocation State Heuristic</span>
            <pre className="text-[11px] text-slate-800 whitespace-pre-wrap">{RESEARCH_SECTIONS.mathematicalModel.dynamicAllocationRule}</pre>
          </div>
        </div>
      </div>

      {/* Limitations */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs space-y-2">
        <span className="font-bold text-slate-800 uppercase tracking-wide block">
          Academic Research Limitations & Boundaries
        </span>
        <ul className="space-y-1 text-slate-600 list-disc list-inside">
          {RESEARCH_SECTIONS.limitations.map((lim, idx) => (
            <li key={idx} className="leading-relaxed">{lim}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
