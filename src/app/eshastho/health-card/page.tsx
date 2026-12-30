"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { useSearchParams } from 'next/navigation';
import { Skeleton, CardGridSkeleton } from '@/components/common/Skeleton';
import { healthCardApi, locationApi } from '@/lib/api';

function formatValidityLabel(months?: number): string {
  const m = Number(months || 12);
  if (m % 12 === 0) {
    const years = m / 12;
    return `${years} ${years === 1 ? 'Year' : 'Years'}`;
  }
  return `${m} Months`;
}

function parseFacilities(summary?: string | null): string[] {
  if (!summary) return [];
  return summary
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function HealthCardContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as 'benefits' | 'apply' | 'track') || 'benefits';

  const [activeTab, setActiveTab] = useState<'benefits' | 'apply' | 'track'>(initialTab);
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loadingPlan, setLoadingPlan] = useState(true);

  const plan = plans.find((p) => p.id === selectedPlanId) || plans[0] || null;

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
        const [plansRes, dists] = await Promise.allSettled([
          healthCardApi.getPlans(),
          locationApi.getDistricts(),
        ]);

        if (plansRes.status === 'fulfilled' && Array.isArray(plansRes.value) && plansRes.value.length > 0) {
          setPlans(plansRes.value);
          setSelectedPlanId(plansRes.value[0].id);
        } else {
          // Graceful fallback if single-plan endpoint is still active
          try {
            const single = await healthCardApi.getPlan();
            if (single) {
              setPlans([single]);
              setSelectedPlanId(single.id);
            }
          } catch {
            // Keep empty
          }
        }

        if (dists.status === 'fulfilled') {
          setDistricts(dists.value || []);
        }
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
      setFormError('Please fill in all required fields accurately.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      if (plan?.id) formData.append('plan_id', String(plan.id));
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
      const errMsg = err.response?.data?.message || 'Failed to submit application. Please verify your details and try again.';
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
      setTrackingError('No application found. Please enter a valid tracking ID.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <span className="badge badge-blue">Submitted</span>;
      case 'under_review':
        return <span className="badge badge-amber">Under Review</span>;
      case 'approved':
        return <span className="badge badge-green">Approved</span>;
      case 'card_processing':
        return <span className="badge inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-600">Processing</span>;
      case 'ready_for_delivery':
      case 'dispatched':
        return <span className="badge badge-slate">Dispatched</span>;
      case 'delivered':
        return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Delivered</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">Rejected</span>;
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
            <li className="font-medium text-slate-700" aria-current="page">Sohojogi Health Card</li>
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
                <i className="bi bi-shield-check mr-1"></i> Citizen Health Membership
              </span>
              <h2 className="mb-2 text-3xl font-extrabold text-slate-900">Sohojogi Health Card</h2>
              <p className="text-[1.05rem] text-slate-500">
                Apply today to get exclusive discounts at partner diagnostic centers, priority serials, and emergency healthcare support across Bangladesh.
              </p>

              <div className="mt-4 flex flex-wrap gap-6 pt-2 text-sm text-slate-500">
                <div><i className="bi bi-clock-history mr-1 text-emerald-600"></i> Validity: <strong>{plan?.validity_months || 12} Months ({formatValidityLabel(plan?.validity_months)})</strong></div>
                <div><i className="bi bi-tag-fill mr-1 text-emerald-600"></i> Package Fee: <strong className="text-base text-slate-900">৳ {plan?.annual_fee || '500.00'}</strong></div>
                <div><i className="bi bi-arrow-repeat mr-1 text-emerald-600"></i> Renewal Fee: <strong className="text-slate-900">৳ {plan?.renewal_fee || '400.00'}</strong></div>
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
                  <span>VALIDITY: {formatValidityLabel(plan?.validity_months).toUpperCase()}</span>
                  <span>ALL BANGLADESH</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PACKAGES GRID (1 Year, 2 Years, Custom from Admin) */}
        {plans.length > 0 && (
          <section className="mb-8">
            <div className="mb-5 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 mb-2">
                <i className="bi bi-layers-fill" /> Membership Packages
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">Choose Your Health Card Package</h3>
              <p className="mt-1 text-sm text-slate-500">Select a validity duration and compare all included facilities.</p>
            </div>

            <div className={`grid grid-cols-1 gap-6 ${plans.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
              {plans.map((pkg) => {
                const isSelected = plan?.id === pkg.id;
                const facilities = parseFacilities(pkg.benefits_summary);
                const validityText = formatValidityLabel(pkg.validity_months);
                const isMultiYear = Number(pkg.validity_months) >= 24;

                return (
                  <div
                    key={pkg.id}
                    className={`relative flex h-full flex-col justify-between rounded-2xl border-2 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      isSelected ? 'border-emerald-600 ring-2 ring-emerald-100' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                          <i className="bi bi-clock-history" /> {validityText}
                        </span>
                        {isMultiYear && (
                          <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Best Value
                          </span>
                        )}
                      </div>

                      <h4 className="text-xl font-extrabold text-slate-900 mb-2">{pkg.name}</h4>

                      <div className="mb-4 flex items-baseline gap-2 border-b border-slate-100 pb-4">
                        <span className="text-3xl font-black text-brand">৳ {Number(pkg.annual_fee).toLocaleString('en-US')}</span>
                        <span className="text-xs font-semibold text-slate-500">/ {validityText}</span>
                      </div>

                      <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Included Facilities:
                      </div>
                      <ul className="mb-5 space-y-2.5 text-sm text-slate-700">
                        {(facilities.length > 0
                          ? facilities
                          : [
                              'Up to 30% discount on diagnostic tests',
                              'Priority doctor serial allocation',
                              'Emergency medical assistance hotline',
                            ]
                        ).map((fac, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <i className="bi bi-check-circle-fill mt-0.5 shrink-0 text-emerald-600" />
                            <span>{fac}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="mb-3 text-xs text-slate-500">
                        Renewal Fee: <strong className="text-slate-800">৳ {Number(pkg.renewal_fee ?? pkg.annual_fee).toLocaleString('en-US')}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(pkg.id);
                          setActiveTab('apply');
                        }}
                        className={`w-full rounded-xl py-2.5 text-sm font-bold transition ${
                          isSelected
                            ? 'bg-brand text-white hover:bg-brand-deep'
                            : 'border-2 border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Selected — Apply Now' : `Choose ${validityText} Package`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2 border-b">
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'benefits' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('benefits')}
          >
            <i className="bi bi-star-fill mr-1"></i> Card Benefits
          </button>
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'apply' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('apply')}
          >
            <i className="bi bi-pencil-square mr-1"></i> Apply Online
          </button>
          <button
            type="button"
            className={`rounded-none border-0 border-b-[3px] px-4 py-2 font-semibold ${
              activeTab === 'track' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('track')}
          >
            <i className="bi bi-geo-alt-fill mr-1"></i> Track Application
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
                <h5 className="mb-2 text-lg font-bold text-slate-900">Special Discounts on Tests</h5>
                <p className="mb-0 text-sm text-slate-500">
                  Guaranteed 20% to 35% discount on MRI, CT Scan, X-Ray, and all routine and specialized blood tests at all partner pathology and diagnostic centers.
                </p>
              </div>
            </div>

            <div>
              <div className="card-tl h-full rounded-2xl p-6">
                <div className="mb-4 inline-flex rounded-full bg-blue-50 p-4 text-[1.75rem] text-blue-600">
                  <i className="bi bi-calendar2-check"></i>
                </div>
                <h5 className="mb-2 text-lg font-bold text-slate-900">Priority Serial Booking</h5>
                <p className="mb-0 text-sm text-slate-500">
                  Priority appointment confirmation with specialist doctors at leading hospitals plus digital reminders.
                </p>
              </div>
            </div>

            <div>
              <div className="card-tl h-full rounded-2xl p-6">
                <div className="mb-4 inline-flex rounded-full bg-red-50 p-4 text-[1.75rem] text-red-600">
                  <i className="bi bi-telephone-plus"></i>
                </div>
                <h5 className="mb-2 text-lg font-bold text-slate-900">Emergency Support Hotline</h5>
                <p className="mb-0 text-sm text-slate-500">
                  Dedicated helpdesk coordination team for blood donor matching and ambulance assistance in emergencies.
                </p>
              </div>
            </div>

            <div className="mt-4 text-center md:col-span-3">
              <button
                type="button"
                className="btn-primary rounded-xl px-10 py-2.5 font-semibold"
                onClick={() => setActiveTab('apply')}
              >
                Apply for Health Card Now &rarr;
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
                <h4 className="mb-1 text-xl font-bold text-emerald-600">Application Received Successfully!</h4>
                <p className="mb-6 text-sm text-slate-500">
                  Please save your tracking ID. After admin verification, your card will be printed and dispatched for delivery.
                </p>

                <div className="mb-6 inline-block min-w-[320px] rounded-xl border bg-white p-6 text-left shadow-sm">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Tracking Number:</span>
                    <strong className="text-xl font-mono text-emerald-600">{applicationResult.tracking_id}</strong>
                  </div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Applicant Name:</span>
                    <strong>{applicationResult.applicant_name}</strong>
                  </div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-500">Fee Amount:</span>
                    <strong>৳ {applicationResult.fee_amount}</strong>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Payment Status:</span>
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
                    Submit Another Application
                  </button>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    onClick={() => {
                      setTrackQuery(applicationResult.tracking_id);
                      setActiveTab('track');
                    }}
                  >
                    Track Status
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <h5 className="border-b pb-2 text-lg font-bold text-slate-900">1. Personal Information</h5>
                </div>

                {formError && (
                  <div className="md:col-span-2">
                    <div className="alert-danger px-3 py-2 text-sm">
                      <i className="bi bi-exclamation-triangle-fill mr-1"></i> {formError}
                    </div>
                  </div>
                )}

                <div>
                  <label className="label-tl">Full Name (as per NID) *</label>
                  <input
                    type="text"
                    required
                    className="input-tl"
                    placeholder="e.g., Md. Rafiqul Islam"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">Mobile Number *</label>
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
                  <label className="label-tl">National ID (NID) or Birth Registration Number *</label>
                  <input
                    type="text"
                    required
                    className="input-tl"
                    placeholder="10, 13, or 17 digit number"
                    value={nidNumber}
                    onChange={(e) => setNidNumber(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">Email (Optional)</label>
                  <input
                    type="email"
                    className="input-tl"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="label-tl">District *</label>
                  <SearchableSelect
                    options={districts.map((d) => ({
                      value: d.id,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    }))}
                    value={districtId}
                    onChange={handleDistrictChange}
                    placeholder="Select district"
                    searchPlaceholder="Search district..."
                  />
                </div>

                <div>
                  <label className="label-tl">Upazila *</label>
                  <SearchableSelect
                    options={upazilas.map((u) => ({
                      value: u.id,
                      label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                    }))}
                    value={upazilaId}
                    onChange={(val) => setUpazilaId(val)}
                    disabled={!districtId || upazilas.length === 0}
                    placeholder="Select upazila"
                    searchPlaceholder="Search upazila..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label-tl">Card Delivery Address *</label>
                  <textarea
                    required
                    rows={2}
                    className="input-tl"
                    placeholder="House no., road, area, postal code..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  ></textarea>
                </div>

                <div>
                  <label className="label-tl">Applicant Photo (Passport Size)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="input-tl file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-emerald-600"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  />
                </div>

                {/* Section 2: Payment */}
                <div className="mt-4 md:col-span-2">
                  <h5 className="border-b pb-2 text-lg font-bold text-slate-900">2. Application Fee Payment</h5>
                </div>

                <div className="md:col-span-2">
                  <div className="rounded-xl border bg-slate-100 p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm text-slate-600 font-semibold">
                          Selected Package: <strong className="text-slate-900">{plan?.name || 'Health Card'}</strong> ({formatValidityLabel(plan?.validity_months)})
                        </span>
                      </div>
                      <strong className="text-xl text-emerald-600">৳ {plan?.annual_fee || '500.00'}</strong>
                    </div>
                    <p className="mb-0 text-sm text-slate-500">
                      Send Money or Pay <strong>৳ {plan?.annual_fee || '500.00'}</strong> to any bKash, Nagad, or Rocket merchant/personal number below and enter the TrxID.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="label-tl">Payment Method *</label>
                  <select
                    className="select-tl"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="bKash">bKash - 01700000000</option>
                    <option value="Nagad">Nagad - 01700000000</option>
                    <option value="Rocket">Rocket - 01700000000</option>
                    <option value="Bank_Transfer">Bank Transfer (City Bank)</option>
                  </select>
                </div>

                <div>
                  <label className="label-tl">Payment Transaction ID (TrxID) *</label>
                  <input
                    type="text"
                    required
                    className="input-tl font-mono"
                    placeholder="e.g., BKASH892749X"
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
                    {submitting ? 'Submitting application...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: TRACKING */}
        {activeTab === 'track' && (
          <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-12">
            <h5 className="mb-2 text-lg font-bold text-slate-900">Health Card Application Tracking</h5>
            <p className="mb-6 text-sm text-slate-500">Enter the tracking ID received upon applying to check your current status</p>

            <form onSubmit={handleTrackSubmit} className="mb-6 grid max-w-[600px] grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr]">
              <div>
                <input
                  type="text"
                  required
                  className="input-tl font-mono"
                  placeholder="e.g., HC-2026-XXXXX"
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
                  {trackingLoading ? 'Checking...' : 'Track'}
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
                    <span className="block text-slate-500">Mobile:</span>
                    <strong className="text-slate-900">{trackingResult.phone}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">Address:</span>
                    <strong className="text-slate-900">{trackingResult.delivery_address}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">Application Fee:</span>
                    <strong className="text-emerald-600">৳ {trackingResult.fee_amount}</strong>
                  </div>
                  <div>
                    <span className="block text-slate-500">Payment Verification:</span>
                    <strong className="text-slate-900">{trackingResult.payment_status} ({trackingResult.payment_method})</strong>
                  </div>
                </div>

                {trackingResult.card && (
                  <div className="rounded-xl border border-emerald-600 bg-emerald-50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <small className="block font-bold text-emerald-600">Issued Card Number:</small>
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
