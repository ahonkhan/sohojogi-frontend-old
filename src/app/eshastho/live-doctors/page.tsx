"use client";

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Pusher from 'pusher-js';
import { doctorApi } from '@/lib/api';
import DoctorCard from '@/components/DoctorCard';

type LiveDoctor = any;

function isDoctorLiveActive(doc: LiveDoctor): boolean {
  if (
    doc.is_live ||
    doc.is_online ||
    doc.is_live_active ||
    doc.live_status === 'active' ||
    doc.live_status === 'online'
  ) {
    return true;
  }

  if (doc.last_live_time) {
    const diffMs = Date.now() - new Date(doc.last_live_time).getTime();
    return diffMs >= 0 && diffMs <= 4 * 60 * 1000;
  }

  // If backend already filtered by is_live=1 and didn't attach explicit flags
  return doc.is_live === undefined && doc.is_online === undefined;
}

export default function LiveDoctorsPage() {
  const [doctors, setDoctors] = useState<LiveDoctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchLiveDoctors = useCallback(async () => {
    try {
      const res: any = await doctorApi.getAll({ is_live: 1, per_page: 50 } as any);
      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
            ? res
            : [];
      setDoctors(list.filter(isDoctorLiveActive));
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveDoctors();

    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2';
    let pusher: Pusher | null = null;

    if (pusherKey) {
      pusher = new Pusher(pusherKey, { cluster: pusherCluster });
      const channel = pusher.subscribe('live-doctors');
      channel.bind('doctor-status-updated', () => {
        fetchLiveDoctors();
      });
    }

    const poll = setInterval(fetchLiveDoctors, 15000);

    return () => {
      clearInterval(poll);
      if (pusher) {
        pusher.unsubscribe('live-doctors');
        pusher.disconnect();
      }
    };
  }, [fetchLiveDoctors]);

  const filtered = doctors.filter((doc) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      doc.name?.toLowerCase().includes(q) ||
      doc.specialty?.toLowerCase().includes(q) ||
      doc.hospital?.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="page-container">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
              LIVE ACTIVE DOCTORS
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              লাইভ ডাক্তার কনসালটেশন
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              বর্তমানে যে সকল ডাক্তার অনলাইনে লাইভ অ্যাক্টিভ আছেন, শুধু তারাই এখানে প্রদর্শিত হচ্ছেন।
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ডাক্তার বা স্পেশালিটি খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 sm:w-64"
            />
            <Link
              href="/doctor"
              className="shrink-0 rounded-xl border border-emerald-600/30 bg-white px-4 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50"
            >
              সকল ডাক্তার
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-4" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
              <i className="fa-solid fa-video-slash" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              এই মুহূর্তে কোনো ডাক্তার লাইভ অ্যাক্টিভ নেই
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              কোনো ডাক্তার লাইভ হলেই স্বয়ংক্রিয়ভাবে এখানে দেখা যাবে।
            </p>
            <Link
              href="/doctor"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              সকল ডাক্তার দেখুন
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((doc) => (
              <div key={doc.id} className="relative">
                <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  LIVE
                </span>
                <DoctorCard doctor={doc} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
