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
        <p className="mt-2 text-sm text-slate-500">রোগীর তথ্য লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/doctor/patients" className="btn-sm btn-outline">
            &larr; সকল রোগী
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
                  রক্তের গ্রুপ: {patient.blood_group}
                </span>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-500">
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">লিঙ্গ:</span>
                <strong className="text-slate-900">
                  {patient.gender === 'male' ? 'পুরুষ' : patient.gender === 'female' ? 'মহিলা' : 'অন্যান্য'}
                </strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">জন্ম তারিখ:</span>
                <strong className="text-slate-900">{patient.date_of_birth || '—'}</strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 py-1">
                <span className="text-slate-500">ঠিকানা:</span>
                <strong className="max-w-[180px] text-right text-slate-900">{patient.address || '—'}</strong>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">মোট ভিজিট:</span>
                <strong className="font-mono text-emerald-600">{patient.appointments?.length || 0} বার</strong>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Past Appointments & Prescriptions */}
        <div className="lg:col-span-8">
          {/* Past Prescriptions */}
          <div className="card-tl mb-6 p-4">
            <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">ইস্যুকৃত প্রেসক্রিপশন ({patient.prescriptions?.length || 0})</h6>
            {patient.prescriptions && patient.prescriptions.length > 0 ? (
              <div className="space-y-2">
                {patient.prescriptions.map((rx: any) => (
                  <div key={rx.id} className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100 p-4 last:mb-0">
                    <div>
                      <strong className="block font-mono text-slate-900">{rx.prescription_number}</strong>
                      <span className="text-sm text-slate-500">
                        তারিখ: {new Date(rx.created_at).toLocaleDateString('bn-BD')} • ঔষধ সংখ্যা: {rx.items?.length || 0} টি
                      </span>
                    </div>

                    <Link
                      href={`/doctor/prescriptions/${rx.id}`}
                      className="btn-sm btn-outline-success rounded-full px-3"
                    >
                      দেখুন ও প্রিন্ট &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-0 text-sm text-slate-500">এই রোগীর জন্য কোনো ডিজিটাল প্রেসক্রিপশন পাওয়া যায়নি।</p>
            )}
          </div>

          {/* Past Appointments */}
          <div className="card-tl p-4">
            <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">অ্যাপয়েন্টমেন্ট ভিজিট ইতিহাস ({patient.appointments?.length || 0})</h6>
            {patient.appointments && patient.appointments.length > 0 ? (
              <div className="table-wrap">
                <table className="table-tl text-[0.85rem]">
                  <thead>
                    <tr>
                      <th>সিরিয়াল</th>
                      <th>তারিখ</th>
                      <th>চেম্বার</th>
                      <th>ফি</th>
                      <th>স্ট্যাটাস</th>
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
              <p className="mb-0 text-sm text-slate-500">কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।</p>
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
