"use client";

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import { Skeleton, CardGridSkeleton } from '@/components/common/Skeleton';
import { hospitalApi } from '@/lib/api';

function HospitalDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const hospitalSlug = unwrappedParams.id;

  const [hospital, setHospital] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHospital() {
      try {
        setLoading(true);
        const data = await hospitalApi.getBySlug(hospitalSlug);
        setHospital(data);
      } catch (err) {
        console.error("Error loading hospital:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHospital();
  }, [hospitalSlug]);

  if (loading) {
    return (
      <div className="page-container py-12">
        <div className="card-tl !border-0 mb-6 p-4 sm:p-6">
          <div className="flex items-center gap-6">
            <div className="skeleton-circle shrink-0" style={{ width: '80px', height: '80px' }} />
            <div className="flex-1">
              <Skeleton width="50%" height="28px" className="mb-2" />
              <Skeleton width="70%" height="16px" className="mb-2" />
              <Skeleton width="40%" height="14px" />
            </div>
          </div>
        </div>
        <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2">
          <CardGridSkeleton count={2} columns="" />
        </div>
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="page-container py-12 text-center">
        <h4 className="text-xl font-bold text-slate-900">হাসপাতাল খুঁজে পাওয়া যায়নি</h4>
        <Link href="/eshastho/hospitals" className="btn-outline-success btn-sm mt-4 inline-block">
          হাসপাতাল তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-12">
      <div className="page-container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6">
          <ol className="flex flex-wrap list-none gap-1 p-0 text-sm text-slate-500">
            <li><Link href="/" className="text-slate-500 no-underline hover:text-brand">Home</Link><span className="mx-1">/</span></li>
            <li><Link href="/eshastho/hospitals" className="text-slate-500 no-underline hover:text-brand">Hospitals</Link><span className="mx-1">/</span></li>
            <li aria-current="page" className="text-slate-700">{hospital.name}</li>
          </ol>
        </nav>

        {/* Hospital Hero Banner */}
        <div className="card-tl mb-6 p-4 sm:p-6 md:p-12">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <span className="badge-green">
              <i className="bi bi-clock mr-1"></i> {hospital.opening_hours}
            </span>
            <span className="badge-slate border border-slate-200">
              {hospital.district?.name}
            </span>
          </div>

          <h2 className="mb-2 text-2xl font-bold text-slate-900 sm:text-3xl">{hospital.name}</h2>
          <p className="mb-4 text-sm text-slate-500">
            <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i> {hospital.address}
          </p>

          <p className="mb-6 text-sm text-slate-500" style={{ maxWidth: '850px' }}>
            {hospital.description}
          </p>

          <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-sm text-slate-500">
            <div><i className="bi bi-telephone-fill mr-1 text-emerald-600"></i> <strong>হটলাইন:</strong> {hospital.phone_primary}</div>
            {hospital.email && <div><i className="bi bi-envelope mr-1 text-blue-600"></i> <strong>ইমেইল:</strong> {hospital.email}</div>}
            {hospital.website && <div><i className="bi bi-globe mr-1 text-slate-500"></i> <a href={hospital.website} target="_blank" rel="noreferrer" className="text-slate-500 no-underline">{hospital.website}</a></div>}
          </div>
        </div>

        {/* Available Facilities & Associated Doctors */}
        <div id="doctors" className="grid grid-cols-1 gap-6 lg:grid-cols-12 scroll-mt-20">
          {/* Facilities Column */}
          <div className="lg:col-span-4">
            <div className="card-tl h-full p-4 sm:p-6">
              <h5 className="mb-3 text-lg font-bold text-slate-900 flex items-center gap-2">
                <i className="bi bi-shield-plus text-emerald-600"></i>
                উপলব্ধ সেবাসমূহ (Facilities)
              </h5>
              <ul className="mb-0 list-none p-0">
                {hospital.facilities && hospital.facilities.length > 0 ? (
                  hospital.facilities.map((facility: string, idx: number) => (
                    <li key={idx} className="flex items-center border-b border-slate-100 py-2.5 text-sm text-slate-700 last:border-b-0">
                      <i className="bi bi-check2-circle mr-2 text-lg text-emerald-600"></i>
                      <strong className="text-slate-800">{facility}</strong>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-500">সেবার তালিকা শীঘ্রই আপডেট হবে।</li>
                )}
              </ul>
            </div>
          </div>

          {/* Associated Doctors & Chambers Column */}
          <div className="lg:col-span-8">
            <div className="card-tl p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h5 className="mb-1 text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <i className="bi bi-person-badge-fill text-emerald-600"></i>
                    হাসপাতালে রোগী দেখছেন এমন ডাক্তারবৃন্দ
                  </h5>
                  <p className="mb-0 text-xs text-slate-500">
                    সরাসরি অ্যাপয়েন্টমেন্ট বুকিং করুন এবং নির্ধারিত সময়ে চেম্বারে পরামর্শ নিন
                  </p>
                </div>
                {hospital.chambers && hospital.chambers.length > 0 && (
                  <span className="badge-green rounded-full px-3 py-1 text-xs font-bold">
                    {hospital.chambers.length} জন বিশেষজ্ঞ
                  </span>
                )}
              </div>

              {hospital.chambers && hospital.chambers.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {hospital.chambers.map((chamber: any) => {
                    const doc = chamber.doctor;
                    const specializations = doc?.specializations || [];
                    const qualifications = doc?.qualifications || [];
                    const schedules = chamber.schedules || [];

                    return (
                      <div
                        key={chamber.id}
                        className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                          {/* Doctor Avatar */}
                          <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-100 bg-emerald-50 shadow-2xs">
                            <img
                              src={doc?.profile_photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc?.name || 'Doctor')}&background=14532d&color=ffffff&bold=true`}
                              alt={doc?.name || 'Doctor'}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doc?.name || 'Doctor')}&background=14532d&color=ffffff&bold=true`;
                              }}
                            />
                          </div>

                          {/* Doctor Details */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h6 className="text-base sm:text-lg font-extrabold text-slate-900 mb-0">
                                <Link href={`/doctor/${doc?.slug}`} className="text-slate-900 no-underline hover:text-emerald-700 transition">
                                  {doc?.name}
                                </Link>
                              </h6>
                              {doc?.bmdc_number && (
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                                  BMDC: {doc.bmdc_number}
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-600 mb-1 leading-snug">
                              {doc?.designation}
                            </p>

                            {qualifications.length > 0 && (
                              <p className="text-[11px] text-slate-500 mb-2 truncate">
                                {qualifications.map((q: any) => q.degree).join(', ')}
                              </p>
                            )}

                            {/* Specialization Tags */}
                            {specializations.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-2.5">
                                {specializations.map((spec: any, sIdx: number) => (
                                  <span
                                    key={sIdx}
                                    className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800"
                                  >
                                    <span>🩺</span>
                                    <span>{typeof spec === 'string' ? spec : (spec.bn_name || spec.name)}</span>
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Chamber & Schedules Info */}
                            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-xs text-slate-700 space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                                <i className="bi bi-geo-alt-fill text-emerald-600 text-[11px]"></i>
                                <span>{chamber.name}</span>
                              </div>
                              {schedules.length > 0 && (
                                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                                  <i className="bi bi-clock-history text-slate-400"></i>
                                  <span>
                                    {schedules.map((s: any) => `${s.day_of_week} (${s.start_time}-${s.end_time})`).slice(0, 3).join(', ')}
                                  </span>
                                </div>
                              )}
                              {chamber.serial_phone && (
                                <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                                  <i className="bi bi-telephone-fill text-slate-400"></i>
                                  <span>সিরিয়াল: {chamber.serial_phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons & Fee Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xs text-slate-500 font-medium">পরামর্শ ফি:</span>
                            <span className="text-base font-extrabold text-emerald-700">
                              ৳ {chamber.new_patient_fee}
                            </span>
                            {chamber.old_patient_fee && (
                              <span className="text-[11px] text-slate-400">
                                (পুরাতন রোগী: ৳{chamber.old_patient_fee})
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              href={`/doctor/${doc?.slug}`}
                              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition"
                            >
                              প্রোফাইল
                            </Link>
                            <Link
                              href={`/doctor/${doc?.slug}?chamber_id=${chamber.id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] hover:bg-[#15803d] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition"
                            >
                              <i className="bi bi-calendar-check"></i>
                              <span>অ্যাপয়েন্টমেন্ট নিন</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-slate-500">
                  <i className="bi bi-person-x mb-2 block text-4xl text-slate-400"></i>
                  <p className="font-semibold text-slate-700 mb-1">বর্তমানে কোনো চেম্বার বরাদ্দ নেই</p>
                  <p className="text-xs text-slate-500 mb-3">আমাদের বিশেষজ্ঞ ডাক্তার ডিরেক্টরি থেকে ডাক্তার খুঁজুন</p>
                  <Link href="/doctor" className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700">
                    <span>সকল ডাক্তার দেখুন</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HospitalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="page-container py-12 text-center"><div className="spinner text-blue-600" role="status"></div></div>}>
      <HospitalDetailContent params={params} />
    </Suspense>
  );
}
