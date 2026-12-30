"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { doctorPatientApi } from '@/lib/api';

function PatientDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const patientId = Number(unwrappedParams.id);

  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPatient() {
      try {
        setLoading(true);
        const data = await doctorPatientApi.getById(patientId);
        setPatient(data);
      } catch (err) {
        console.error('Error loading patient:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPatient();
  }, [patientId]);

  if (loading || !patient) {
    return (
      <div className="py-12 text-center">
        <span className="spinner text-emerald-600" role="status"></span>
        <p className="mt-2 text-sm text-slate-500">Loading patient details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/doctor/patients" className="btn-sm btn-outline">
            &larr; All Patients
          </Link>
          <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
            ID: #{patient.id}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Patient Profile Card */}
        <div className="lg:col-span-4">
          <div className="card-tl h-full p-4">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-[70px] w-[70px] items-center justify-center rounded-full bg-emerald-600 text-[1.8rem] font-bold text-white shadow-sm">
                {patient.name[0]}
              </div>
              <h5 className="mb-1 text-xl font-bold text-slate-900">{patient.name}</h5>
              <span className="block font-mono text-sm text-slate-500">{patient.phone}</span>
              {patient.blood_group && (
                <span className="badge-red mt-2">
                  Blood Group: {patient.blood_group}
                </span>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-500">
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">Gender:</span>
                <strong className="text-slate-900">
                  {patient.gender === 'male' ? 'Male' : patient.gender === 'female' ? 'Female' : 'Other'}
                </strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">Date of Birth:</span>
                <strong className="text-slate-900">{patient.date_of_birth || '—'}</strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">Address:</span>
                <strong className="max-w-[180px] text-right text-slate-900">{patient.address || '—'}</strong>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Total Visits:</span>
                <strong className="font-mono text-emerald-600">{patient.appointments?.length || 0}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Past Appointments & Prescriptions */}
        <div className="lg:col-span-8">
          {/* Past Prescriptions */}
          <div className="card-tl mb-6 p-4">
            <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">Issued Prescriptions ({patient.prescriptions?.length || 0})</h6>
            {patient.prescriptions && patient.prescriptions.length > 0 ? (
              <div className="space-y-2">
                {patient.prescriptions.map((rx: any) => (
                  <div key={rx.id} className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100 p-4 last:mb-0">
                    <div>
                      <strong className="block font-mono text-slate-900">{rx.prescription_number}</strong>
                      <span className="text-sm text-slate-500">
                        Date: {new Date(rx.created_at).toLocaleDateString('en-US')} • Medicines: {rx.items?.length || 0}
                      </span>
                    </div>

                    <Link
                      href={`/doctor/prescriptions/${rx.id}`}
                      className="btn-sm btn-outline-success rounded-full px-3"
                    >
                      View & Print &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-0 text-sm text-slate-500">No digital prescriptions found for this patient.</p>
            )}
          </div>

          {/* Past Appointments */}
          <div className="card-tl p-4">
            <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">Appointment Visit History ({patient.appointments?.length || 0})</h6>
            {patient.appointments && patient.appointments.length > 0 ? (
              <div className="table-wrap">
                <table className="table-tl text-[0.85rem]">
                  <thead>
                    <tr>
                      <th>Serial</th>
                      <th>Date</th>
                      <th>Chamber</th>
                      <th>Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patient.appointments.map((apt: any) => (
                      <tr key={apt.id}>
                        <td>
                          <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
                            #{String(apt.serial_number).padStart(3, '0')}
                          </span>
                        </td>
                        <td>{apt.appointment_date}</td>
                        <td className="max-w-[140px] truncate">
                          {apt.chamber?.name}
                        </td>
                        <td>৳ {apt.consultation_fee}</td>
                        <td>
                          <span className="badge-green">
                            {apt.queue_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mb-0 text-sm text-slate-500">No appointments found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="py-12 text-center"><span className="spinner text-emerald-600" role="status"></span></div>}>
      <PatientDetailContent params={params} />
    </Suspense>
  );
}
