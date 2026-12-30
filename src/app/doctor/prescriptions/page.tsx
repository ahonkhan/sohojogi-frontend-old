"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { TableSkeleton } from '@/components/common/Skeleton';
import { doctorPrescriptionApi, doctorAuthApi } from '@/lib/api';

export default function DoctorPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPremium, setIsPremium] = useState(true);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      // Check subscription first
      const sub = await doctorAuthApi.getSubscription();
      setIsPremium(sub?.entitlements?.can_prescribe ?? false);

      const res = await doctorPrescriptionApi.getAll({
        search: searchQuery || undefined,
      });
      setPrescriptions(res.data?.data || []);
    } catch (err) {
      console.error('Error loading prescriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadPrescriptions();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card-tl mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900">Digital Prescriptions</h1>
          <p className="mb-0 text-sm text-slate-500">All prescriptions and medication history prepared for patients</p>
        </div>

        {isPremium ? (
          <Link
            href="/doctor/prescriptions/create"
            className="btn-primary w-full sm:w-auto"
          >
            <i className="bi bi-file-earmark-plus-fill"></i>
            <span>New Prescription</span>
          </Link>
        ) : (
          <Link
            href="/doctor/subscription"
            className="btn-accent w-full sm:w-auto"
          >
            <i className="bi bi-stars"></i>
            <span>Upgrade to Premium</span>
          </Link>
        )}
      </div>

      {/* Non-Premium Notice Banner */}
      {!isPremium && (
        <div className="alert-warning mb-6 flex items-start gap-4 p-6">
          <i className="bi bi-exclamation-octagon-fill shrink-0 text-2xl text-amber-600"></i>
          <div>
            <h6 className="mb-1 text-base font-bold text-slate-900">Digital Prescription Feature is Locked</h6>
            <p className="mb-2 text-sm text-slate-500">
              The digital prescription generator and printable A4 layout are available only on the <strong>Premium</strong> subscription plan.
            </p>
            <Link href="/doctor/subscription" className="btn btn-sm rounded-full bg-slate-900 font-semibold text-white hover:bg-slate-800">
              Upgrade Plan &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="card-tl mb-6 p-3">
        <form onSubmit={handleSearch} className="grid grid-cols-1 items-center gap-2 md:grid-cols-2">
          <div>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-tl flex-1"
                placeholder="Patient name or prescription number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn-outline px-3">
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>
          <div className="md:text-right">
            <span className="text-sm text-slate-500">Total prescriptions: {prescriptions.length}</span>
          </div>
        </form>
      </div>

      {/* Prescriptions List Table */}
      <div className="card-tl p-6">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : prescriptions.length > 0 ? (
          <div className="table-wrap">
            <table className="table-tl text-[0.85rem]">
              <thead>
                <tr>
                  <th>Prescription No.</th>
                  <th>Patient Name</th>
                  <th>Age & Gender</th>
                  <th>Date</th>
                  <th>Diagnosis</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td>
                      <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
                        {rx.prescription_number}
                      </span>
                    </td>
                    <td>
                      <strong className="block text-slate-900">{rx.patient_name}</strong>
                    </td>
                    <td>
                      {rx.patient_age ? `${rx.patient_age} yrs` : '—'} • {rx.patient_gender === 'male' ? 'Male' : 'Female'}
                    </td>
                    <td>{new Date(rx.created_at).toLocaleDateString('en-US')}</td>
                    <td className="max-w-[180px] truncate">
                      {rx.diagnosis || '—'}
                    </td>
                    <td>
                      {rx.is_finalized ? (
                        <span className="badge-green">Final</span>
                      ) : (
                        <span className="badge-amber">Draft</span>
                      )}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/doctor/prescriptions/${rx.id}`}
                        className="btn-sm btn-outline-success rounded-full px-3 font-semibold"
                      >
                        <i className="bi bi-printer mr-1"></i>View & Print
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-slate-500">
            <i className="bi bi-file-earmark-medical mb-2 block text-4xl text-slate-400 opacity-50"></i>
            <p className="mb-0">No prescriptions found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
