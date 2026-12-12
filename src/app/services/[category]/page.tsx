"use client";

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import servicesData from '@/data/services.json';
import { mapUrl, type ServiceCategory } from '@/lib/serviceRoutes';

const categories = servicesData as ServiceCategory[];

function CategoryServicesContent() {
  const params = useParams();
  const rawCategory = decodeURIComponent((params?.category as string) || '').toLowerCase();

  const category = categories.find(
    (c) => c.category?.toLowerCase() === rawCategory
  );

  if (!category) {
    return (
      <main className="min-h-screen bg-slate-50 py-12">
        <div className="page-container max-w-2xl text-center">
          <h1 className="text-2xl font-bold text-slate-900">ক্যাটাগরি পাওয়া যায়নি</h1>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            হোমে ফিরে যান
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="page-container">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.5 rounded-full bg-emerald-600" />
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{category.category}</h1>
              <p className="text-sm text-slate-600">এই ক্যাটাগরির সকল সার্ভিস সমূহ</p>
            </div>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            হোমে ফিরুন
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {category.services.map((sub) => (
            <Link
              key={sub.name}
              href={mapUrl(sub.url)}
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-orange-300 bg-white p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500 hover:bg-orange-50/30 hover:shadow-md"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
                <i className={sub.icon} />
              </div>
              <span className="text-sm font-bold text-slate-900">{sub.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function CategoryServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 py-12 text-center text-sm text-slate-500">লোড হচ্ছে...</div>}>
      <CategoryServicesContent />
    </Suspense>
  );
}
