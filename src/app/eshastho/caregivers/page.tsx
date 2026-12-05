"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { caregiverApi, locationApi, servicePackageApi } from '@/lib/api';
import { CardGridSkeleton } from '@/components/common/Skeleton';

export default function CaregiversPage() {
  const [activeTab, setActiveTab] = useState<'packages' | 'directory'>('packages');

  // Caregivers state
  const [caregivers, setCaregivers] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loadingCaregivers, setLoadingCaregivers] = useState(true);

  // Filters state
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [totalFound, setTotalFound] = useState(0);

  // Packages state (Matching Reference Screenshot 1 & 2)
  const [packages, setPackages] = useState<any[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [showSchedule, setShowSchedule] = useState(true);

  // Booking details state
  const [minDate, setMinDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [shiftPreference, setShiftPreference] = useState('12_hours_day');
  const [assignmentMode, setAssignmentMode] = useState<'sohojogi_assigned' | 'direct'>('sohojogi_assigned');
  const [selectedCaregiverId, setSelectedCaregiverId] = useState<number | null>(null);

  // Client info form
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [patientDetails, setPatientDetails] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Fallback default packages if database empty
  const defaultCaregiverPackages = [
    {
      id: 1,
      name: 'Weekly Caregiver Package',
      starts_from_price: 8778,
      description: 'Dedicated weekly nursing care and patient assistance.',
      image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80',
      options: [
        { name: 'Weekly - 12 Hours', price: 8778, shift_hours: 12, shift_type: 'Day / Night' },
        { name: 'Weekly - 24 Hours', price: 12500, shift_hours: 24, shift_type: 'Full Day' },
      ],
    },
    {
      id: 2,
      name: 'Monthly Caregiver Package',
      starts_from_price: 31350,
      description: 'Comprehensive 30 days round-the-clock elderly care, medication management, and nursing assistance.',
      image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
      options: [
        { name: 'Monthly - 12 Hours', price: 31350, shift_hours: 12, shift_type: 'Day (8 AM - 8 PM)' },
        { name: 'Monthly - 24 Hours', price: 37620, shift_hours: 24, shift_type: 'Live-in / Full Day' },
      ],
    },
  ];

  // Initial load
  useEffect(() => {
    setMinDate(new Date().toISOString().split('T')[0]);
    async function init() {
      try {
        setLoadingCaregivers(true);
        setLoadingPackages(true);

        const [caregiverRes, districtData, pkgRes] = await Promise.all([
          caregiverApi.getAll().catch(() => ({ data: [] })),
          locationApi.getDistricts().catch(() => []),
          servicePackageApi.getAll('caregiver').catch(() => ({ data: [] })),
        ]);

        const list = caregiverRes?.data?.caregivers?.data || caregiverRes?.caregivers?.data || caregiverRes?.data?.caregivers || caregiverRes?.caregivers || caregiverRes?.data || [];
        setCaregivers(list);
        setTotalFound(caregiverRes?.data?.caregivers?.total ?? list.length);

        const distList = districtData || caregiverRes?.districts || caregiverRes?.data?.districts || [];
        setDistricts(distList);

        const loadedPkgs = pkgRes?.data?.length > 0 ? pkgRes.data : defaultCaregiverPackages;
        setPackages(loadedPkgs);
        if (loadedPkgs.length > 0) {
          const defaultMonthly = loadedPkgs.find((p: any) => p.name.includes('Monthly')) || loadedPkgs[0];
          setSelectedPackage(defaultMonthly);
          if (defaultMonthly.options && defaultMonthly.options.length > 0) {
            setSelectedOption(defaultMonthly.options[0]);
          }
        }
      } catch (err) {
        console.error('Error loading caregivers:', err);
      } finally {
        setLoadingCaregivers(false);
        setLoadingPackages(false);
      }
    }
    init();
  }, []);

  // Filter caregivers that match the selected shift / time schedule
  const matchedCaregivers = caregivers.filter((cg) => {
    if (!cg.available_shifts || !Array.isArray(cg.available_shifts)) return true;
    if (shiftPreference === '24_hours') {
      return cg.available_shifts.includes('24_hours');
    }
    return cg.available_shifts.includes(shiftPreference) || cg.available_shifts.includes('24_hours');
  });

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');

    if (dId) {
      try {
        const upzData = await locationApi.getUpazilas(Number(dId));
        setUpazilas(upzData || []);
      } catch (err) {
        console.error('Error fetching upazilas:', err);
        setUpazilas([]);
      }
    } else {
      setUpazilas([]);
    }
  };

  const handleApplyFilters = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoadingCaregivers(true);
      const res = await caregiverApi.getAll({
        district_id: districtId || undefined,
        upazila_id: upazilaId || undefined,
      });
      const list = res?.data?.caregivers?.data || res?.caregivers?.data || res?.data?.caregivers || res?.caregivers || res?.data || [];
      setCaregivers(list);
      setTotalFound(res?.data?.caregivers?.total ?? list.length);
    } catch (err) {
      console.error('Filter error:', err);
    } finally {
      setLoadingCaregivers(false);
    }
  };

  const handleClearFilters = async () => {
    setDistrictId('');
    setUpazilaId('');
    setUpazilas([]);
    try {
      setLoadingCaregivers(true);
      const res = await caregiverApi.getAll();
      const list = res?.data?.caregivers?.data || res?.caregivers?.data || res?.data?.caregivers || res?.caregivers || res?.data || [];
      setCaregivers(list);
      setTotalFound(res?.data?.caregivers?.total ?? list.length);
    } catch (err) {
      console.error('Clear filter error:', err);
    } finally {
      setLoadingCaregivers(false);
    }
  };

  // Handle Package Booking Submission
  const handlePackageBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!startDate) {
      setBookingError('অনুগ্রহ করে সেবা শুরুর তারিখ নির্বাচন করুন।');
      return;
    }

    if (assignmentMode === 'direct' && !selectedCaregiverId) {
      setBookingError('অনুগ্রহ করে তালিকা থেকে আপনার পছন্দের একজন কেয়ারগিভার নির্বাচন করুন অথবা "সহযোগীর প্রতিনিধি পাঠান" অপশনটি বেছে নিন।');
      return;
    }

    try {
      setSubmittingBooking(true);
      const payload = {
        package_id: selectedPackage?.id,
        package_option_name: selectedOption?.name || selectedPackage?.name,
        package_price: (selectedOption?.price || selectedPackage?.starts_from_price) * quantity,
        assignment_mode: assignmentMode,
        caregiver_id: assignmentMode === 'direct' ? selectedCaregiverId : null,
        shift_preference: shiftPreference === '12_hours_day' ? '12 Hours (Day Shift: 8 AM - 8 PM)' : shiftPreference === '12_hours_night' ? '12 Hours (Night Shift: 8 PM - 8 AM)' : '24 Hours (Full Day/Live-in)',
        client_name: clientName,
        client_phone: clientPhone,
        client_address: clientAddress,
        start_date: startDate,
        duration: selectedPackage?.name?.includes('Weekly') ? '7 Days' : '30 Days',
        patient_details: patientDetails,
      };

      const res = await caregiverApi.bookPackage(payload);
      setBookingSuccess(res?.data || res);
    } catch (err: any) {
      console.error('Package booking error:', err);
      setBookingError(err.response?.data?.message || 'বুকিং সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="page-container">
        {/* Top Header & Join Action */}
        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
            <i className="bi bi-heart-fill text-emerald-600"></i>
            <span>Caregiver</span>
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-slate-900 sm:text-4xl" style={{ letterSpacing: '-0.5px' }}>
            Care That You Can Trust
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Find reliable and compassionate caregivers to support your loved ones with comfort, dignity and care.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              href="/eshastho/caregiver/join"
              className="btn-outline-success inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold shadow-sm"
            >
              <i className="bi bi-person-plus"></i>
              <span>কেয়ারগিভার হিসেবে যুক্ত হোন</span>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs (Packages vs All Caregivers Directory) */}
        <div className="mb-6 flex max-w-[440px] gap-2 rounded-full border bg-white p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`btn btn-sm flex-1 rounded-full py-2 font-bold transition-all ${
              activeTab === 'packages' ? 'bg-brand text-white shadow-md' : 'border-transparent bg-transparent text-slate-500'
            }`}
          >
            <i className="bi bi-box2-heart-fill mr-1.5"></i>
            সার্ভিস প্যাকেজ বুকিং
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`btn btn-sm flex-1 rounded-full py-2 font-bold transition-all ${
              activeTab === 'directory' ? 'bg-brand text-white shadow-md' : 'border-transparent bg-transparent text-slate-500'
            }`}
          >
            <i className="bi bi-people-fill mr-1.5"></i>
            সকল কেয়ারগিভার ({totalFound})
          </button>
        </div>

        {/* TAB 1: SERVICE PACKAGES BOOKING (Matching Reference Screenshot 1 & 2) */}
        {activeTab === 'packages' && (
          <div>
            {bookingSuccess ? (
              <div className="mx-auto mb-6 max-w-[720px] rounded-2xl border-0 bg-white p-12 text-center shadow-md">
                <div className="mx-auto mb-4 inline-flex h-[70px] w-[70px] items-center justify-center rounded-full bg-green-100 text-green-600">
                  <i className="bi bi-check-circle-fill text-[2.5rem]"></i>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-slate-900">কেয়ারগিভার প্যাকেজ বুকিং সম্পন্ন হয়েছে!</h3>
                <p className="mx-auto mb-6 max-w-[540px] text-slate-500">
                  আপনার অনুরোধটি সফলভাবে গ্রহণ করা হয়েছে। আমাদের কাস্টমার কেয়ার প্রতিনিধি এবং নির্ধারিত কেয়ারগিভার অতি দ্রুত আপনার ঠিকানায় যোগাযোগ করবেন।
                </p>
                <div className="mx-auto mb-6 max-w-[460px] rounded-xl border bg-slate-100 p-3.5 text-left">
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">বুকিং প্যাকেজ:</span>
                    <strong className="text-sm text-slate-900">{bookingSuccess.package_option_name}</strong>
                  </div>
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">নির্ধারিত ফি:</span>
                    <strong className="text-sm font-bold text-emerald-600">৳ {Number(bookingSuccess.package_price).toLocaleString()}</strong>
                  </div>
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">পদ্ধতি:</span>
                    <strong className="text-sm capitalize text-slate-900">
                      {bookingSuccess.assignment_mode === 'sohojogi_assigned' ? 'সহযোগীর সেরা প্রতিনিধি' : 'সরাসরি নির্বাচিত'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">শুরুর তারিখ:</span>
                    <strong className="text-sm text-slate-900">{bookingSuccess.start_date}</strong>
                  </div>
                </div>
                <div className="flex flex-col justify-center gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSuccess(null);
                      setClientName('');
                      setClientPhone('');
                      setClientAddress('');
                      setPatientDetails('');
                    }}
                    className="btn btn-outline w-full rounded-full px-4 py-2 font-semibold sm:w-auto"
                  >
                    নতুন প্যাকেজ বুকিং করুন
                  </button>
                  <Link href="/" className="btn-primary w-full rounded-full px-4 py-2 font-semibold sm:w-auto">
                    হোমপেজে ফিরে যান
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
                {/* Left Column: Select a Service (Screenshot 1) */}
                <div className="lg:col-span-5">
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <h3 className="mb-4 text-[1.4rem] font-bold text-slate-900">
                      Select a service
                    </h3>

                    {/* Service Package Cards */}
                    <div className="flex flex-col gap-4">
                      {packages.map((pkg) => {
                        const isSelected = selectedPackage?.id === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            onClick={() => {
                              setSelectedPackage(pkg);
                              if (pkg.options && pkg.options.length > 0) {
                                setSelectedOption(pkg.options[0]);
                              }
                            }}
                            className={`cursor-pointer rounded-2xl p-4 transition-all ${
                              isSelected
                                ? 'border-2 border-[#1e3a8a] bg-white shadow-md'
                                : 'border border-slate-200 bg-white hover:shadow-md'
                            }`}
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <img
                                  src={pkg.image_url || pkg.image || 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=150&q=80'}
                                  alt={pkg.name}
                                  className="h-[56px] w-[56px] rounded-xl border object-cover"
                                />
                                <div>
                                  <h6 className="mb-1 text-base font-bold text-slate-900">
                                    {pkg.name}
                                  </h6>
                                  <div className="text-sm font-bold text-slate-500">
                                    Starts from <span className="font-bold text-emerald-600">৳{Math.round(pkg.starts_from_price)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="ml-2">
                                <input
                                  type="radio"
                                  className="h-5 w-5 cursor-pointer accent-[#1e3a8a]"
                                  checked={isSelected}
                                  onChange={() => {}}
                                />
                              </div>
                            </div>

                            {/* Tap to Schedule accordion bar */}
                            <div className="border-t pt-2 text-[0.825rem] text-slate-500">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <i className="bi bi-calendar3"></i>
                                  <span>Tap to Schedule</span>
                                </div>
                                <i className="bi bi-chevron-down text-xs"></i>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Schedule & Timing Selector */}
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <h5 className="mb-4 text-xs font-bold uppercase tracking-[0.5px] text-slate-900">
                      <i className="bi bi-calendar-check mr-1.5 text-blue-600"></i>
                      সময়সূচী ও শিফট নির্বাচন (Schedule)
                    </h5>

                    <div className="mb-4">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">সেবা শুরুর তারিখ *</label>
                      <input
                        type="date"
                        min={minDate || undefined}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="input-tl py-2"
                        required
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">পছন্দের কাজের শিফট (Shift Preference) *</label>
                      <div className="flex flex-col gap-2">
                        {[
                          { id: '12_hours_day', label: '১২ ঘণ্টা (দিন: সকাল ৮টা - রাত ৮টা)', icon: 'bi-sun' },
                          { id: '12_hours_night', label: '১২ ঘণ্টা (রাত: রাত ৮টা - সকাল ৮টা)', icon: 'bi-moon-stars' },
                          { id: '24_hours', label: '২৪ ঘণ্টা (ফুল ডে / লাইভ-ইন)', icon: 'bi-clock-history' },
                        ].map((shift) => (
                          <label
                            key={shift.id}
                            className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 transition-all ${
                              shiftPreference === shift.id
                                ? 'border-[#1e3a8a] bg-blue-50 font-bold text-slate-900'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <i className={`bi ${shift.icon}`}></i>
                              <span style={{ fontSize: '0.85rem' }}>{shift.label}</span>
                            </div>
                            <input
                              type="radio"
                              name="shiftPref"
                              checked={shiftPreference === shift.id}
                              onChange={() => setShiftPreference(shift.id)}
                              className="ml-2 h-4 w-4 accent-[#1e3a8a]"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Package Options (Screenshot 2) & Caregiver Choice */}
                <div className="lg:col-span-7">
                  {/* Options Available Grid */}
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-baseline gap-2">
                      <h4 className="mb-0 text-xl font-bold text-slate-900">
                        {selectedPackage?.name || 'Caregiver Package'}
                      </h4>
                      <span className="text-sm font-semibold text-slate-500">
                        ( {selectedPackage?.options?.length || 2} Options available)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {selectedPackage?.options?.map((opt: any, idx: number) => {
                        const isOptionSelected = selectedOption?.name === opt.name;
                        return (
                          <div key={idx}>
                            <div
                              className={`relative h-full overflow-hidden rounded-2xl border transition-all ${
                                isOptionSelected ? 'border-[#1e3a8a] shadow-md ring-1 ring-[#1e3a8a]' : 'border-slate-200'
                              }`}
                            >
                              {/* Option Image with Add/Quantity Overlay */}
                              <div className="relative h-[170px]">
                                <img
                                  src={selectedPackage?.image_url || selectedPackage?.image || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80'}
                                  alt={opt.name}
                                  className="h-full w-full object-cover"
                                />
                                {/* Overlay Controls (Matching Screenshot 2 exact styling) */}
                                <div className="absolute bottom-0 left-0 flex w-full items-center gap-2 p-2.5">
                                  {isOptionSelected ? (
                                    <>
                                      <div
                                        className="flex items-center gap-2 rounded-full border bg-white px-2.5 py-1 shadow-md"
                                        style={{ fontSize: '0.85rem' }}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                          className="p-0 text-slate-900 hover:underline"
                                          aria-label="Remove one"
                                        >
                                          <i className="bi bi-trash3 text-xs"></i>
                                        </button>
                                        <span className="px-1 font-bold text-slate-900">{quantity}</span>
                                        <button
                                          type="button"
                                          onClick={() => setQuantity(quantity + 1)}
                                          className="p-0 text-slate-900 hover:underline"
                                          aria-label="Add one"
                                        >
                                          <i className="bi bi-plus-lg text-xs"></i>
                                        </button>
                                      </div>
                                      <button
                                        type="button"
                                        className="btn btn-sm rounded-full bg-[#db2777] px-3 py-1.5 font-bold text-white shadow-md text-[0.85rem]"
                                      >
                                        Added ✓
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedOption(opt)}
                                      className="btn btn-sm ml-auto rounded-full bg-[#db2777] px-3 py-1.5 font-bold text-white shadow-md text-[0.85rem]"
                                    >
                                      Add
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Option Details */}
                              <div className="bg-white p-4">
                                <h6 className="mb-1 text-[0.98rem] font-bold text-slate-900">
                                  {opt.name}
                                </h6>
                                <div className="text-[1.15rem] font-bold text-emerald-600">
                                  ৳ {Number(opt.price).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Caregiver Assignment Selection (Direct vs Sohojogi Assigned) */}
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <h5 className="mb-4 text-xs font-bold uppercase tracking-[0.5px] text-slate-900">
                      <i className="bi bi-person-check-fill mr-1.5 text-blue-600"></i>
                      কেয়ারগিভার নির্ধারণের উপায় নির্বাচন করুন
                    </h5>

                    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Option 1: Sohojogi Assigns */}
                      <div>
                        <div
                          onClick={() => {
                            setAssignmentMode('sohojogi_assigned');
                            setSelectedCaregiverId(null);
                          }}
                          className={`h-full cursor-pointer rounded-xl border p-4 transition-all ${
                            assignmentMode === 'sohojogi_assigned'
                              ? 'border-[#1e3a8a] bg-blue-50 shadow-md ring-1 ring-[#1e3a8a]'
                              : 'bg-slate-100'
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[0.72rem] font-semibold text-white">
                              প্রস্তাবিত (Recommended)
                            </span>
                            <input
                              type="radio"
                              name="assignMode"
                              checked={assignmentMode === 'sohojogi_assigned'}
                              onChange={() => {}}
                              className="h-4 w-4 accent-[#1e3a8a]"
                            />
                          </div>
                          <h6 className="mb-1 text-[0.95rem] font-bold text-slate-900">
                            সহযোগীর যাচাইকৃত প্রতিনিধি
                          </h6>
                          <p className="mb-0 text-[0.78rem] text-slate-500">
                            আপনার রোগীর শারীরিক অবস্থা ও সময়সূচী অনুযায়ী সহযোগী টিম সবচেয়ে উপযুক্ত ও প্রশিক্ষিত কেয়ারগিভার পাঠাবে।
                          </p>
                        </div>
                      </div>

                      {/* Option 2: Direct Choice */}
                      <div>
                        <div
                          onClick={() => setAssignmentMode('direct')}
                          className={`h-full cursor-pointer rounded-xl border p-4 transition-all ${
                            assignmentMode === 'direct'
                              ? 'border-[#1e3a8a] bg-blue-50 shadow-md ring-1 ring-[#1e3a8a]'
                              : 'bg-slate-100'
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-600">
                              কাস্টম চয়েস
                            </span>
                            <input
                              type="radio"
                              name="assignMode"
                              checked={assignmentMode === 'direct'}
                              onChange={() => {}}
                              className="h-4 w-4 accent-[#1e3a8a]"
                            />
                          </div>
                          <h6 className="mb-1 text-[0.95rem] font-bold text-slate-900">
                            সরাসরি পছন্দের কেয়ারগিভার নির্বাচন
                          </h6>
                          <p className="mb-0 text-[0.78rem] text-slate-500">
                            নিচের তালিকা থেকে আপনার পছন্দ অনুযায়ী সরাসরি যে কোনো নার্স বা কেয়ারগিভার নির্বাচন করুন।
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Matched Caregivers list (shown if Direct Choice is active) */}
                    {assignmentMode === 'direct' && (
                      <div className="border-t pt-4">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">
                            নির্বাচিত শিফটে ({shiftPreference}) উপলব্ধ কেয়ারগিভারবৃন্দ:
                          </span>
                          <span className="badge badge-green rounded-full">
                            {matchedCaregivers.length} জন ম্যাচ করেছে
                          </span>
                        </div>

                        <div className="flex max-h-[260px] flex-col gap-2 overflow-y-auto">
                          {matchedCaregivers.map((cg) => {
                            const isChosen = selectedCaregiverId === cg.id;
                            return (
                              <div
                                key={cg.id}
                                onClick={() => setSelectedCaregiverId(cg.id)}
                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 transition-all ${
                                  isChosen ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={cg.image_url || '/assets/images/doctor-default.png'}
                                    alt={cg.name}
                                    className="h-[42px] w-[42px] rounded-full border object-cover"
                                  />
                                  <div>
                                    <h6 className="mb-0 text-sm font-bold text-slate-900">{cg.name}</h6>
                                    <div className="text-xs text-slate-500">
                                      {cg.designation || 'Registered Nurse'} • {cg.district?.name ?? 'Rangpur'}
                                    </div>
                                    <div className="text-[0.72rem] font-semibold text-emerald-600">
                                      <i className="bi bi-clock-check mr-1"></i>
                                      সময়: {cg.work_start_time || '08:00'} - {cg.work_end_time || '20:00'}
                                    </div>
                                  </div>
                                </div>
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${isChosen ? 'bg-emerald-600 text-white' : 'border bg-slate-100 text-slate-500'}`}>
                                  {isChosen ? 'Selected ✓' : 'Select'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Customer Information & Service Request Form */}
                  <div className="rounded-2xl border bg-white p-6 shadow-sm">
                    <h5 className="mb-4 text-xs font-bold uppercase tracking-[0.5px] text-slate-900">
                      <i className="bi bi-file-earmark-person-fill mr-1.5 text-blue-600"></i>
                      রোগী ও বুকিং সংক্রান্ত তথ্য
                    </h5>

                    {bookingError && (
                      <div className="alert-danger mb-4 rounded-xl px-3 py-2 text-sm">
                        <i className="bi bi-exclamation-triangle mr-1"></i> {bookingError}
                      </div>
                    )}

                    <form onSubmit={handlePackageBookingSubmit}>
                      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">আপনার নাম *</label>
                          <input
                            type="text"
                            className="input-tl py-2"
                            placeholder="John Doe"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">মোবাইল নম্বর *</label>
                          <input
                            type="tel"
                            className="input-tl py-2"
                            placeholder="01XXXXXXXXX"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            required
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-slate-500">সার্ভিস গ্রহণের ঠিকানা / বাসা নম্বর *</label>
                          <input
                            type="text"
                            className="input-tl py-2"
                            placeholder="House, Road, Area, City"
                            value={clientAddress}
                            onChange={(e) => setClientAddress(e.target.value)}
                            required
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-slate-500">রোগীর শারীরিক অবস্থা ও প্রয়োজনীয় নির্দেশনা</label>
                          <textarea
                            rows={3}
                            className="input-tl py-2"
                            placeholder="রোগীর বয়স, রোগ বা অপারেশনের বিবরণ এবং বিশেষ কোনো সেবার প্রয়োজনীয়তা থাকলে লিখুন..."
                            value={patientDetails}
                            onChange={(e) => setPatientDetails(e.target.value)}
                          ></textarea>
                        </div>
                      </div>

                      {/* Package Total Summary */}
                      <div className="mb-6 flex items-center justify-between rounded-xl border bg-slate-100 p-4">
                        <div>
                          <div className="text-sm text-slate-500">নির্বাচিত প্যাকেজ:</div>
                          <strong className="text-slate-900">{selectedOption?.name || selectedPackage?.name}</strong>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-slate-500">মোট ফি:</div>
                          <div className="text-xl font-bold text-emerald-600">
                            ৳ {Number((selectedOption?.price || selectedPackage?.starts_from_price || 0) * quantity).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {/* Solid Orange Submit Button (Matching Reference Screenshots) */}
                      <button
                        type="submit"
                        disabled={submittingBooking}
                        className="btn-accent w-full rounded-xl py-3 text-[1.05rem] font-bold"
                      >
                        {submittingBooking ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="spinner h-4 w-4" role="status"></span>
                            বুকিং নিশ্চিত করা হচ্ছে...
                          </span>
                        ) : (
                          'Submit Service Request'
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL CAREGIVERS DIRECTORY */}
        {activeTab === 'directory' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Left: Filters Sidebar */}
            <div className="md:col-span-4 lg:col-span-3">
              <div className="sticky top-[90px] rounded-2xl border bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h5 className="mb-0 text-[1.1rem] font-bold text-slate-900">
                    Filters
                  </h5>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="p-0 text-sm font-semibold text-blue-600 hover:underline"
                  >
                    Clear All
                  </button>
                </div>

                <form onSubmit={handleApplyFilters}>
                  {/* District Filter */}
                  <div className="mb-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-500">District</label>
                    <SearchableSelect
                      options={districts.map((d: any) => ({
                        value: d.id,
                        label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                      }))}
                      value={districtId}
                      onChange={handleDistrictChange}
                      placeholder="All Districts"
                      searchPlaceholder="Search district..."
                    />
                  </div>

                  {/* Upazila Filter */}
                  <div className="mb-6">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-500">Upazila</label>
                    <SearchableSelect
                      options={upazilas.map((u: any) => ({
                        value: u.id,
                        label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                      }))}
                      value={upazilaId}
                      onChange={(val) => setUpazilaId(val)}
                      disabled={!districtId}
                      placeholder="All Upazilas"
                      searchPlaceholder="Search upazila..."
                    />
                  </div>

                  {/* Apply Filters Button */}
                  <button
                    type="submit"
                    className="btn-accent w-full rounded-xl py-2.5 font-bold"
                  >
                    Apply Filters
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Caregivers Grid */}
            <div className="md:col-span-8 lg:col-span-9">
              {loadingCaregivers ? (
                <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:lg:grid-cols-3">
                  <CardGridSkeleton count={6} columns="" />
                </div>
              ) : caregivers.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {caregivers.map((nurse: any) => (
                    <div key={nurse.id}>
                      <div className="card-tl hover-elevate flex h-full flex-col rounded-2xl p-6 text-center">
                        {/* Avatar with soft halo */}
                        <div className="mb-4 flex justify-center">
                          <div
                            className="h-[92px] w-[92px] rounded-full p-[3px]"
                            style={{ background: 'linear-gradient(135deg, #fed7aa 0%, #fee2e2 100%)' }}
                          >
                            <img
                              src={nurse.image_url || '/assets/images/doctor-default.png'}
                              alt={nurse.name}
                              className="h-full w-full rounded-full bg-white object-cover"
                            />
                          </div>
                        </div>

                        {/* Name & Role */}
                        <h5 className="mb-1 truncate text-lg font-bold text-slate-900" title={nurse.name}>
                          {nurse.name}
                        </h5>
                        <div className="mb-2 truncate text-sm font-semibold text-blue-600">
                          {nurse.designation || nurse.qualification || 'Registered Nurse'}
                        </div>

                        {/* Location */}
                        <div className="mb-4 flex items-center justify-center gap-1 text-sm text-slate-500">
                          <i className="bi bi-geo-alt-fill text-red-600 text-[0.85rem]"></i>
                          <span className="truncate">
                            {nurse.upazila?.name ? `${nurse.upazila.name}, ` : ''}
                            {nurse.district?.name || 'Rangpur'}
                          </span>
                        </div>

                        {/* Shifts / Hours info badge */}
                        {nurse.work_start_time && (
                          <div className="mb-4 rounded-lg bg-slate-100 px-2 py-1 text-sm text-slate-500">
                            <i className="bi bi-clock mr-1 text-emerald-600"></i>
                            {nurse.work_start_time} - {nurse.work_end_time || '20:00'}
                          </div>
                        )}

                        {/* Divider */}
                        <div className="mt-auto flex items-center justify-between border-t pt-4">
                          <Link
                            href={`/eshastho/caregivers/${nurse.id}`}
                            className="btn btn-outline btn-sm rounded-full px-3 py-1 font-medium text-[0.825rem]"
                          >
                            View Profile
                          </Link>
                          <span className="text-[0.825rem] font-semibold text-slate-500">
                            {nurse.rate_type || 'Negotiable'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border bg-white p-12 text-center shadow-sm">
                  <i className="bi bi-person-x mb-4 block text-[2.5rem] text-slate-500"></i>
                  <h5 className="mb-1 text-lg font-bold text-slate-900">কোনো কেয়ারগিভার বা নার্স পাওয়া যায়নি</h5>
                  <p className="mb-4 text-sm text-slate-500">আপনার নির্বাচিত জেলা বা উপজেলায় এই মুহূর্তে কোনো পেশাদার নথিভুক্ত নেই।</p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn-primary btn-sm rounded-full px-3 py-1.5 font-semibold"
                  >
                    সব ফিল্টার রিসেট করুন
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
