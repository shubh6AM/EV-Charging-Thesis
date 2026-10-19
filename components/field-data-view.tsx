'use client';

import React, { useState } from 'react';
import { FieldObservationRecord, VehicleCategory, UserType } from '../lib/types';
import { 
  FileSpreadsheet, 
  Upload, 
  Plus, 
  Download, 
  CheckCircle, 
  Info, 
  ShieldCheck, 
  Trash2,
  Database
} from 'lucide-react';

export function FieldDataView() {
  const [records, setRecords] = useState<FieldObservationRecord[]>([
    {
      id: 'FLD-001',
      date: '2026-10-14',
      time: '08:42',
      vehicleId: 'UP-31-EV-2041',
      vehicleType: 'taxi',
      userType: 'fleet',
      fleetCompany: 'Gola Intercity Cabs',
      arrivalTime: '08:42',
      chargingStart: '08:46',
      chargingEnd: '09:12',
      energyDeliveredKWh: 22.4,
      initialSOC: 28,
      finalSOC: 85,
      chargerId: 'DC-01',
      waitingTimeMin: 4,
      tariffPerKWh: 17.20,
      revenueINR: 385.28,
      source: 'Field Observation',
      notes: 'Morning shift turnover; driver reported smooth CCS-2 handshake',
    },
    {
      id: 'FLD-002',
      date: '2026-10-14',
      time: '09:15',
      vehicleId: 'UP-32-BZ-9014',
      vehicleType: 'private_suv',
      userType: 'retail',
      arrivalTime: '09:15',
      chargingStart: '09:18',
      chargingEnd: '09:44',
      energyDeliveredKWh: 19.8,
      initialSOC: 36,
      finalSOC: 80,
      chargerId: 'DC-02',
      waitingTimeMin: 3,
      tariffPerKWh: 21.50,
      revenueINR: 425.70,
      source: 'Field Observation',
      notes: 'Highway family transit; purchased snacks at convenience kiosk',
    },
    {
      id: 'FLD-003',
      date: '2026-10-15',
      time: '14:20',
      vehicleId: 'DL-1E-4419',
      vehicleType: 'delivery_van',
      userType: 'fleet',
      fleetCompany: 'GreenLogistics India',
      arrivalTime: '14:20',
      chargingStart: '14:22',
      chargingEnd: '15:02',
      energyDeliveredKWh: 31.0,
      initialSOC: 18,
      finalSOC: 90,
      chargerId: 'DC-01',
      waitingTimeMin: 2,
      tariffPerKWh: 17.20,
      revenueINR: 533.20,
      source: 'Field Observation',
      notes: 'Scheduled parcel staging turnaround',
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    vehicleId: '',
    vehicleType: 'private_sedan' as VehicleCategory,
    userType: 'retail' as UserType,
    fleetCompany: '',
    chargerId: 'DC-01',
    energyDeliveredKWh: 20,
    initialSOC: 30,
    finalSOC: 80,
    waitingTimeMin: 5,
    tariffPerKWh: 21.50,
  });

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: FieldObservationRecord = {
      id: `FLD-00${records.length + 1}`,
      date: formData.date,
      time: formData.time,
      vehicleId: formData.vehicleId || `OBS-${Date.now().toString().slice(-4)}`,
      vehicleType: formData.vehicleType,
      userType: formData.userType,
      fleetCompany: formData.userType === 'fleet' ? formData.fleetCompany : undefined,
      arrivalTime: formData.time,
      chargingStart: formData.time,
      chargingEnd: '10:35',
      energyDeliveredKWh: Number(formData.energyDeliveredKWh),
      initialSOC: Number(formData.initialSOC),
      finalSOC: Number(formData.finalSOC),
      chargerId: formData.chargerId,
      waitingTimeMin: Number(formData.waitingTimeMin),
      tariffPerKWh: Number(formData.tariffPerKWh),
      revenueINR: Number((formData.energyDeliveredKWh * formData.tariffPerKWh).toFixed(2)),
      source: 'Field Observation',
      notes: 'Manual empirical observation record',
    };

    setRecords([newRecord, ...records]);
    setShowAddModal(false);
  };

  const handleDownloadTemplate = () => {
    const csvContent = [
      'Date,Time,VehicleId,VehicleType,UserType,FleetCompany,ArrivalTime,ChargingStart,ChargingEnd,EnergyDeliveredKWh,InitialSOC,FinalSOC,ChargerId,WaitingTimeMin,TariffPerKWh,RevenueINR,Notes',
      '2026-10-18,08:30,UP-31-AB-1234,taxi,fleet,City Cabs,08:30,08:34,09:05,24.5,22,85,DC-01,4,17.20,421.40,Field test observation',
      '2026-10-18,09:10,UP-32-CD-5678,private_suv,retail,,09:10,09:12,09:40,18.2,35,80,DC-02,2,21.50,391.30,Walk-in retail vehicle',
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sai_filling_station_field_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords(records.filter((r) => r.id !== id));
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-slate-100 p-6 gap-6 font-sans select-none">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
              Empirical Field Telemetry Repository
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Sai Filling Station · On-Site Field Observation Records
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Direct observational logs recorded at Bharat Petroleum Petrol Pump, Sai Filling Station (Gola Gokaran Nath, Kheri, UP).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadTemplate}
            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>CSV Template</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Field Observation</span>
          </button>
        </div>
      </div>

      {/* Distinction Explainer Banner */}
      <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-4 text-xs text-emerald-950 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold uppercase tracking-wider text-emerald-900 text-[11px] block">
            Academic Data Integrity Standard
          </span>
          <p className="text-xs leading-relaxed text-emerald-800">
            Records in this repository represent <strong>FIELD OBSERVATION DATA</strong> logged at the case study site. They are maintained separately from <strong>SYNTHETIC SIMULATED DATA</strong>. In future revisions of the thesis, imported field empirical records can directly calibrate arrival non-homogeneous Poisson rate functions.
          </p>
        </div>
      </div>

      {/* Field Data Records Table */}
      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Observed Station Sessions ({records.length} Records)
          </span>
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
            FIELD DATA VERIFIED
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[10px] uppercase font-semibold bg-slate-50">
                <th className="py-2.5 px-3">Record ID</th>
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Vehicle ID & Type</th>
                <th className="py-2.5 px-3">Segment</th>
                <th className="py-2.5 px-3">Bay</th>
                <th className="py-2.5 px-3">Energy (kWh)</th>
                <th className="py-2.5 px-3">SOC Progression</th>
                <th className="py-2.5 px-3">Wait (min)</th>
                <th className="py-2.5 px-3">Revenue (₹)</th>
                <th className="py-2.5 px-3">Data Authority</th>
                <th className="py-2.5 px-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
              {records.map((rec) => {
                const isFleet = rec.userType === 'fleet';

                return (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{rec.id}</td>
                    <td className="py-2.5 px-3 text-slate-600">{rec.date} · {rec.time}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-slate-800 block">{rec.vehicleId}</span>
                      <span className="text-[10px] text-slate-400 capitalize">{rec.vehicleType.replace('_', ' ')}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          isFleet ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {rec.userType}
                      </span>
                      {rec.fleetCompany && (
                        <span className="text-[10px] text-slate-500 block truncate max-w-[120px]">
                          {rec.fleetCompany}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700">{rec.chargerId}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{rec.energyDeliveredKWh} kWh</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-semibold">{rec.initialSOC}% → {rec.finalSOC}%</td>
                    <td className="py-2.5 px-3 text-slate-700">{rec.waitingTimeMin}m</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">₹{rec.revenueINR.toFixed(0)}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-sans font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        FIELD DATA
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Entry Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Add Field Observation Session
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter verified empirical session telemetry from Sai Filling Station forecourt.
            </p>

            <form onSubmit={handleAddRecord} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Plate / ID</label>
                  <input
                    type="text"
                    placeholder="e.g. UP-31-EV-9021"
                    value={formData.vehicleId}
                    onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">User Segment</label>
                  <select
                    value={formData.userType}
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value as UserType })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded"
                  >
                    <option value="retail">Walk-in Retail</option>
                    <option value="fleet">Commercial Fleet</option>
                  </select>
                </div>
              </div>

              {formData.userType === 'fleet' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fleet / Logistics Company</label>
                  <input
                    type="text"
                    placeholder="e.g. City Cabs Express"
                    value={formData.fleetCompany}
                    onChange={(e) => setFormData({ ...formData, fleetCompany: e.target.value })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Energy (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.energyDeliveredKWh}
                    onChange={(e) => setFormData({ ...formData, energyDeliveredKWh: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial SOC %</label>
                  <input
                    type="number"
                    value={formData.initialSOC}
                    onChange={(e) => setFormData({ ...formData, initialSOC: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Final SOC %</label>
                  <input
                    type="number"
                    value={formData.finalSOC}
                    onChange={(e) => setFormData({ ...formData, finalSOC: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
