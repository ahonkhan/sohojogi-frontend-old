'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { homeCollectionApi } from '@/lib/api';
import {
  FiSearch,
  FiMapPin,
  FiCalendar,
  FiClock,
  FiPhone,
  FiCheckCircle,
  FiArrowLeft,
  FiCheck,
  FiDownload,
  FiLock,
  FiShield,
  FiActivity,
} from 'react-icons/fi';
import { MdOutlineScience, MdMedicalServices, MdStore, MdOutlineTrackChanges } from 'react-icons/md';

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialQuery =
    searchParams.get('id') ||
    searchParams.get('track_number') ||
    searchParams.get('booking_number') ||
    searchParams.get('phone') ||
    '';
  const isSuccess = searchParams.get('success') === '1' || searchParams.get('success') === 'true';

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      performTrack(initialQuery);
    }
  }, [initialQuery]);

  const performTrack = async (searchVal: string) => {
    if (!searchVal.trim()) return;
    try {
      setLoading(true);
      setError('');
      setData(null);
      setHasSearched(true);

      const res = await homeCollectionApi.track(searchVal.trim());
      if (res) {
        setData(res);
      } else {
        setError('No diagnostic booking found matching the provided reference number or phone.');
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Could not locate your booking. Please verify the booking reference number or phone number.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performTrack(query);
  };

  // Determine progress step statuses
  const isComplete = data?.status === 'complete' || data?.status === 'report_delivered';
  const isApproved = data?.status === 'approved' || data?.status === 'assigned' || data?.status === 'sample_collected' || isComplete;
  const isPending = data?.status === 'pending';

  // Step calculations matching Screenshot 4
  const step1 = 'completed'; // Booking Placed
  const step2 = isApproved || isComplete ? 'completed' : 'completed'; // OTP Verified
  const step3 = isApproved || isComplete ? 'completed' : 'active'; // Appointment Confirmed
  const step4 = isComplete ? 'completed' : 'active'; // Reports Delivered

  let progressPercent = 33;
  if (data) {
    if (data.status === 'report_delivered') progressPercent = 100;
    else if (data.status === 'complete') progressPercent = 85;
    else if (data.status === 'sample_collected' || data.status === 'assigned') progressPercent = 66;
    else if (data.status === 'approved') progressPercent = 66;
    else progressPercent = 33;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Hero Header matching Screenshot 4 */}
      <div
        className="w-full text-center text-white py-14 px-4 rounded-b-[32px] shadow-sm mb-10"
        style={{
          background: 'linear-gradient(135deg, #1e3a8a 0%, #0d9488 100%)',
        }}
      >
        <div className="max-w-4xl mx-auto">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold mb-4 border border-white/20 bg-white/15 text-white backdrop-blur-sm">
            <MdOutlineTrackChanges className="w-4 h-4" />
            <span>Real-time Booking Tracker</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-3">
            Track Your Diagnostic Order
          </h1>
          <p className="text-sm sm:text-base text-teal-50/85 max-w-xl mx-auto font-normal">
            Enter your booking reference track number or patient phone number to fetch active requests.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Search Bar Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-6 mb-6">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-grow w-full">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Enter Booking Track Number (e.g. SHJ-DG-10023 or 1002)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition shadow-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#ea580c] hover:bg-[#c2410c] active:bg-[#9a3412] text-white text-sm font-bold shadow-sm transition flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
            >
              <MdOutlineTrackChanges className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Track Order'}</span>
            </button>
          </form>
        </div>

        {/* Victory Success Alert Banner */}
        {(isSuccess || hasSearched) && data && (
          <div className="mb-6 rounded-2xl p-5 border-l-4 border-emerald-500 bg-emerald-500/10 flex items-start gap-3.5 shadow-sm">
            <FiCheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Booking Completed Successfully!</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We have successfully verified your OTP and recorded your booking reference. Your tracking details are shown below. Please save this track number for future reference.
              </p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Booking Details Card */}
        {data && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 sm:p-8 space-y-8">
            {/* Top row: Tracking Number & Status Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  TRACKING NUMBER
                </span>
                <span className="text-2xl sm:text-3xl font-black text-blue-600 tracking-tight font-mono">
                  {data.booking_number || `SHJ-DG-${data.id}`}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  BOOKING STATUS
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <FiCheckCircle className="w-3.5 h-3.5" />
                  <span>
                    {data.status === 'complete' || data.status === 'approved' || data.status === 'pending'
                      ? 'Verified & Active'
                      : data.status.toUpperCase()}
                  </span>
                </span>
              </div>
            </div>

            {/* 4-Step Horizontal Progress Tracker matching Screenshot 4 */}
            <div className="py-2">
              <div className="relative flex items-center justify-between">
                {/* Background Connecting Line */}
                <div className="absolute top-6 left-10 right-10 h-1 bg-slate-200 -z-0" />
                {/* Active Progress Fill Line */}
                <div
                  className="absolute top-6 left-10 h-1 bg-emerald-500 -z-0 transition-all duration-500"
                  style={{ width: `calc(${progressPercent}% - 3rem)` }}
                />

                {/* Step 1: Booking Placed */}
                <div className="flex flex-col items-center relative z-10 w-24">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm bg-white border-4 border-slate-200 text-slate-300 shadow-sm">
                    {/* Placeholder circle */}
                  </div>
                  <span className="text-xs font-bold text-slate-800 mt-2 text-center">Booking Placed</span>
                </div>

                {/* Step 2: OTP Verified */}
                <div className="flex flex-col items-center relative z-10 w-24">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm bg-emerald-500 border-4 border-emerald-500 text-white shadow-sm">
                    <FiCheck className="w-5 h-5 stroke-[3]" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 mt-2 text-center">OTP Verified</span>
                </div>

                {/* Step 3: Appointment Confirmed */}
                <div className="flex flex-col items-center relative z-10 w-32">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm bg-emerald-500 border-4 border-emerald-500 text-white shadow-sm">
                    <FiCheck className="w-5 h-5 stroke-[3]" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 mt-2 text-center">
                    Appointment Confirmed
                  </span>
                </div>

                {/* Step 4: Reports Delivered */}
                <div className="flex flex-col items-center relative z-10 w-28">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm border-4 shadow-sm ${
                      isComplete
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-blue-600 border-blue-600 text-white'
                    }`}
                  >
                    <FiDownload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-blue-600 mt-2 text-center">
                    Reports Delivered
                  </span>
                </div>
              </div>
            </div>

            {/* 2-Column Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
              {/* Left Column: Patient & Visit Information */}
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="text-blue-600">👤</span> Patient & Visit Information
                </h4>
                <dl className="space-y-2 text-xs sm:text-sm">
                  <div className="flex">
                    <dt className="w-36 text-slate-400 font-medium shrink-0">Patient Name:</dt>
                    <dd className="font-bold text-slate-800">{data.name}</dd>
                  </div>
                  <div className="flex">
                    <dt className="w-36 text-slate-400 font-medium shrink-0">Contact Phone:</dt>
                    <dd className="font-bold text-slate-800">{data.phone}</dd>
                  </div>
                  <div className="flex">
                    <dt className="w-36 text-slate-400 font-medium shrink-0">Preferred Date:</dt>
                    <dd className="font-bold text-slate-800">{data.requested_date || 'N/A'}</dd>
                  </div>
                  <div className="flex">
                    <dt className="w-36 text-slate-400 font-medium shrink-0">Visit Type:</dt>
                    <dd className="font-bold text-slate-800">
                      {data.has_home_collection ? 'Home Sample Collection' : 'In-Center Visit'}
                    </dd>
                  </div>
                  {data.has_home_collection && (
                    <div className="flex">
                      <dt className="w-36 text-slate-400 font-medium shrink-0">Address:</dt>
                      <dd className="font-bold text-slate-800">{data.address || 'N/A'}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Right Column: Clinic & Diagnostic Center */}
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="text-blue-600">🏪</span> Clinic & Diagnostic Center
                </h4>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-lg shrink-0 overflow-hidden shadow-sm">
                    {data.diagnostic?.image_url ? (
                      <img
                        src={data.diagnostic.image_url}
                        alt="Lab"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      'S'
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate">
                      {data.diagnostic?.name || data.lab_name || 'Sohojogi Best Lab Partner'}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <FiMapPin className="text-rose-500 w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {data.diagnostic?.upazila ? `${data.diagnostic.upazila}, ` : ''}
                        {data.diagnostic?.district || data.diagnostic?.address || 'Rangpur'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-500 pl-1">
                  Diagnostic Support Phone:{' '}
                  <span className="font-bold text-slate-800">
                    {data.diagnostic?.phone || '01798827570'}
                  </span>
                </div>
              </div>
            </div>

            {/* Booked Tests & Pricing Table */}
            <div className="pt-6 border-t border-slate-100">
              <h4 className="text-sm font-extrabold text-slate-900 mb-4">Booked Tests & Pricing</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                      <th className="pb-3 text-left">Test Details</th>
                      <th className="pb-3 text-center sm:text-right">Preparation Required</th>
                      <th className="pb-3 text-right">Test Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.tests && data.tests.length > 0 ? (
                      data.tests.map((t: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition">
                          <td className="py-3.5 pr-4">
                            <div className="font-bold text-slate-900 text-xs sm:text-sm">
                              {t.name || t.test_name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {data.diagnostic?.name || t.center_name || 'Hypertension & Research Center, Rangpur'}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-center sm:text-right text-xs text-slate-500">
                            {t.preparation_instructions || 'No preparation requirements'}
                          </td>
                          <td className="py-3.5 pl-4 text-right font-bold text-slate-900 text-xs sm:text-sm">
                            ৳{Number(t.price || 0).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-4 text-center text-slate-400">
                          No tests details attached.
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} className="pt-5 pb-1 text-right text-xs text-slate-500">
                        Subtotal:
                      </td>
                      <td className="pt-5 pb-1 text-right font-bold text-slate-900 text-xs sm:text-sm">
                        ৳{Number(data.subtotal || 0).toLocaleString()}
                      </td>
                    </tr>
                    {data.has_home_collection && (
                      <tr>
                        <td colSpan={2} className="py-1 text-right text-xs text-slate-500">
                          Home Collection Charge:
                        </td>
                        <td className="py-1 text-right font-bold text-emerald-600 text-xs sm:text-sm">
                          ৳{Number(data.home_collection_charge || 0).toLocaleString()}
                        </td>
                      </tr>
                    )}
                    <tr className="border-t border-slate-200">
                      <td colSpan={2} className="pt-3 text-right font-bold text-slate-900 text-sm sm:text-base">
                        Grand Total:
                      </td>
                      <td className="pt-3 text-right font-black text-blue-600 text-base sm:text-lg">
                        ৳{Number(data.grand_total || 0).toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Back link */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                href="/eshastho/home-collection-tests"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition"
              >
                <FiArrowLeft /> Book More Pathology Tests
              </Link>
            </div>
          </div>
        )}

        {/* Empty state when searched but not found */}
        {hasSearched && !loading && !data && !error && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <span className="text-5xl text-slate-300 block mb-3">📋</span>
            <h4 className="font-bold text-slate-900 text-base mb-1">Booking Order Not Found</h4>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              We couldn&apos;t find any diagnostic booking request matching track reference number &quot;{query}&quot;. Please double-check spelling or enter another reference code.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading order tracker...</div>}>
      <TrackingContent />
    </Suspense>
  );
}
