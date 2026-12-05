"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { useSearchParams } from 'next/navigation';
import { Skeleton, CardGridSkeleton } from '@/components/common/Skeleton';
import { healthCardApi, locationApi } from '@/lib/api';

function HealthCardContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'benefits' | 'apply' | 'track') || 'benefits';

  const [activeTab, setActiveTab] = useState<'benefits' | 'apply' | 'track'>(initialTab);
  const [plan, setPlan] = useState<any>(null);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loadingPlan, setLoadingPlan] = useState(true);

  // Application form fields
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nidNumber, setNidNumber] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [trxId, setTrxId] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [applicationResult, setApplicationResult] = useState<any>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Tracking tab fields
  const [trackQuery, setTrackQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      try {
        setLoadingPlan(true);
        const [planData, dists] = await Promise.all([
          healthCardApi.getPlan(),
          locationApi.getDistricts(),
        ]);
        setPlan(planData);
        setDistricts(dists || []);
      } catch (err) {
        console.error("Health card init error:", err);
      } finally {
        setLoadingPlan(false);
      }
    }

    init();
  }, []);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');

    if (dId) {
      try {
        const upz = await locationApi.getUpazilas(Number(dId));
        setUpazilas(upz || []);
      } catch (err) {
        console.error("Error loading upazilas:", err);
      }
    } else {
      setUpazilas([]);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!applicantName || !phone || !nidNumber || !districtId || !upazilaId || !deliveryAddress || !trxId) {
      setFormError('অনুগ্রহ করে সকল আবশ্যকীয় তথ্য সঠিকভাবে পূরণ করুন।');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('applicant_name', applicantName);
      formData.append('phone', phone);
      if (email) formData.append('email', email);
      formData.append('nid_or_birth_cert', nidNumber);
      formData.append('district_id', districtId);
      formData.append('upazila_id', upazilaId);
      formData.append('delivery_address', deliveryAddress);
      formData.append('payment_method', paymentMethod);
      formData.append('payment_trx_id', trxId);
      if (photoFile) {
        formData.append('applicant_photo', photoFile);
      }

      const res = await healthCardApi.apply(formData);
      setApplicationResult(res.data);
      setActiveTab('apply');
    } catch (err: any) {
      console.error("Application error:", err);
      const errMsg = err.response?.data?.message || 'আবেদন জমা দিতে সমস্যা হয়েছে। তথ্য যাচাই করে পুনরায় চেষ্টা করুন।';
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;

    try {
      setTrackingLoading(true);
      setTrackingError(null);
      setTrackingResult(null);
      const res = await healthCardApi.track(trackQuery.trim());
      setTrackingResult(res);
    } catch (err: any) {
      setTrackingError('কোনো আবেদন খুঁজে পাওয়া যায়নি। অনুগ্রহ করে সঠিক ট্র্যাকিং আইডি প্রদান করুন।');
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <span className="badge badge-blue">জমা পড়েছে (Submitted)</span>;
      case 'under_review':
        return <span className="badge badge-amber">পর্যালোচনা চলছে (Under Review)</span>;
      case 'approved':
        return <span className="badge badge-green">অনুমোদিত (Approved)</span>;
      case 'card_processing':
        return <span className="badge inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-600">কার্ড প্রস্তুত হচ্ছে (Processing)</span>;
      case 'ready_for_delivery':
      case 'dispatched':
        return <span className="badge badge-slate">ডেলিভারিতে আছে (Dispatched)</span>;
      case 'delivered':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">ডেলিভারি সম্পন্ন (Delivered)</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">বাতিল (Rejected)</span>;
      default:
        return <span className="badge badge-slate">{status}</span>;
    }
  };

  return (
    <div className="bg-slate-50 py-12">
      <div className="page-container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6 text-sm text-slate-500">
          <ol className="flex list-none flex-wrap items-center gap-2 p-0">
            <li>
              <Link href="/" className="text-slate-500 no-underline hover:underline">Home</Link>
              <span className="ml-2 text-slate-400">/</span>
            </li>
            <li>
              <Link href="/" className="text-slate-500 no-underline hover:underline">eSastho</Link>
              <span className="ml-2 text-slate-400">/</span>
            </li>
            <li className="font-medium text-slate-700" aria-current="page">সহযোগী হেলথ কার্ড</li>
          </ol>
        </nav>

        {/* Centered Top Heading */}
        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
            <i className="bi bi-credit-card-2-front text-emerald-600"></i>
            <span>Health Card</span>
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-slate-900 sm:text-4xl">
            Your Health, Your Benefits
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Enjoy exclusive healthcare discounts and affordable diagnostic services with your Sohojogi Health Card.
          </p>
        </div>

        {/* Hero Section */}
        <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm md:p-12">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="badge badge-green mb-2 px-3 py-1">
                <i className="bi bi-shield-check mr-1"></i> সিটিজেন হেলথ মেম্বারশিপ
              </span>
              <h2 className="mb-2 text-3xl font-extrabold text-slate-900">সহযোগী হেলথ কার্ড</h2>
              <p className="text-[1.05rem] text-slate-500">
                সারা দেশে আমাদের পার্টনার ডায়াগনস্টিক সেন্টারে আকর্ষণীয় ছাড়, অগ্রাধিকার সিরিয়াল ও জরুরি স্বাস্থ্যসেবা সহায়তা পেতে আজই আবেদন করুন।
              </p>

              <div className="mt-4 flex flex-wrap gap-6 pt-2 text-sm text-slate-500">
                <div><i className="bi bi-clock-history mr-1 text-emerald-600"></i> মেয়াদ: <strong>{plan?.validity_months || 12} মাস (১ বছর)</strong></div>
                <div><i className="bi bi-tag-fill mr-1 text-emerald-600"></i> বার্ষিক ফি: <strong className="text-base text-slate-900">৳ {plan?.annual_fee || '500.00'}</strong></div>
                <div><i className="bi bi-arrow-repeat mr-1 text-emerald-600"></i> নবায়ন ফি: <strong className="text-slate-900">৳ {plan?.renewal_fee || '400.00'}</strong></div>
              </div>
            </div>

            <div className="text-center lg:col-span-4">
              <div className="rounded-2xl p-6 text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #14532D 0%, #16a34a 100%)' }}>
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center">
                    <img 
                      src="/assets/images/logo.jpg" 
                      alt="Sohojogi" 
                      className="h-9 w-auto rounded-lg bg-white p-0.5 object-contain"
                    />
                  </div>
                  <i className="bi bi-credit-card-2-front text-[1.75rem]"></i>
                </div>
                <div className="mb-6 text-left">
                  <small className="block opacity-75">HEALTH CARD NUMBER</small>
                  <span className="font-mono text-xl">SHJ-••••-••••</span>
                </div>
                <div className="flex justify-between text-left text-sm opacity-75">
                  <span>VALIDITY: 1 YEAR</span>
                  <span>ALL BANGLADESH</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2 border-b">
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'benefits' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('benefits')}
          >
            <i className="bi bi-star-fill mr-1"></i> কার্ডের সুবিধাসমূহ
          </button>
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'apply' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('apply')}
          >
            <i className="bi bi-pencil-square mr-1"></i> অনলাইনে আবেদন
          </button>
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'track' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('track')}
          >
            <i className="bi bi-geo-alt-fill mr-1"></i> আবেদন ট্র্যাকিং
          </button>
        </div>

        {/* TAB 1: BENEFITS */}
        {activeTab === 'benefits' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <div className="card-tl h-full rounded-2xl p-6">
                <div className="mb-4 inline-flex rounded-full bg-emerald-50 p-4 text-[1.75rem] text-emerald-600">
                  <i className="bi bi-percent"></i>
                </div>
                <h5 className="mb-2 text-lg font-bold text-slate-900">টেস্টে বিশেষ ছাড়</h5>
                <p className="mb-0 text-sm text-slate-500">
                  সকল পার্টনার প্যাথলজি ও ডায়াগনস্টিক সেন্টারে এমআরআই, সিটি স্ক্যান, এক্স-রে সহ সকল সাধারণ ও বিশেষ রক্ত পরীক্ষায় ২০% থেকে ৩৫% নিশ্চিত ছাড়।
                </p>
              </div>
            </div>

            <div>
              <div className="card-tl h-full rounded-2xl p-6">
                <div className="mb-4 inline-flex rounded-full bg-blue-50 p-4 text-[1.75rem] text-blue-600">
                  <i className="bi bi-calendar2-check"></i>
                </div>
                <h5 className="mb-2 text-lg font-bold text-slate-900">অগ্রাধিকার সিরিয়াল বুকিং</h5>
                <p className="mb-0 text-sm text-slate-500">
                  শীর্ষস্থানীয় হাসপাতালে বিশেষজ্ঞ চিকিৎসকদের চেম্বারে প্রায়োরিটি ভিত্তিতে সিরিয়াল নিশ্চিতকরণ ও ডিজিটাল রিমাইন্ডার সুবিধা।
                </p>
              </div>
            </div>

            <div>
              <div className="card-tl h-full rounded-2xl p-6">
                <div className="mb-4 inline-flex rounded-full bg-red-50 p-4 text-[1.75rem] text-red-600">
                  <i className="bi bi-telephone-plus"></i>
                </div>
                <h5 className="mb-2 text-lg font-bold text-slate-900">জরুরি সহায়তা হটলাইন</h5>
                <p className="mb-0 text-sm text-slate-500">
                  জরুরি পরিস্থিতিতে রক্তদাতা সমন্বয় ও অ্যাম্বুলেন্স সহায়তার জন্য নিবেদিত হেল্পডেস্ক সমন্বয় টিম।
                </p>
              </div>
            </div>

            <div className="mt-4 text-center md:col-span-3">
              <button
                type="button"
                className="btn-primary rounded-xl px-10 py-2.5 font-semibold"
                onClick={() => setActiveTab('apply')}
              >
                এখনই হেলথ কার্ডের জন্য আবেদন করুন &rarr;
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: APPLY FORM */}
        {activeTab === 'apply' && (
          <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-12">
            {applicationResult ? (
              <div className="rounded-xl border border-emerald-600 bg-emerald-50 p-6 text-center">
                <i className="bi bi-check-circle-fill mb-2 block text-[2.5rem] text-emerald-600"></i>
                <h4 className="mb-1 text-xl font-bold text-emerald-600">আবেদন সফলভাবে গৃহীত হয়েছে!</h4>
                <p className="mb-6 text-sm text-slate-500">
                  আপনার ট্র্যাকিং আইডি সংরক্ষণ করে রাখুন। অ্যাডমিন ভেরিফিকেশন শেষে কার্ড প্রিন্ট ও ডেলিভারির জন্য পাঠানো হবে।
                </p>

                <div className="mb-6 inline-block min-w-[320px] rounded-xl border bg-white p-6 text-left shadow-sm">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">ট্র্যাকিং নম্বর:</span>
                    <strong className="text-xl font-mono text-emerald-600">{applicationResult.tracking_id}</strong>
                  </div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">আবেদনকারীর নাম:</span>
                    <strong>{applicationResult.applicant_name}</strong>
                  </div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">ফি পরিমাণ:</span>
                    <strong>৳ {applicationResult.fee_amount}</strong>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">পেমেন্ট স্ট্যাটাস:</span>
                    <span className="badge badge-amber">Under Verification</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4">
                  <button
                    type="button"
                    className="btn-outline-success btn-sm"
                    onClick={() => {
                      setApplicationResult(null);
                      setTrxId('');
                    }}
                  >
                    আরেকটি আবেদন করুন
                  </button>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    onClick={() => {
                      setTrackQuery(applicationResult.tracking_id);
                      setActiveTab('track');
                    }}
                  >
                    স্ট্যাটাস ট্র্যাক করুন
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <h5 className="border-b pb-2 text-lg font-bold text-slate-900">১. ব্যক্তিগত তথ্য</h5>
                </div>

                {formError && (
                  <div className="md:col-span-2">
                    <div className="alert-danger px-3 py-2 text-sm">
                      <i className="bi bi-exclamation-triangle-fill mr-1"></i> {formError}
                    </div>
                  </div>
                )}

                <div>
                  <label className="label-tl">পূর্ণ নাম (NID অনুযায়ী) *</label>
                  <input
                    type="text"
                    required
                    className="input-tl"
                    placeholder="যেমন: মো: রফিকুল ইসলাম"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    pattern="01[3-9][0-9]{8}"
                    className="input-tl"
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">জাতীয় পরিচয়পত্র (NID) বা জন্ম নিবন্ধন নম্বর *</label>
                  <input
                    type="text"
                    required
                    className="input-tl"
                    placeholder="১০, ১৩ বা ১৭ ডিজিটের নম্বর"
                    value={nidNumber}
                    onChange={(e) => setNidNumber(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">ইমেইল (ঐচ্ছিক)</label>
                  <input
                    type="email"
                    className="input-tl"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">জেলা *</label>
                  <SearchableSelect
                    options={districts.map((d) => ({
                      value: d.id,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    }))}
                    value={districtId}
                    onChange={handleDistrictChange}
                    placeholder="জেলা নির্বাচন করুন"
                    searchPlaceholder="জেলা সার্চ করুন..."
                  />
                </div>

                <div>
                  <label className="label-tl">উপজেলা *</label>
                  <SearchableSelect
                    options={upazilas.map((u) => ({
                      value: u.id,
                      label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                    }))}
                    value={upazilaId}
                    onChange={(val) => setUpazilaId(val)}
                    disabled={!districtId || upazilas.length === 0}
                    placeholder="উপজেলা নির্বাচন করুন"
                    searchPlaceholder="উপজেলা সার্চ করুন..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label-tl">কার্ড ডেলিভারির ঠিকানা *</label>
                  <textarea
                    required
                    rows={2}
                    className="input-tl"
                    placeholder="বাসা নম্বর, রোড, এলাকা, পোস্ট কোড..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  ></textarea>
                </div>

                <div>
                  <label className="label-tl">আবেদনকারীর ছবি (পাসপোর্ট সাইজ)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="input-tl file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-emerald-600"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  />
                </div>

                {/* Section 2: Payment */}
                <div className="mt-4 md:col-span-2">
                  <h5 className="border-b pb-2 text-lg font-bold text-slate-900">২. আবেদন ফি পরিশোধ</h5>
                </div>

                <div className="md:col-span-2">
                  <div className="rounded-xl border bg-slate-100 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm text-slate-500">১ বছরের মেম্বারশিপ ফি:</span>
                      <strong className="text-xl text-emerald-600">৳ {plan?.annual_fee || '500.00'}</strong>
                    </div>
                    <p className="mb-0 text-sm text-slate-500">
                      নিচের যে কোনো বিকাশ, নগদ বা রকেট মার্চেন্ট/পার্সোনাল নম্বরে <strong>৳ {plan?.annual_fee || '500.00'}</strong> সেন্ড মানি বা পেমেন্ট করে প্রাপ্ত TrxID প্রদান করুন।
                    </p>
                  </div>
                </div>

                <div>
                  <label className="label-tl">পেমেন্ট মাধ্যম *</label>
                  <select
                    className="select-tl"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="bKash">bKash (বিকাশ) - 01700000000</option>
                    <option value="Nagad">Nagad (নগদ) - 01700000000</option>
                    <option value="Rocket">Rocket (রকেট) - 01700000000</option>
                    <option value="Bank_Transfer">ব্যাংক ট্রান্সফার (City Bank)</option>
                  </select>
                </div>

                <div>
                  <label className="label-tl">পেমেন্ট ট্রানজেকশন আইডি (TrxID) *</label>
                  <input
                    type="text"
                    required
                    className="input-tl font-mono"
                    placeholder="যেমন: BKASH892749X"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                  />
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-2.5 font-semibold"
                  >
                    {submitting ? 'আবেদন জমা দেওয়া হচ্ছে...' : 'আবেদনপত্র জমা দিন'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: TRACKING */}
        {activeTab === 'track' && (
          <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-12">
            <h5 className="mb-2 text-lg font-bold text-slate-900">হেলথ কার্ড আবেদন ট্র্যাকিং</h5>
            <p className="mb-6 text-sm text-slate-500">আবেদনের সময় প্রাপ্ত ট্র্যাকিং আইডি প্রদান করে বর্তমান স্ট্যাটাস জানুন</p>

            <form onSubmit={handleTrackSubmit} className="mb-6 grid max-w-[600px] grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr]">
              <div>
                <input
                  type="text"
                  required
                  className="input-tl font-mono"
                  placeholder="যেমন: HC-2026-XXXXX"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                />
              </div>
              <div>
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="btn-primary w-full font-semibold"
                >
                  {trackingLoading ? 'যাচাই হচ্ছে...' : 'ট্র্যাক করুন'}
                </button>
              </div>
            </form>

            {trackingError && (
              <div className="alert-danger max-w-[600px] px-3 py-2 text-sm">
                <i className="bi bi-exclamation-circle-fill mr-1"></i> {trackingError}
              </div>
            )}

            {trackingResult && (
              <div className="max-w-[750px] rounded-xl border bg-slate-100 p-6">
                <div className="mb-4 flex items-start justify-between border-b pb-4">
                  <div>
                    <h5 className="mb-1 text-lg font-bold text-slate-900">{trackingResult.applicant_name}</h5>
                    <span className="font-mono text-sm text-slate-500">{trackingResult.tracking_id}</span>
                  </div>
                  {getStatusBadge(trackingResult.application_status)}
                </div>

                <div className="mb-4 grid grid-cols-1 gap-4 text-sm text-slate-500 sm:grid-cols-2">
                  <div>
                    <span className="block text-slate-500">মোবাইল:</span>
                    <strong className="text-slate-900">{trackingResult.phone}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">ঠিকানা:</span>
                    <strong className="text-slate-900">{trackingResult.delivery_address}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">আবেদন ফি:</span>
                    <strong className="text-emerald-600">৳ {trackingResult.fee_amount}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">পেমেন্ট ভেরিফিকেশন:</span>
                    <strong className="text-slate-900">{trackingResult.payment_status} ({trackingResult.payment_method})</strong>
                  </div>
                </div>

                {trackingResult.card && (
                  <div className="rounded-xl border border-emerald-600 bg-emerald-50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <small className="block font-bold text-emerald-600">ইস্যুকৃত কার্ড নম্বর:</small>
                        <span className="font-mono text-xl font-bold text-slate-900">{trackingResult.card.card_number}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">ACTIVE</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function HealthCardPage() {
  return (
    <Suspense fallback={
      <div className="page-container py-12">
        <div className="card-tl mb-6 rounded-2xl p-12">
          <Skeleton width="40%" height="32px" className="mb-4" />
          <Skeleton width="60%" height="16px" />
        </div>
        <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-3">
          <CardGridSkeleton count={3} columns="" />
        </div>
      </div>
    }>
      <HealthCardContent />
    </Suspense>
  );
}
