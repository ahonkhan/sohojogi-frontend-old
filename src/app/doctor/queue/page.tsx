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
      setError('লাইভ কিউ ডাটা লোড করতে ব্যর্থ হয়েছে।');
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
      alert(err.response?.data?.message || 'স্ট্যাটাস আপডেট ব্যর্থ হয়েছে।');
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
      alert('পেমেন্ট গ্রহণ আপডেট ব্যর্থ হয়েছে।');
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
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">লাইভ কিউ কলিং কনসোল</h1>
          <p className="mb-0 text-sm text-slate-500">চেম্বারের লাইভ সিরিয়াল কলিং, পরামর্শ স্ট্যাটাস এবং রোগী ট্র্যাকিং</p>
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
            title="রিফ্রেশ"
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
          <span className="mb-1 block text-xs font-bold uppercase opacity-75">বর্তমান পরামর্শরত সিরিয়াল</span>
          <div className="my-2 font-mono text-5xl font-bold md:text-6xl">
            {consulting ? `#${String(consulting.serial_number).padStart(3, '0')}` : '—'}
          </div>
          {consulting ? (
            <div>
              <strong className="mb-1 block truncate text-lg">{consulting.patient_name}</strong>
              <span className="badge border border-emerald-200/40 bg-emerald-50/20 text-xs text-emerald-100">
                পরামর্শ চলছে
              </span>
              <div className="mt-4 flex justify-center gap-2 border-t border-white/20 pt-4">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(consulting.id, 'completed')}
                  className="btn-sm btn rounded-full bg-white font-bold text-emerald-600 hover:bg-emerald-50"
                >
                  <i className="bi bi-check2-circle mr-1"></i>সম্পন্ন করুন
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(consulting.id, 'cancelled')}
                  className="btn-sm btn rounded-full border border-white/40 text-white hover:bg-white/10"
                >
                  বাতিল
                </button>
              </div>
            </div>
          ) : (
            <span className="text-sm text-white/50">বর্তমানে কেউ চেম্বারে নেই</span>
          )}
        </div>

        {/* Next Called Token */}
        <div className="card-tl h-full border-l-4 border-l-amber-400 p-4 text-center">
          <span className="mb-1 block text-xs font-bold uppercase text-slate-500">ডাকা হয়েছে (Called)</span>
          <div className="my-2 font-mono text-5xl font-bold text-amber-700 md:text-6xl">
            {called ? `#${String(called.serial_number).padStart(3, '0')}` : '—'}
          </div>
          {called ? (
            <div>
              <strong className="mb-1 block truncate text-lg text-slate-900">{called.patient_name}</strong>
              <span className="badge-amber">
                চেম্বারে প্রবেশ করুন
              </span>
              <div className="mt-4 flex justify-center gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(called.id, 'consulting')}
                  className="btn-sm btn-primary rounded-full"
                >
                  <i className="bi bi-play-fill mr-1"></i>পরামর্শ শুরু
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleTransition(called.id, 'skipped')}
                  className="btn-sm btn-outline rounded-full"
                >
                  স্কিপ
                </button>
              </div>
            </div>
          ) : (
            <span className="text-sm text-slate-500">কোনো রোগীকে এখনো ডাকা হয়নি</span>
          )}
        </div>

        {/* Queue Summary Status Cards */}
        <div className="card-tl flex h-full flex-col justify-around p-4 md:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-sm text-slate-500">মোট বুকিং:</span>
            <strong className="font-mono text-lg text-slate-900">{summary?.total_booked || 0}</strong>
          </div>
          <div className="flex items-center justify-between border-b border-slate-200 py-2">
            <span className="text-sm font-semibold text-amber-700">অপেক্ষমান রোগী:</span>
            <span className="badge-amber px-2.5 font-mono text-base">
              {summary?.waiting || 0}
            </span>
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-emerald-600">পরামর্শ সম্পন্ন:</span>
            <span className="badge-green px-2.5 font-mono text-base">
              {summary?.completed || 0}
            </span>
          </div>
        </div>
      </div>

      {/* PATIENT QUEUE TABLE WITH ACTIONS */}
      <div className="card-tl p-4">
        <div className="mb-4 flex items-center justify-between">
          <h5 className="mb-0 text-xl font-bold text-slate-900">সিরিয়াল কিউ তালিকা</h5>
          <span className="badge border border-slate-200 bg-slate-100 text-slate-500">
            তারিখ: {selectedDate}
          </span>
        </div>

        {patients.length > 0 ? (
          <div className="table-wrap">
            <table className="table-tl text-[0.85rem]">
              <thead>
                <tr>
                  <th>সিরিয়াল</th>
                  <th>রোগীর নাম ও ফোন</th>
                  <th>ধরণ</th>
                  <th>বুকিং উৎস</th>
                  <th>ফি ও পেমেন্ট</th>
                  <th>কিউ স্ট্যাটাস</th>
                  <th className="text-right">অ্যাকশন</th>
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
                          {apt.patient_type === 'new' ? 'নতুন রোগী' : 'পুরাতন রোগী'}
                        </span>
                      </td>

                      <td>
                        <span className="badge border border-slate-200 bg-slate-100 text-slate-900">
                          {apt.booking_source === 'online' ? (
                            <><i className="bi bi-globe mr-1 text-blue-600"></i>অনলাইন</>
                          ) : (
                            <><i className="bi bi-building mr-1 text-emerald-600"></i>কাউন্টার</>
                          )}
                        </span>
                      </td>

                      <td>
                        <strong className="block text-slate-900">৳ {apt.consultation_fee}</strong>
                        {apt.payment_status === 'paid' ? (
                          <span className="badge-green">পরিশোধিত</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkPayment(apt.id)}
                            className="badge-amber cursor-pointer border-0 underline"
                            title="ফি গ্রহণ করুন"
                          >
                            বকেয়া (গৃহীত?)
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
                          {apt.queue_status === 'waiting' && 'অপেক্ষমান'}
                          {apt.queue_status === 'called' && 'ডাকা হয়েছে'}
                          {apt.queue_status === 'consulting' && 'পরামর্শ চলছে'}
                          {apt.queue_status === 'completed' && 'সম্পন্ন'}
                          {apt.queue_status === 'skipped' && 'স্কিপড'}
                          {apt.queue_status === 'cancelled' && 'বাতিল'}
                          {apt.queue_status === 'no_show' && 'অনুপস্থিত'}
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
                              <i className="bi bi-megaphone-fill mr-1"></i>কল করুন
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
                                পরামর্শ শুরু
                              </button>
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleTransition(apt.id, 'skipped')}
                                className="btn-sm btn-outline rounded-full"
                              >
                                স্কিপ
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
                              পুনরায় ডাকুন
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
                              <i className="bi bi-check2 mr-1"></i>সম্পন্ন
                            </button>
                          )}

                          {/* Completed */}
                          {apt.queue_status === 'completed' && (
                            <span className="text-sm font-semibold text-emerald-600">
                              <i className="bi bi-check-circle-fill mr-1"></i>সম্পন্ন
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
            <p className="mb-0">নির্বাচিত তারিখে এই চেম্বারে কোনো রোগী বুকিং নেই।</p>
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
