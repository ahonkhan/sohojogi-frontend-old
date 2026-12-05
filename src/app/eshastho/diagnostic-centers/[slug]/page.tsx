"use client";

import React, { useEffect, useState, use, Suspense } from 'react';
import Link from 'next/link';
import { Skeleton, CardGridSkeleton } from '@/components/common/Skeleton';
import { diagnosticApi, homeCollectionApi } from '@/lib/api';

const DEFAULT_FALLBACK_TESTS = [
  { id: 101, name: 'Random Blood Sugar (RBS) with CUS', category_name: 'Biochemical', rate: 150, specimen: 'Blood & Urine', report_delivery_time: '2-4 Hours', short_description: 'Instant blood glucose test along with complete urine screening for diabetes evaluation.' },
  { id: 102, name: 'Fasting Blood Sugar (FBS) with CUS', category_name: 'Biochemical', rate: 150, specimen: 'Blood & Urine', report_delivery_time: '2-4 Hours', short_description: 'Fasting glucose level assessment requires 8 to 10 hours overnight fasting.' },
  { id: 106, name: 'HbA1c (Glycated Hemoglobin)', category_name: 'Biochemical', rate: 1000, specimen: 'EDTA Whole Blood', report_delivery_time: 'Same Day', short_description: 'Glycated hemoglobin test estimating your 3-month average blood glucose control.' },
  { id: 107, name: 'Serum Creatinine (Kidney Function)', category_name: 'Biochemical', rate: 400, specimen: 'Serum Blood', report_delivery_time: '3-5 Hours', short_description: 'Biomarker to evaluate renal health, kidney glomerular filtration rate.' },
  { id: 108, name: 'SGPT / ALT (Liver Function)', category_name: 'Biochemical', rate: 400, specimen: 'Serum Blood', report_delivery_time: '3-5 Hours', short_description: 'Enzyme assay measuring acute or chronic liver health and inflammation.' },
  { id: 201, name: 'Complete Blood Count (CBC) with ESR', category_name: 'Clinical Pathology', rate: 450, specimen: 'EDTA Blood', report_delivery_time: '4 Hours', short_description: 'Comprehensive analysis of RBC, WBC, Hemoglobin, Platelets and ESR.' },
  { id: 202, name: 'Urine Routine Examination (R/E)', category_name: 'Clinical Pathology', rate: 200, specimen: 'Urine Sample', report_delivery_time: '2-3 Hours', short_description: 'Physical, chemical, and microscopic examination of urine.' },
  { id: 301, name: 'Lipid Profile Complete', category_name: 'Hematology', rate: 1200, specimen: 'Serum Blood', report_delivery_time: 'Same Day', short_description: 'Cholesterol, Triglycerides, HDL, LDL, and VLDL assessment.' },
  { id: 401, name: 'Thyroid Panel (TSH, FT3, FT4)', category_name: 'Hormone', rate: 1500, specimen: 'Serum Blood', report_delivery_time: '24 Hours', short_description: 'Full thyroid profile evaluating metabolic regulation.' },
  { id: 501, name: 'Serum Electrolytes (Na+, K+, Cl-)', category_name: 'Biochemical', rate: 850, specimen: 'Serum Blood', report_delivery_time: '4 Hours', short_description: 'Assesses body fluid balance and acid-base status.' },
  { id: 502, name: 'Serum Uric Acid', category_name: 'Biochemical', rate: 350, specimen: 'Serum Blood', report_delivery_time: '3-4 Hours', short_description: 'Screening for hyperuricemia, gout, and metabolic health.' },
  { id: 503, name: 'Digital Chest X-Ray (P/A View)', category_name: 'Radiology', rate: 600, specimen: 'Imaging', report_delivery_time: 'Same Day', short_description: 'High-resolution digital chest radiography for pulmonary evaluation.' },
];

function DiagnosticDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const unwrappedParams = use(params);
  const slug = unwrappedParams.slug;

  const [diagnostic, setDiagnostic] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testSearch, setTestSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTestIds, setExpandedTestIds] = useState<Record<number, boolean>>({});

  // On-page Test Booking Modal States
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingTests, setBookingTests] = useState<any[]>([]);
  const [collectionType, setCollectionType] = useState<'center' | 'home'>('center');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAddress, setPatientAddress] = useState('');
  const [requestedDate, setRequestedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('Morning (8:00 AM - 11:00 AM)');
  const [patientNotes, setPatientNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [showAddTestMenu, setShowAddTestMenu] = useState(false);

  const toggleTestDetails = (id: number) => {
    setExpandedTestIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenBooking = (test: any) => {
    setBookingTests([test]);
    setBookingError(null);
    setBookingSuccess(null);
    setIsBookingModalOpen(true);
  };

  const handleAddMoreTest = (test: any) => {
    if (!bookingTests.some((t) => t.id === test.id)) {
      setBookingTests((prev) => [...prev, test]);
    }
    setShowAddTestMenu(false);
  };

  const handleRemoveTest = (testId: number) => {
    if (bookingTests.length <= 1) {
      alert('কমপক্ষে একটি টেস্ট বুকিংয়ে থাকতে হবে।');
      return;
    }
    setBookingTests((prev) => prev.filter((t) => t.id !== testId));
  };

  useEffect(() => {
    async function loadDiagnostic() {
      try {
        setLoading(true);
        const data = await diagnosticApi.getBySlug(slug);
        setDiagnostic(data);
      } catch (err) {
        console.error("Error loading diagnostic:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDiagnostic();
  }, [slug]);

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

  if (!diagnostic) {
    return (
      <div className="page-container py-12 text-center">
        <h4 className="text-xl font-bold text-slate-900">ডায়াগনস্টিক সেন্টার পাওয়া যায়নি</h4>
        <Link href="/eshastho/diagnostic-centers" className="btn-outline btn-sm mt-4 inline-block">
          ডায়াগনস্টিক তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  const rawTests = (diagnostic?.available_tests && diagnostic.available_tests.length > 0)
    ? diagnostic.available_tests
    : DEFAULT_FALLBACK_TESTS;

  const testCategories: string[] = ['all', ...Array.from(new Set(rawTests.map((t: any) => t.category_name).filter(Boolean))) as string[]];

  const filteredTests = rawTests.filter((test: any) => {
    const matchesSearch = !testSearch || test.name?.toLowerCase().includes(testSearch.toLowerCase()) || test.specimen?.toLowerCase().includes(testSearch.toLowerCase());
    const matchesCat = selectedCategory === 'all' || test.category_name === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const testsSubtotal = bookingTests.reduce((sum, t) => sum + (Number(t.rate) || 0), 0);
  const collectionCharge = collectionType === 'home' ? (Number(diagnostic?.home_collection_charge) || 100) : 0;
  const grandTotal = testsSubtotal + collectionCharge;
  const otherAvailableTests = rawTests.filter(
    (rt: any) => !bookingTests.some((bt) => bt.id === rt.id)
  );

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!patientName.trim()) {
      setBookingError('অনুগ্রহ করে রোগীর পূর্ণ নাম লিখুন।');
      return;
    }
    const phoneClean = patientPhone.trim().replace(/\D/g, '');
    const phoneRegex = /^01[3-9]\d{8}$/;
    if (!phoneRegex.test(phoneClean)) {
      setBookingError('সঠিক ১১ ডিজিটের মোবাইল নম্বর প্রদান করুন (যেমন: 017XXXXXXXX)।');
      return;
    }
    if (!requestedDate) {
      setBookingError('অনুগ্রহ করে পরীক্ষার তারিখ নির্বাচন করুন।');
      return;
    }

    const effectiveAddress = patientAddress.trim() || (collectionType === 'center' ? `${diagnostic.name}, ${diagnostic.address || 'সেন্টার'}` : '');
    if (collectionType === 'home' && !effectiveAddress) {
      setBookingError('হোম স্যাম্পল কালেকশনের জন্য আপনার পূর্ণ ঠিকানা লিখুন।');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: patientName.trim(),
        phone: phoneClean,
        address: effectiveAddress,
        district_id: diagnostic.district_id || diagnostic.district?.id || null,
        upazila_id: diagnostic.upazila_id || diagnostic.upazila?.id || null,
        requested_date: requestedDate,
        time_slot: timeSlot,
        patient_notes: patientNotes.trim() || null,
        diagnostic_id: diagnostic.id || null,
        has_home_collection: collectionType === 'home',
        home_collection_charge: collectionCharge,
        tests: bookingTests.map((t) => ({
          id: t.id,
          name: t.name,
          price: Number(t.rate) || 0,
          specimen: t.specimen || 'Blood Sample',
        })),
      };

      const res = await homeCollectionApi.book(payload);
      if (res?.data?.booking_number || res?.success) {
        setBookingSuccess({
          booking_number: res.data?.booking_number || 'SHJ-DG-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          name: patientName.trim(),
          phone: phoneClean,
          tests: [...bookingTests],
          total: grandTotal,
          date: requestedDate,
          time_slot: timeSlot,
          type: collectionType,
          center_name: diagnostic.name,
        });
      } else {
        throw new Error(res?.message || 'বুকিং সম্পন্ন করতে ব্যর্থ হয়েছে।');
      }
    } catch (err: any) {
      console.error('Booking submission error:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'বুকিং সম্পন্ন করা যায়নি। পুনরায় চেষ্টা করুন।';
      setBookingError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 py-12">
      <div className="page-container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6">
          <ol className="flex flex-wrap list-none gap-1 p-0 text-sm text-slate-500">
            <li><Link href="/" className="text-slate-500 no-underline hover:text-brand">Home</Link><span className="mx-1">/</span></li>
            <li><Link href="/eshastho/diagnostic-centers" className="text-slate-500 no-underline hover:text-brand">Diagnostics</Link><span className="mx-1">/</span></li>
            <li aria-current="page" className="text-slate-700">{diagnostic.name}</li>
          </ol>
        </nav>

        {/* Center Banner Card */}
        <div className="card-tl mb-6 p-4 sm:p-6 md:p-12">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <span className="badge-blue">
              <i className="bi bi-clock mr-1"></i> {diagnostic.opening_hours}
            </span>
            <span className="badge-slate border border-slate-200">
              {diagnostic.district?.name}
            </span>
          </div>

          <h2 className="mb-2 text-2xl font-bold text-slate-900 sm:text-3xl">{diagnostic.name}</h2>
          <p className="mb-4 text-sm text-slate-500">
            <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i> {diagnostic.address}
          </p>

          <p className="mb-6 text-sm text-slate-500" style={{ maxWidth: '850px' }}>
            {diagnostic.description}
          </p>

          <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-sm text-slate-500">
            <div><i className="bi bi-telephone-fill mr-1 text-blue-600"></i> <strong>হটলাইন:</strong> {diagnostic.phone_primary}</div>
            {diagnostic.email && <div><i className="bi bi-envelope mr-1 text-slate-500"></i> <strong>ইমেইল:</strong> {diagnostic.email}</div>}
            {diagnostic.website && <div><i className="bi bi-globe mr-1 text-slate-500"></i> <a href={diagnostic.website} target="_blank" rel="noreferrer" className="text-slate-500 no-underline">{diagnostic.website}</a></div>}
          </div>
        </div>

        {/* Quick Jump Buttons */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <a
            href="#tests"
            className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-sky-700"
          >
            <i className="bi bi-droplet-half"></i>
            <span>উপলব্ধ টেস্টসমূহ ({filteredTests.length})</span>
          </a>
          <a
            href="#doctors"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs transition hover:bg-emerald-50"
          >
            <i className="bi bi-person-badge-fill text-emerald-600"></i>
            <span>ডাক্তারবৃন্দ ও চেম্বার ({diagnostic.chambers?.length || 0})</span>
          </a>
        </div>

        {/* ======================================================== */}
        {/* 1. AVAILABLE TESTS SECTION (PROMINENT GRID)              */}
        {/* ======================================================== */}
        <div id="tests" className="card-tl mb-8 p-4 sm:p-6 scroll-mt-20">
          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-xl font-extrabold text-slate-900 flex items-center gap-2 mb-1">
                <i className="bi bi-droplet-half text-sky-600"></i>
                উপলব্ধ ডায়াগনস্টিক টেস্ট ও পরীক্ষা (Available Tests)
              </h4>
              <p className="text-xs text-slate-500 mb-0">
                এই ডায়াগনস্টিক সেন্টারের সকল ল্যাব টেস্টের রেট, নমুনা ও রিপোর্ট ডেলিভারি সময়সূচী
              </p>
            </div>

            {/* Test Search */}
            <div className="relative w-full md:w-72">
              <i className="bi bi-search absolute left-3 top-2.5 text-slate-400 text-xs"></i>
              <input
                type="text"
                placeholder="টেস্ট সার্চ করুন..."
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {testCategories.map((cat: string) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'সকল ক্যাটাগরি' : cat}
                </button>
              );
            })}
          </div>

          {/* Tests Grid */}
          {filteredTests.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <i className="bi bi-search mb-2 block text-4xl text-slate-300"></i>
              <p className="text-sm font-semibold">কোনো টেস্ট পাওয়া যায়নি।</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTests.map((test: any, idx: number) => {
                const isExpanded = !!expandedTestIds[test.id || idx];
                return (
                  <div
                    key={test.id || idx}
                    className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-md hover:border-sky-300 transition-all"
                  >
                    <div>
                      {/* Specimen / Category Tag */}
                      <div className="mb-2 flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-800">
                          <span>🧪</span> {test.specimen || 'নমুনা: রক্ত/ইউরিন'}
                        </span>
                        {test.category_name && (
                          <span className="text-[10px] text-slate-400 font-semibold truncate max-w-[80px]">
                            {test.category_name}
                          </span>
                        )}
                      </div>

                      {/* Test Title */}
                      <h5
                        className="mb-2.5 text-left text-[0.92rem] font-bold leading-snug text-slate-900 group-hover:text-sky-700 transition-colors"
                        style={{ minHeight: '38px' }}
                      >
                        {test.name}
                      </h5>

                      {/* Price & Report Delivery Time Box */}
                      <div className="mb-3 rounded-xl border border-slate-100 bg-slate-50/90 p-2.5 transition-colors group-hover:border-sky-100 group-hover:bg-sky-50/30">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              মূল্য / ফি
                            </span>
                            <span className="text-base font-extrabold text-sky-700 sm:text-lg">
                              ৳{Number(test.rate).toLocaleString()}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              রিপোর্ট ডেলিভারি
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 shadow-2xs">
                              <i className="bi bi-clock-history text-sky-600"></i>
                              <span>{test.report_delivery_time || 'Same Day'}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="mt-1 border-t border-slate-100 pt-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleTestDetails(test.id || idx)}
                          className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[0.78rem] font-semibold text-slate-500 transition hover:text-sky-700"
                        >
                          <span>{isExpanded ? 'লুকান' : 'বিস্তারিত'}</span>
                          <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`} style={{ fontSize: '10px' }}></i>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenBooking(test)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition active:scale-95"
                        >
                          <i className="bi bi-cart-plus text-xs"></i>
                          <span>টেস্ট বুক করুন</span>
                        </button>
                      </div>

                      {/* Collapsible Details */}
                      {isExpanded && (
                        <div className="mt-2.5 rounded-lg border border-slate-100 bg-white p-2.5 text-left text-[0.78rem] leading-[1.45] text-slate-600 animate-in fade-in duration-150">
                          <div className="mb-1">
                            <strong className="text-slate-900">নমুনা (Specimen):</strong> {test.specimen || 'Blood Sample'}
                          </div>
                          <div className="mb-1">
                            <strong className="text-slate-900">রিপোর্ট প্রদান:</strong> {test.report_delivery_time || 'Same Day'}
                          </div>
                          {test.short_description && (
                            <p className="mb-0 text-[0.75rem] text-slate-500">
                              {test.short_description}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* 2. ASSOCIATED DOCTOR CHAMBERS SECTION                   */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Services Column */}
          <div className="lg:col-span-4">
            <div className="card-tl h-full p-4 sm:p-6">
              <h5 className="mb-3 text-lg font-bold text-slate-900">
                <i className="bi bi-shield-check mr-2 text-sky-600"></i>
                প্রধান টেস্ট ক্যাটাগরি ও সার্ভিস
              </h5>
              <ul className="mb-0 list-none p-0">
                {diagnostic.services && diagnostic.services.length > 0 ? (
                  diagnostic.services.map((service: string, idx: number) => (
                    <li key={idx} className="flex items-center border-b border-slate-100 py-2.5 text-sm text-slate-700 last:border-b-0">
                      <i className="bi bi-check2-circle mr-2 text-xl text-sky-600"></i>
                      <strong className="text-slate-800">{service}</strong>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-500">সার্ভিসের তালিকা শীঘ্রই আপডেট হবে।</li>
                )}
              </ul>
            </div>
          </div>

          {/* Associated Doctor Chambers Column */}
          <div id="doctors" className="lg:col-span-8 scroll-mt-20">
            <div className="card-tl p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h5 className="mb-1 text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <i className="bi bi-person-badge-fill text-emerald-600"></i>
                    এই সেন্টারে কর্মরত ডাক্তার ও চেম্বার
                  </h5>
                  <p className="mb-0 text-xs text-slate-500">
                    সরাসরি অ্যাপয়েন্টমেন্ট বুকিং করুন এবং নির্ধারিত চেম্বারে পরামর্শ নিন
                  </p>
                </div>
                {diagnostic.chambers && diagnostic.chambers.length > 0 && (
                  <span className="badge-green rounded-full px-3 py-1 text-xs font-bold">
                    {diagnostic.chambers.length} জন ডাক্তার
                  </span>
                )}
              </div>

              {diagnostic.chambers && diagnostic.chambers.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {diagnostic.chambers.map((chamber: any) => {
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
                              src={doc?.profile_photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc?.name || 'Doctor')}&background=0284c7&color=ffffff&bold=true`}
                              alt={doc?.name || 'Doctor'}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doc?.name || 'Doctor')}&background=0284c7&color=ffffff&bold=true`;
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
                                    className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-200/80 px-2 py-0.5 text-[10.5px] font-bold text-sky-800"
                                  >
                                    <span>🩺</span>
                                    <span>{typeof spec === 'string' ? spec : (spec.bn_name || spec.name)}</span>
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Chamber & Schedules Info */}
                            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-xs text-slate-700 space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-sky-800">
                                <i className="bi bi-geo-alt-fill text-sky-600 text-[11px]"></i>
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
                  <p className="font-semibold text-slate-700 mb-1">বর্তমানে কোনো ডাক্তার চেম্বার বরাদ্দ নেই</p>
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

        {/* ======================================================== */}
        {/* 3. ON-PAGE TEST BOOKING MODAL                            */}
        {/* ======================================================== */}
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 shadow-2xs">
                    <i className="bi bi-droplet-half text-lg"></i>
                  </div>
                  <div>
                    <h5 className="mb-0 text-base font-extrabold text-slate-900">ডায়াগনস্টিক টেস্ট বুকিং</h5>
                    <p className="mb-0 text-xs text-slate-500 truncate max-w-xs sm:max-w-md">
                      {diagnostic.name}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsBookingModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
                >
                  <i className="bi bi-x-lg text-sm"></i>
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
                {bookingSuccess ? (
                  /* ================= SUCCESS STATE ================= */
                  <div className="py-4 text-center space-y-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
                      <i className="bi bi-check2-circle text-4xl"></i>
                    </div>

                    <div>
                      <h4 className="text-xl font-extrabold text-slate-900 mb-1">
                        আপনার টেস্ট বুকিং সফল হয়েছে!
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        আপনার টেস্ট বুকিং আবেদন সফলভাবে গ্রহণ করা হয়েছে। সেন্টারের প্রতিনিধি শীঘ্রই নিশ্চিতকরণের জন্য কল করবেন।
                      </p>
                    </div>

                    {/* Booking Tracking Box */}
                    <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/80 p-4 text-center">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                        বুকিং ট্র্যাকিং নম্বর
                      </span>
                      <span className="text-xl sm:text-2xl font-black text-emerald-800 tracking-wider">
                        {bookingSuccess.booking_number}
                      </span>
                    </div>

                    {/* Summary Card */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-700 space-y-2">
                      <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-slate-500">রোগীর নাম ও ফোন:</span>
                        <span className="font-bold text-slate-900">{bookingSuccess.name} ({bookingSuccess.phone})</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-slate-500">ডায়াগনস্টিক সেন্টার:</span>
                        <span className="font-bold text-slate-900 truncate max-w-[220px]">{bookingSuccess.center_name}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-slate-500">সার্ভিস মাধ্যম:</span>
                        <span className="font-bold text-emerald-700">
                          {bookingSuccess.type === 'home' ? '🏠 হোম স্যাম্পল কালেকশন' : '🏥 সেন্টারে গিয়ে পরীক্ষা'}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-slate-500">তারিখ ও শিফট:</span>
                        <span className="font-bold text-slate-900">{bookingSuccess.date} ({bookingSuccess.time_slot})</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                        <span className="text-slate-500">বুককৃত টেস্ট ({bookingSuccess.tests.length}টি):</span>
                        <span className="font-semibold text-slate-800 text-right">
                          {bookingSuccess.tests.map((t: any) => t.name).join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 text-sm font-extrabold text-slate-900">
                        <span>সর্বমোট প্রদেয়:</span>
                        <span className="text-emerald-700">৳{Number(bookingSuccess.total).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                      <Link
                        href={`/eshastho/diagnostic-centers/track?id=${encodeURIComponent(bookingSuccess.booking_number)}&phone=${encodeURIComponent(bookingSuccess.phone)}&success=1`}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition"
                      >
                        <i className="bi bi-clock-history"></i>
                        <span>অর্ডার ট্র্যাক ও রসিদ দেখুন</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setBookingSuccess(null);
                          setPatientName('');
                          setPatientPhone('');
                          setPatientAddress('');
                          setPatientNotes('');
                          setIsBookingModalOpen(false);
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition"
                      >
                        সম্পন্ন ও বন্ধ করুন
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ================= BOOKING FORM ================= */
                  <form onSubmit={handleConfirmBooking} className="space-y-4">
                    {bookingError && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2 animate-in fade-in">
                        <i className="bi bi-exclamation-circle-fill text-rose-500 shrink-0"></i>
                        <span>{bookingError}</span>
                      </div>
                    )}

                    {/* Selected Tests List */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-slate-700">
                          নির্বাচিত টেস্টসমূহ ({bookingTests.length}টি):
                        </label>

                        {otherAvailableTests.length > 0 && (
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setShowAddTestMenu(!showAddTestMenu)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:text-sky-900 bg-sky-50 border border-sky-200/80 px-2.5 py-1 rounded-lg transition"
                            >
                              <i className="bi bi-plus-circle"></i>
                              <span>আরও টেস্ট যোগ করুন</span>
                            </button>

                            {showAddTestMenu && (
                              <div className="absolute right-0 top-full mt-1 w-64 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-20 space-y-1">
                                {otherAvailableTests.map((ot: any) => (
                                  <button
                                    key={ot.id}
                                    type="button"
                                    onClick={() => handleAddMoreTest(ot)}
                                    className="w-full text-left p-2 rounded-lg hover:bg-sky-50 text-xs flex items-center justify-between gap-1 transition"
                                  >
                                    <div className="truncate pr-1">
                                      <p className="mb-0 font-bold text-slate-800 truncate">{ot.name}</p>
                                      <span className="text-[10px] text-slate-400">{ot.specimen || 'Sample'}</span>
                                    </div>
                                    <span className="text-sky-700 font-extrabold shrink-0 text-xs">
                                      ৳{ot.rate}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        {bookingTests.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-extrabold text-slate-900 block truncate">{t.name}</span>
                              <div className="flex items-center gap-2 text-[10.5px] text-slate-500 mt-0.5">
                                <span>🧪 {t.specimen || 'Blood/Urine'}</span>
                                <span>•</span>
                                <span>⏱ {t.report_delivery_time || 'Same Day'}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-extrabold text-sky-700 text-sm">
                                ৳{Number(t.rate).toLocaleString()}
                              </span>
                              {bookingTests.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveTest(t.id)}
                                  className="text-slate-400 hover:text-red-500 p-1"
                                  title="টেস্ট সরান"
                                >
                                  <i className="bi bi-trash text-xs"></i>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sample Collection Mode Choice */}
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        নমুনা সংগ্রহের মাধ্যম নির্বাচন করুন:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label
                          className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition ${
                            collectionType === 'center'
                              ? 'border-sky-500 bg-sky-50/50 shadow-2xs ring-1 ring-sky-500'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="collection_type"
                            checked={collectionType === 'center'}
                            onChange={() => setCollectionType('center')}
                            className="mt-1 text-sky-600 focus:ring-sky-500"
                          />
                          <div>
                            <span className="block text-xs font-extrabold text-slate-900">
                              🏥 সেন্টারে এসে পরীক্ষা (Lab Visit)
                            </span>
                            <span className="block text-[11px] text-slate-500 mt-0.5">
                              সরাসরি ডায়াগনস্টিক সেন্টারে এসে নমুনা প্রদান করবেন।
                            </span>
                            <span className="inline-block mt-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              ফি: ৳০ (ফ্রি)
                            </span>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition ${
                            collectionType === 'home'
                              ? 'border-emerald-500 bg-emerald-50/50 shadow-2xs ring-1 ring-emerald-500'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="collection_type"
                            checked={collectionType === 'home'}
                            onChange={() => setCollectionType('home')}
                            className="mt-1 text-emerald-600 focus:ring-emerald-500"
                          />
                          <div>
                            <span className="block text-xs font-extrabold text-slate-900">
                              🏠 হোম কালেকশন (Home Collection)
                            </span>
                            <span className="block text-[11px] text-slate-500 mt-0.5">
                              ল্যাব টেকনিশিয়ান আপনার বাসায় গিয়ে স্যাম্পল সংগ্রহ করবেন।
                            </span>
                            <span className="inline-block mt-1 text-[10.5px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                              চার্জ: ৳{diagnostic.home_collection_charge || 100}
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Patient Form Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          রোগীর পূর্ণ নাম <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="যেমন: মোঃ কামরুল ইসলাম"
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          মোবাইল নম্বর <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="017XXXXXXXX"
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          পরীক্ষার তারিখ <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          min={new Date().toISOString().split('T')[0]}
                          value={requestedDate}
                          onChange={(e) => setRequestedDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          সময়সূচী / শিফট <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={timeSlot}
                          onChange={(e) => setTimeSlot(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
                        >
                          <option value="Morning (8:00 AM - 11:00 AM)">সকাল (৮:০০ AM - ১১:০০ AM)</option>
                          <option value="Noon (11:00 AM - 02:00 PM)">দুপুর (১১:০০ AM - ০২:০০ PM)</option>
                          <option value="Afternoon (02:00 PM - 05:00 PM)">বিকাল (০২:০০ PM - ০৫:০০ PM)</option>
                          <option value="Evening (05:00 PM - 08:00 PM)">সন্ধ্যা (০৫:০০ PM - ০৮:০০ PM)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        ঠিকানা {collectionType === 'home' && <span className="text-red-500">* (হোম কালেকশনের জন্য আবশ্যক)</span>}
                      </label>
                      <input
                        type="text"
                        placeholder={
                          collectionType === 'home'
                            ? 'বাসার পূর্ণ ঠিকানা (বাড়ি নং, রোড নং, এলাকা)'
                            : 'বর্তমান এলাকা / শহর (যেমন: ধানমন্ডি, ঢাকা)'
                        }
                        value={patientAddress}
                        onChange={(e) => setPatientAddress(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        রোগী বা প্রেসক্রিপশন নোট (ঐচ্ছিক)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="কোনো বিশেষ নির্দেশনা থাকলে লিখুন (যেমন: ফাস্টিং টেস্ট, ডায়াবেটিস রোগী ইত্যাদি)"
                        value={patientNotes}
                        onChange={(e) => setPatientNotes(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                      />
                    </div>

                    {/* Summary & Price Total Box */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                      <div className="flex justify-between">
                        <span>টেস্টের মোট ফি:</span>
                        <span className="font-bold text-slate-900">৳{testsSubtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>স্যাম্পল কালেকশন চার্জ:</span>
                        <span className="font-bold text-slate-900">
                          {collectionCharge > 0 ? `৳${collectionCharge}` : '৳০ (ফ্রি)'}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200/80 pt-1.5 text-sm font-black text-slate-900">
                        <span>সর্বমোট প্রদেয়:</span>
                        <span className="text-sky-700">৳{grandTotal.toLocaleString()}</span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 mb-0 pt-0.5">
                        * বিল সরাসরি সেন্টারে পরীক্ষা বা নমুনা সংগ্রহের সময় পরিশোধ করা যাবে।
                      </p>
                    </div>

                    {/* Submit Button */}
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsBookingModalOpen(false)}
                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition"
                      >
                        বাতিল
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 px-6 py-2.5 text-xs font-bold text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>বুকিং প্রসেসিং হচ্ছে...</span>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-check-circle"></i>
                            <span>বুকিং নিশ্চিত করুন</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DiagnosticDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="page-container py-12 text-center"><div className="spinner text-blue-600" role="status"></div></div>}>
      <DiagnosticDetailContent params={params} />
    </Suspense>
  );
}
