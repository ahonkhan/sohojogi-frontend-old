"use client";

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const trackingId = searchParams.get('id') || searchParams.get('tracking_id') || 'SHJ-' + Math.floor(100000 + Math.random() * 900000);
  const type = searchParams.get('type') || 'Service Booking';

  return (
    <div className="card-tl border-0 p-6 text-center sm:p-12">
      <div className="mx-auto mb-6 inline-flex h-[80px] w-[80px] items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <span className="material-symbols-rounded text-[48px]">
          check_circle
        </span>
      </div>

      <span className="badge-green mb-2 rounded-full px-3 py-1 font-semibold">
        Booking Successfully Confirmed
      </span>

      <h2 className="mt-2 mb-2 text-xl font-bold text-slate-900">Your {type} is successful!</h2>
      <p className="mx-auto mb-6 max-w-[420px] text-sm text-slate-500">
        Thank you for trusting Sohojogi. You will receive updates shortly via SMS and phone call.
      </p>

      <div className="mx-auto mb-6 inline-block rounded-xl border border-slate-100 bg-slate-100 p-4 px-6 text-left">
        <div className="text-sm text-slate-500">Tracking Reference Number:</div>
        <div className="mb-0 text-lg font-bold text-emerald-600">{trackingId}</div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/dashboard"
          className="btn-primary w-full rounded-full px-4 py-2.5 shadow-sm sm:w-auto"
        >
          View in Citizen Dashboard
        </Link>
        <Link href="/" className="btn-outline w-full rounded-full px-4 py-2.5 sm:w-auto">
          Back to Main Website
        </Link>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 py-12">
      <div className="page-container">
        <div className="mx-auto w-full md:w-2/3 lg:w-1/2">
          <Suspense fallback={<div className="py-12 text-center">Loading...</div>}>
            <BookingSuccessContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
