"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { TableSkeleton, DashboardStatsSkeleton } from '@/components/common/Skeleton';
import { doctorChamberApi, doctorAppointmentApi } from '@/lib/api';

function LiveQueueContent() {
  const searchParams = useSearchParams();
  const initialChamberId = searchParams.get('chamber');

  const [chambers, setChambers] = useState<any[]>([]);
  const [selectedChamberId, setSelectedChamberId] = useState<string>(initialChamberId || '');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [queueData, setQueueData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load chambers on mount
  useEffect(() => {
    async function loadChambers() {
      try {
        const list = await doctorChamberApi.getAll();
        setChambers(list || []);
        if (!selectedChamberId && list && list.length > 0) {
          setSelectedChamberId(String(list[0].id));
        }
      } catch (err) {
        console.error('Error loading chambers:', err);
      }
    }
    loadChambers();
  }, []);

  // Fetch queue data when chamber or date changes
  const fetchQueue = async () => {
    if (!selectedChamberId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await doctorAppointmentApi.getLiveQueue(Number(selectedChamberId), selectedDate);
      setQueueData(data);
    } catch (err: any) {
      console.error('Error fetching live queue:', err);
      setError('Failed to load live queue data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [selectedChamberId, selectedDate]);

  // Handle Queue Status Transitions
  const handleTransition = async (appointmentId: number, newStatus: string) => {
    try {
      setActionLoading(true);
      await doctorAppointmentApi.updateStatus(appointmentId, newStatus);
      await fetchQueue();
    } catch (err: any) {
      console.error('Transition error:', err);
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Marking Chamber Payment Received
  const handleMarkPayment = async (appointmentId: number) => {
    try {
      setActionLoading(true);
      await doctorAppointmentApi.markPaid(appointmentId);
      await fetchQueue();
    } catch (err: any) {
      console.error('Payment error:', err);
      alert('Failed to update payment status.');
    } finally {
      setActionLoading(false);
    }
  };

  const consulting = queueData?.current_consulting;
  const called = queueData?.current_called;
  const summary = queueData?.summary;
  const patients = queueData?.patients || [];

  return (
    <div className="space-y-4">
      {/* Top Filter Bar */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">Live Queue Calling Console</h1>
          <p className="mb-0 text-sm text-slate-500">Live serial calling, consultation status, and patient tracking</p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {/* Chamber Selector */}
          <select
            className="select-tl w-full font-semibold sm:w-auto sm:min-w-[200px]"
            value={selectedChamberId}
            onChange={(e) => setSelectedChamberId(e.target.value)}
          >
            {chambers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Date Selector */}
          <input
            type="date"
            className="input-tl w-full sm:w-auto"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />

          <button
            type="button"
            onClick={fetchQueue}
            className="icon-btn shrink-0"
            title="Refresh"
          >
            <i className="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>

      {error && <div className="alert-danger">{error}</div>}

      {/* BIG LIVE TOKEN MONITOR */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* Currently Consulting Big Token */}
        <div className="relative h-full overflow-hidden rounded-2xl bg-brand p-4 text-center text-white shadow-lg">
          <span className="mb-1 block text-xs font-bold uppercase opacity-75">Now Consulting</span>
          <div className="my-2 font-mono text-5xl font-bold md:text-6xl">
            {consulting ? `#${String(consulting.serial_number).padStart(3, '0')}` : '—'}
          </div>
          {consulting ? (
            <div>
              <strong className="mb-1 block truncate text-lg">{consulting.patient_name}</strong>
              <span className="badge border border-emerald-200/40 bg-emerald-50/20 text-xs text-emerald-100">
                Consulting
              </span>
              <div className="mt-4 flex justify-center gap-2 border-t border-white/20 pt-4">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(consulting.id, 'completed')}
                  className="btn-sm btn rounded-full bg-white font-bold text-emerald-600 hover:bg-emerald-50"
                >
                  <i className="bi bi-check2-circle mr-1"></i>Complete
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(consulting.id, 'cancelled')}
                  className="btn-sm btn rounded-full border border-white/40 text-white hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <span className="text-sm text-white/50">No one currently in chamber</span>
          )}
        </div>

        {/* Next Called Token */}
        <div className="card-tl h-full border-l-4 border-l-amber-400 p-4 text-center">
          <span className="mb-1 block text-xs font-bold uppercase text-slate-500">Called</span>
          <div className="my-2 font-mono text-5xl font-bold text-amber-700 md:text-6xl">
            {called ? `#${String(called.serial_number).padStart(3, '0')}` : '—'}
          </div>
          {called ? (
            <div>
              <strong className="mb-1 block truncate text-lg text-slate-900">{called.patient_name}</strong>
              <span className="badge-amber">
                Please enter the chamber
              </span>
              <div className="mt-4 flex justify-center gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(called.id, 'consulting')}
                  className="btn-sm btn-primary rounded-full"
                >
                  <i className="bi bi-play-fill mr-1"></i>Start Consultation
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(called.id, 'skipped')}
                  className="btn-sm btn-outline rounded-full"
                >
                  Skip
                </button>
              </div>
            </div>
          ) : (
            <span className="text-sm text-slate-500">No patient called yet</span>
          )}
        </div>

        {/* Queue Summary Status Cards */}
        <div className="card-tl flex h-full flex-col justify-around p-4 md:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-sm text-slate-500">Total Booked:</span>
            <strong className="font-mono text-lg text-slate-900">{summary?.total_booked || 0}</strong>
          </div>
          <div className="flex items-center justify-between border-b border-slate-200 py-2">
            <span className="text-sm font-semibold text-amber-700">Waiting Patients:</span>
            <span className="badge-amber px-2.5 font-mono text-base">
              {summary?.waiting || 0}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-emerald-600">Completed:</span>
            <span className="badge-green px-2.5 font-mono text-base">
              {summary?.completed || 0}
            </span>
          </div>
        </div>
      </div>

      {/* PATIENT QUEUE TABLE WITH ACTIONS */}
      <div className="card-tl p-4">
        <div className="mb-4 flex items-center justify-between">
          <h5 className="mb-0 text-xl font-bold text-slate-900">Serial Queue List</h5>
          <span className="badge border border-slate-200 bg-slate-100 text-slate-500">
            Date: {selectedDate}
          </span>
        </div>

        {patients.length > 0 ? (
          <div className="table-wrap">
            <table className="table-tl text-[0.85rem]">
              <thead>
                <tr>
                  <th>Serial</th>
                  <th>Patient Name & Phone</th>
                  <th>Type</th>
                  <th>Source</th>
                  <th>Fee & Payment</th>
                  <th>Queue Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((apt: any) => {
                  const isCurrentConsulting = consulting?.id === apt.id;
                  const isCurrentCalled = called?.id === apt.id;

                  return (
                    <tr
                      key={apt.id}
                      className={
                        isCurrentConsulting
                          ? 'bg-emerald-50'
                          : isCurrentCalled
                          ? 'bg-amber-50'
                          : ''
                      }
                    >
                      <td>
                        <span className="badge border border-slate-200 bg-slate-100 px-2.5 py-1.5 font-mono text-base text-slate-900">
                          #{String(apt.serial_number).padStart(3, '0')}
                        </span>
                      </td>

                      <td>
                        <strong className="block text-slate-900">{apt.patient_name}</strong>
                        <span className="text-xs text-slate-500">
                          <i className="bi bi-telephone mr-1"></i>{apt.patient_phone}
                        </span>
                      </td>

                      <td>
                        <span className="badge-slate">
                          {apt.patient_type === 'new' ? 'New Patient' : 'Old Patient'}
                        </span>
                      </td>

                      <td>
                        <span className="badge border border-slate-200 bg-slate-100 text-slate-900">
                          {apt.booking_source === 'online' ? (
                            <><i className="bi bi-globe mr-1 text-blue-600"></i>Online</>
                          ) : (
                            <><i className="bi bi-building mr-1 text-emerald-600"></i>Counter</>
                          )}
                        </span>
                      </td>

                      <td>
                        <strong className="block text-slate-900">৳ {apt.consultation_fee}</strong>
                        {apt.payment_status === 'paid' ? (
                          <span className="badge-green">Paid</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkPayment(apt.id)}
                            className="badge-amber cursor-pointer border-0 underline"
                            title="Collect fee"
                          >
                            Due (Mark Paid?)
                          </button>
                        )}
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            apt.queue_status === 'consulting'
                              ? 'bg-blue-600 text-white'
                              : apt.queue_status === 'called'
                              ? 'bg-amber-400 text-slate-900'
                              : apt.queue_status === 'completed'
                              ? 'bg-emerald-600 text-white'
                              : apt.queue_status === 'skipped'
                              ? 'bg-slate-500 text-white'
                              : apt.queue_status === 'cancelled'
                              ? 'bg-red-600 text-white'
                              : 'border border-slate-200 bg-slate-100 text-slate-900'
                          }`}
                        >
                          {apt.queue_status === 'waiting' && 'Waiting'}
                          {apt.queue_status === 'called' && 'Called'}
                          {apt.queue_status === 'consulting' && 'Consulting'}
                          {apt.queue_status === 'completed' && 'Completed'}
                          {apt.queue_status === 'skipped' && 'Skipped'}
                          {apt.queue_status === 'cancelled' && 'Cancelled'}
                          {apt.queue_status === 'no_show' && 'No Show'}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="text-right">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {/* If waiting -> Can Call */}
                          {apt.queue_status === 'waiting' && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleTransition(apt.id, 'called')}
                              className="btn-sm btn-primary rounded-full"
                            >
                              <i className="bi bi-megaphone-fill mr-1"></i>Call
                            </button>
                          )}

                          {/* If called -> Can Start Consulting or Skip */}
                          {apt.queue_status === 'called' && (
                            <>
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleTransition(apt.id, 'consulting')}
                                className="btn-sm btn-primary rounded-full"
                              >
                                Start
                              </button>
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleTransition(apt.id, 'skipped')}
                                className="btn-sm btn-outline rounded-full"
                              >
                                Skip
                              </button>
                            </>
                          )}

                          {/* If skipped -> Can Recall */}
                          {apt.queue_status === 'skipped' && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleTransition(apt.id, 'called')}
                              className="btn-sm btn-outline rounded-full"
                            >
                              Recall
                            </button>
                          )}

                          {/* If consulting -> Can Complete */}
                          {apt.queue_status === 'consulting' && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleTransition(apt.id, 'completed')}
                              className="btn-sm btn-outline-success rounded-full"
                            >
                              <i className="bi bi-check2 mr-1"></i>Complete
                            </button>
                          )}

                          {/* Completed */}
                          {apt.queue_status === 'completed' && (
                            <span className="text-sm font-semibold text-emerald-600">
                              <i className="bi bi-check-circle-fill mr-1"></i>Completed
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500">
            <i className="bi bi-inbox mb-2 block text-4xl text-slate-500 opacity-50"></i>
            <p className="mb-0">No patients booked for this chamber on the selected date.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DoctorLiveQueuePage() {
  return (
    <Suspense fallback={
      <div className="space-y-4">
        <DashboardStatsSkeleton />
        <div className="card-tl !border-0 p-4">
          <TableSkeleton rows={4} cols={5} />
        </div>
      </div>
    }>
      <LiveQueueContent />
    </Suspense>
  );
}
