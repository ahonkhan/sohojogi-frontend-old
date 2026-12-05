"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import { doctorChamberApi, doctorAuthApi } from '@/lib/api';

export default function DoctorSchedulesPage() {
  const [chambers, setChambers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    async function loadChambers() {
      try {
        setLoading(true);
        const data = await doctorChamberApi.getAll();
        setChambers(data || []);

        try {
          const prof = await doctorAuthApi.getProfile();
          const slug = (
            prof?.package_slug ||
            prof?.selected_package?.slug ||
            prof?.active_subscription?.package?.slug ||
            ''
          ).toLowerCase();
          setIsPremium(slug === 'premium');
        } catch {
          // ignore
        }
      } catch (err) {
        console.error('Error loading schedules:', err);
      } finally {
        setLoading(false);
      }
    }
    loadChambers();
  }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">চেম্বার শিডিউল ও ছুটির তালিকা</h1>
          <p className="mb-0 text-sm text-slate-500">আপনার সকল চেম্বারের সাপ্তাহিক কর্মদিবস, ভিজিটিং আওয়ার্স এবং ছুটির তালিকা</p>
        </div>

        <Link
          href="/doctor/chambers"
          className="btn-sm btn-outline-success w-full text-center sm:w-auto"
        >
          চেম্বার ব্যবস্থাপনা &rarr;
        </Link>
      </div>

      {loading ? (
        <CardGridSkeleton count={2} />
      ) : chambers.length > 0 ? (
        <div className="space-y-4">
          {chambers.map((chamber) => (
            <div key={chamber.id} className="card-tl p-4">
              <div className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h5 className="mb-1 text-xl font-bold text-slate-900">{chamber.name}</h5>
                  <span className="text-sm text-slate-500">
                    <i className="bi bi-geo-alt mr-1 text-red-600"></i>
                    {chamber.address}, {chamber.upazila?.name}, {chamber.district?.name}
                  </span>
                </div>

                <Link
                  href={`/doctor/chambers/${chamber.id}`}
                  className="btn-sm btn-outline w-full px-3 text-center sm:w-auto"
                >
                  <i className="bi bi-pencil-square mr-1"></i>শিডিউল পরিবর্তন
                </Link>
              </div>

              {/* Weekly Shifts */}
              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {chamber.schedules && chamber.schedules.length > 0 ? (
                  chamber.schedules.map((s: any) => (
                    <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-100 p-4">
                      <span className="mb-1 block text-xs font-bold uppercase text-emerald-600">
                        {s.day_of_week}
                      </span>
                      <div className="mb-1 font-mono text-base font-bold text-slate-900">
                        {s.start_time.slice(0, 5)} — {s.end_time.slice(0, 5)}
                      </div>
                      {isPremium && (
                        <span className="text-xs text-slate-500">
                          সর্বোচ্চ রোগী: {s.max_patients} জন
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="sm:col-span-2 md:col-span-3 xl:col-span-4">
                    <div className="alert-warning mb-0 text-sm">
                      এই চেম্বারের জন্য এখনো কোনো সাপ্তাহিক শিডিউল নির্ধারণ করা হয়নি।
                    </div>
                  </div>
                )}
              </div>

              {/* Exceptions count */}
              <div className="flex items-center gap-2 border-t border-slate-200 pt-4 text-sm text-slate-500">
                <i className="bi bi-calendar-check text-emerald-600"></i>
                <span>নির্ধারিত বিশেষ ছুটি / ব্যতিক্রম: <strong>{chamber.exceptions?.length || 0}</strong> টি</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-tl p-12 text-center text-slate-500">
          <p className="mb-0">কোনো চেম্বার পাওয়া যায়নি।</p>
        </div>
      )}
    </div>
  );
}
