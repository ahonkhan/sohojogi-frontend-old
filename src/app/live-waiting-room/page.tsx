"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/common/Skeleton';
import { publicAppointmentApi } from '@/lib/api';

function LiveWaitingRoomContent() {
  const searchParams = useSearchParams();
  const initialChamberId = searchParams.get('chamber');

  const [chamberId, setChamberId] = useState(initialChamberId || '1');
  const [queueData, setQueueData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchQueue = async () => {
    if (!chamberId) return;
    try {
      setError(null);
      const data = await publicAppointmentApi.getPublicQueue(Number(chamberId));
      setQueueData(data);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Queue load error:', err);
      setError('লাইভ কিউ তথ্য লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    // Auto refresh every 10 seconds
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, [chamberId]);

  const summary = queueData?.summary;
  const chamber = queueData?.chamber;
  const tokens = queueData?.queue || [];

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="page-container">
        {/* Header */}
        <div className="mb-4 text-center">
          <div className="mb-2 inline-flex items-center gap-2">
            <span className="badge animate-pulse rounded-full bg-red-600 px-3 py-1 text-white">
              <i className="bi bi-broadcast mr-1"></i>LIVE QUEUE
            </span>
            <span className="text-sm text-slate-500">রিয়েল-টাইম অটো রিফ্রেশ (প্রতি ১০ সেকেন্ডে)</span>
          </div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">পাবলিক লাইভ সিরিয়াল ওয়েটিং রুম</h1>
          <p className="text-sm text-slate-500">চেম্বারের লাইভ সিরিয়াল কলিং ও অপেক্ষারত রোগীদের টোকেন মনিটর</p>
        </div>

        {/* Chamber ID input selector */}
        <div className="mx-auto mb-4 w-full md:max-w-1/2 lg:max-w-1/3">
          <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <span className="border-r border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-500">চেম্বার আইডি:</span>
            <input
              type="number"
              className="w-full min-w-0 border-0 px-3 py-1.5 text-center font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/30"
              placeholder="চেম্বার নম্বর..."
              value={chamberId}
              onChange={(e) => setChamberId(e.target.value)}
            />
            <button
              type="button"
              onClick={fetchQueue}
              className="shrink-0 cursor-pointer bg-brand px-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
            >
              দেখুন
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card-tl border-0 p-4 text-center">
                <Skeleton width="60%" height="16px" className="mb-4 mx-auto" />
                <Skeleton width="100px" height="60px" className="mb-4 mx-auto" borderRadius="12px" />
                <Skeleton width="50%" height="20px" className="mx-auto" />
              </div>
            ))}
          </div>
        ) : error || !queueData ? (
          <div className="mx-auto w-full md:max-w-1/2">
            <div className="alert-warning rounded-2xl p-4 text-center shadow-sm">
              <i className="bi bi-exclamation-triangle-fill mb-2 block text-4xl text-amber-500"></i>
              <h6 className="text-base font-bold text-slate-900">কোনো লাইভ কিউ সক্রিয় পাওয়া যায়নি</h6>
              <p className="mb-0 text-sm text-slate-500">{error || 'চেম্বার আইডি সঠিক কিনা তা পরীক্ষা করুন।'}</p>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full lg:max-w-2/3">
            {/* BIG LIVE CALLING MONITOR */}
            <div className="card-tl mb-4 border-0 p-4 sm:p-6 md:p-12">
              {/* Chamber Info */}
              <div className="mb-6 border-b border-slate-200 pb-4 text-center">
                <h3 className="mb-1 text-2xl font-bold text-slate-900">{chamber?.name}</h3>
                <span className="block text-sm text-slate-500">
                  ডাক্তার: <strong className="text-slate-900">{chamber?.doctor_name}</strong> • {chamber?.designation}
                </span>
                <span className="text-[0.8rem] text-slate-500">
                  <i className="bi bi-geo-alt mr-1 text-red-600"></i>{chamber?.address}
                </span>
              </div>

              {/* Big Token Numbers */}
              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="h-full rounded-2xl p-4 text-white shadow-sm" style={{ backgroundColor: '#14532D' }}>
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide opacity-75">
                    বর্তমানে পরামর্শরত
                  </span>
                  <div className="my-2 font-mono text-5xl font-bold sm:text-6xl md:text-7xl">
                    {summary?.current_consulting_serial
                      ? `#${String(summary.current_consulting_serial).padStart(3, '0')}`
                      : '—'}
                  </div>
                  <span className="badge bg-emerald-50 text-emerald-700 text-xs">চেম্বারে উপস্থিত</span>
                </div>

                <div className="h-full rounded-2xl border border-amber-400 bg-slate-100 p-4 shadow-sm">
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-amber-700">
                    পরবর্তী কল (ডাকা হয়েছে)
                  </span>
                  <div className="my-2 font-mono text-5xl font-bold text-amber-700 sm:text-6xl md:text-7xl">
                    {summary?.current_called_serial
                      ? `#${String(summary.current_called_serial).padStart(3, '0')}`
                      : '—'}
                  </div>
                  <span className="badge bg-amber-50 text-amber-700 text-xs">প্রস্তুত থাকুন</span>
                </div>
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-3 text-center text-sm text-slate-500">
                <div>
                  <span className="block text-[0.75rem]">মোট বুকিং:</span>
                  <strong className="font-mono text-base text-slate-900">{summary?.total_booked || 0}</strong>
                </div>
                <div>
                  <span className="block text-[0.75rem]">অপেক্ষমান রোগী:</span>
                  <strong className="font-mono text-base text-amber-700">{summary?.waiting_count || 0}</strong>
                </div>
                <div>
                  <span className="block text-[0.75rem]">পরামর্শ সম্পন্ন:</span>
                  <strong className="font-mono text-base text-emerald-600">{summary?.completed_count || 0}</strong>
                </div>
              </div>
            </div>

            {/* ANONYMIZED TOKEN GRID */}
            <div className="card-tl border-0 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h6 className="mb-0 text-base font-bold text-slate-900">সকল সিরিয়াল টোকেন স্থিতি (গোপনীয়তা সংরক্ষিত)</h6>
                <span className="text-[0.75rem] text-slate-500">
                  আপডেট: {lastUpdated.toLocaleTimeString()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {tokens.map((token: any, idx: number) => {
                  const isConsulting = token.serial_number === summary?.current_consulting_serial;
                  const isCalled = token.serial_number === summary?.current_called_serial;
                  const isCompleted = token.queue_status === 'completed';

                  return (
                    <div
                      key={idx}
                      className={`min-w-[85px] rounded-xl border p-2.5 text-center transition ${
                        isConsulting
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : isCalled
                          ? 'border-amber-400 bg-amber-400 text-slate-900 shadow-sm'
                          : isCompleted
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 opacity-75'
                          : 'border-slate-200 bg-slate-100 text-slate-900'
                      }`}
                    >
                      <span className="block font-mono text-base font-bold">
                        #{String(token.serial_number).padStart(3, '0')}
                      </span>
                      <span className="block text-[0.65rem]">
                        {isConsulting && 'পরামর্শ চলছে'}
                        {isCalled && 'ডাকা হয়েছে'}
                        {isCompleted && 'সম্পন্ন'}
                        {!isConsulting && !isCalled && !isCompleted && 'অপেক্ষমান'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LiveWaitingRoomPage() {
  return (
    <Suspense fallback={
      <div className="page-container py-12">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card-tl border-0 p-4">
              <Skeleton height="120px" borderRadius="10px" />
            </div>
          ))}
        </div>
      </div>
    }>
      <LiveWaitingRoomContent />
    </Suspense>
  );
}
