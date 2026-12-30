"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { physiotherapistApi, locationApi, servicePackageApi } from '@/lib/api';
import { CardGridSkeleton } from '@/components/common/Skeleton';

export default function PhysiotherapistsPage() {
  const [activeTab, setActiveTab] = useState<'packages' | 'directory'>('packages');

  // Physiotherapists state
  const [physiotherapists, setPhysiotherapists] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loadingPhysio, setLoadingPhysio] = useState(true);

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

  // Booking details state
  const [minDate, setMinDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [shiftPreference, setShiftPreference] = useState('morning');
  const [assignmentMode, setAssignmentMode] = useState<'sohojogi_assigned' | 'direct'>('sohojogi_assigned');
  const [selectedPhysioId, setSelectedPhysioId] = useState<number | null>(null);

  // Client info form
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [patientDetails, setPatientDetails] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Fallback default packages if database empty
  const defaultPhysioPackages = [
    {
      id: 3,
      name: '7-Session Rehab Therapy Package',
      starts_from_price: 5250,
      description: 'Targeted therapeutic exercise and mobility rehabilitation sessions.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
      options: [
        { name: '7 Sessions - Home Visit', price: 5250, shift_hours: 1, shift_type: 'Home Session' },
        { name: '10 Sessions - Intensive Therapy', price: 7000, shift_hours: 1, shift_type: 'Home Session' },
      ],
    },
    {
      id: 4,
      name: 'Monthly Stroke & Neuro Rehab Package',
      starts_from_price: 18500,
      description: 'Comprehensive post-stroke paralysis recovery and functional training for 30 days.',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80',
      options: [
        { name: '20 Sessions - Monthly Rehab', price: 18500, shift_hours: 1, shift_type: 'Alternate Days' },
        { name: '30 Sessions - Intensive Daily Rehab', price: 26000, shift_hours: 1, shift_type: 'Daily' },
      ],
    },
  ];

  // Initial load
  useEffect(() => {
    setMinDate(new Date().toISOString().split('T')[0]);
    async function init() {
      try {
        setLoadingPhysio(true);
        setLoadingPackages(true);

        const [physioRes, districtData, pkgRes] = await Promise.all([
          physiotherapistApi.getAll().catch(() => ({ data: [] })),
          locationApi.getDistricts().catch(() => []),
          servicePackageApi.getAll('physiotherapist').catch(() => ({ data: [] })),
        ]);

        const list = physioRes?.data?.physiotherapists?.data || physioRes?.physiotherapists?.data || physioRes?.data?.physiotherapists || physioRes?.physiotherapists || physioRes?.data || [];
        setPhysiotherapists(list);
        setTotalFound(physioRes?.data?.physiotherapists?.total ?? list.length);

        const distList = districtData || physioRes?.districts || physioRes?.data?.districts || [];
        setDistricts(distList);

        const loadedPkgs = pkgRes?.data?.length > 0 ? pkgRes.data : defaultPhysioPackages;
        setPackages(loadedPkgs);
        if (loadedPkgs.length > 0) {
          const defaultPkg = loadedPkgs[0];
          setSelectedPackage(defaultPkg);
          if (defaultPkg.options && defaultPkg.options.length > 0) {
            setSelectedOption(defaultPkg.options[0]);
          }
        }
      } catch (err) {
        console.error('Error loading physiotherapists:', err);
      } finally {
        setLoadingPhysio(false);
        setLoadingPackages(false);
      }
    }
    init();
  }, []);

  // Filter physiotherapists matching schedule
  const matchedPhysios = physiotherapists.filter((pt) => {
    if (!pt.available_shifts || !Array.isArray(pt.available_shifts)) return true;
    return pt.available_shifts.includes(shiftPreference) || pt.available_shifts.includes('home_visit');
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
      setLoadingPhysio(true);
      const res = await physiotherapistApi.getAll({
        district_id: districtId || undefined,
        upazila_id: upazilaId || undefined,
      });
      const list = res?.data?.physiotherapists?.data || res?.physiotherapists?.data || res?.data?.physiotherapists || res?.physiotherapists || res?.data || [];
      setPhysiotherapists(list);
      setTotalFound(res?.data?.physiotherapists?.total ?? list.length);
    } catch (err) {
      console.error('Filter error:', err);
    } finally {
      setLoadingPhysio(false);
    }
  };

  const handleClearFilters = async () => {
    setDistrictId('');
    setUpazilaId('');
    setUpazilas([]);
    try {
      setLoadingPhysio(true);
      const res = await physiotherapistApi.getAll();
      const list = res?.data?.physiotherapists?.data || res?.physiotherapists?.data || res?.data?.physiotherapists || res?.physiotherapists || res?.data || [];
      setPhysiotherapists(list);
      setTotalFound(res?.data?.physiotherapists?.total ?? list.length);
    } catch (err) {
      console.error('Clear filter error:', err);
    } finally {
      setLoadingPhysio(false);
    }
  };

  const handlePackageBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!startDate) {
      setBookingError('Please select a therapy start date.');
      return;
    }

    if (assignmentMode === 'direct' && !selectedPhysioId) {
      setBookingError('Please select a specialist from the list or choose the "Sohojogi Assigned Specialist" option.');
      return;
    }

    try {
      setSubmittingBooking(true);
      const payload = {
        package_id: selectedPackage?.id,
        package_option_name: selectedOption?.name || selectedPackage?.name,
        package_price: (selectedOption?.price || selectedPackage?.starts_from_price) * quantity,
        assignment_mode: assignmentMode,
        physiotherapist_id: assignmentMode === 'direct' ? selectedPhysioId : null,
        shift_preference: shiftPreference === 'morning' ? 'Morning Shift (09:00 - 13:00)' : shiftPreference === 'evening' ? 'Evening Shift (16:00 - 21:00)' : 'Home Visit',
        client_name: clientName,
        client_phone: clientPhone,
        client_address: clientAddress,
        start_date: startDate,
        duration: selectedPackage?.name?.includes('7-Session') ? '7 Sessions' : '30 Days',
        patient_details: patientDetails,
      };

      const res = await physiotherapistApi.bookPackage(payload);
      setBookingSuccess(res?.data || res);
    } catch (err: any) {
      console.error('Package booking error:', err);
      setBookingError(err.response?.data?.message || 'Booking could not be completed. Please try again.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="page-container">
        {/* Top Header & Join Action */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="mb-1 text-3xl font-bold text-slate-900" style={{ letterSpacing: '-0.5px' }}>
              Physiotherapy & Rehabilitation
            </h2>
            <p className="mb-0 text-[0.95rem] text-slate-500">
              Professional care from experienced consultant physiotherapists and specialized rehab packages
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/eshastho/physiotherapist/join"
              className="btn-outline-success inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold"
            >
              <i className="bi bi-person-plus"></i>
              <span>Join as a Physiotherapist</span>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs (Packages vs All Directory) */}
        <div className="mb-6 flex max-w-[420px] gap-2 rounded-full border bg-white p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`btn btn-sm flex-1 rounded-full py-2 font-bold transition-all ${
              activeTab === 'packages' ? 'bg-brand text-white shadow-md' : 'border-transparent bg-transparent text-slate-500'
            }`}
          >
            <i className="bi bi-box2-heart-fill mr-1.5"></i>
            Book Therapy Package
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`btn btn-sm flex-1 rounded-full py-2 font-bold transition-all ${
              activeTab === 'directory' ? 'bg-brand text-white shadow-md' : 'border-transparent bg-transparent text-slate-500'
            }`}
          >
            <i className="bi bi-people-fill mr-1.5"></i>
            All Specialists ({totalFound})
          </button>
        </div>

        {/* TAB 1: SERVICE PACKAGES BOOKING */}
        {activeTab === 'packages' && (
          <div>
            {bookingSuccess ? (
              <div className="mx-auto mb-6 max-w-[720px] rounded-2xl border-0 bg-white p-12 text-center shadow-md">
                <div className="mx-auto mb-4 inline-flex h-[70px] w-[70px] items-center justify-center rounded-full bg-green-100 text-green-600">
                  <i className="bi bi-check-circle-fill text-[2.5rem]"></i>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-slate-900">Physiotherapy Package Booking Confirmed!</h3>
                <p className="mx-auto mb-6 max-w-[540px] text-slate-500">
                  Your request has been received. Our specialist physiotherapist will contact you shortly to finalize the session schedule.
                </p>
                <div className="mx-auto mb-6 max-w-[460px] rounded-xl border bg-slate-100 p-3.5 text-left">
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">Booked Package:</span>
                    <strong className="text-sm text-slate-900">{bookingSuccess.package_option_name}</strong>
                  </div>
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">Package Fee:</span>
                    <strong className="text-sm font-bold text-emerald-600">৳ {Number(bookingSuccess.package_price).toLocaleString()}</strong>
                  </div>
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm text-slate-500">Assignment Method:</span>
                    <strong className="text-sm capitalize text-slate-900">
                      {bookingSuccess.assignment_mode === 'sohojogi_assigned' ? 'Sohojogi Assigned Specialist' : 'Directly Selected'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Start Date:</span>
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
                    className="btn-outline-success w-full rounded-full px-4 py-2 font-semibold sm:w-auto"
                  >
                    Book Another Package
                  </button>
                  <Link href="/" className="btn-primary w-full rounded-full px-4 py-2 font-semibold sm:w-auto">
                    Back to Home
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
                                ? 'border-2 border-emerald-700 bg-white shadow-md'
                                : 'border border-slate-200 bg-white hover:shadow-md'
                            }`}
                          >
                            <div className="mb-4 flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <img
                                  src={pkg.image_url || pkg.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=150&q=80'}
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
                                  className="h-5 w-5 cursor-pointer accent-emerald-700"
                                  checked={isSelected}
                                  onChange={() => {}}
                                />
                              </div>
                            </div>

                            {/* Tap to Schedule bar */}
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
                      <i className="bi bi-calendar-check mr-1.5 text-emerald-600"></i>
                      Select Schedule &amp; Shift
                    </h5>

                    <div className="mb-4">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">Therapy Start Date *</label>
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
                      <label className="mb-1.5 block text-xs font-semibold text-slate-500">Preferred Session Time *</label>
                      <div className="flex flex-col gap-2">
                        {[
                          { id: 'morning', label: 'Morning Shift (9:00 AM - 1:00 PM)', icon: 'bi-sun' },
                          { id: 'evening', label: 'Evening Shift (4:00 PM - 9:00 PM)', icon: 'bi-moon-stars' },
                          { id: 'home_visit', label: 'Home Visit Special Session', icon: 'bi-house-heart' },
                        ].map((shift) => (
                          <label
                            key={shift.id}
                            className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 transition-all ${
                              shiftPreference === shift.id
                                ? 'border-emerald-600 bg-emerald-50 font-bold text-slate-900'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <i className={`bi ${shift.icon}`}></i>
                              <span style={{ fontSize: '0.85rem' }}>{shift.label}</span>
                            </div>
                            <input
                              type="radio"
                              name="shiftPrefPhysio"
                              checked={shiftPreference === shift.id}
                              onChange={() => setShiftPreference(shift.id)}
                              className="ml-2 h-4 w-4 accent-emerald-600"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Package Options & Specialist Choice */}
                <div className="lg:col-span-7">
                  {/* Options Available Grid */}
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-baseline gap-2">
                      <h4 className="mb-0 text-xl font-bold text-slate-900">
                        {selectedPackage?.name || 'Physiotherapy Package'}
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
                                isOptionSelected ? 'border-emerald-700 shadow-md ring-1 ring-emerald-700' : 'border-slate-200'
                              }`}
                            >
                              <div className="relative h-[170px]">
                                <img
                                  src={selectedPackage?.image_url || selectedPackage?.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80'}
                                  alt={opt.name}
                                  className="h-full w-full object-cover"
                                />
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

                  {/* Assignment Selection */}
                  <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
                    <h5 className="mb-4 text-xs font-bold uppercase tracking-[0.5px] text-slate-900">
                      <i className="bi bi-person-check-fill mr-1.5 text-emerald-600"></i>
                      Choose How to Assign a Therapist
                    </h5>

                    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* Option 1: Sohojogi Assigns */}
                      <div>
                        <div
                          onClick={() => {
                            setAssignmentMode('sohojogi_assigned');
                            setSelectedPhysioId(null);
                          }}
                          className={`h-full cursor-pointer rounded-xl border p-4 transition-all ${
                            assignmentMode === 'sohojogi_assigned'
                              ? 'border-emerald-600 bg-emerald-50 shadow-md ring-1 ring-emerald-600'
                              : 'bg-slate-100'
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center rounded-full bg-emerald-600 px-2 py-0.5 text-[0.72rem] font-semibold text-white">
                              Recommended
                            </span>
                            <input
                              type="radio"
                              name="assignModePhysio"
                              checked={assignmentMode === 'sohojogi_assigned'}
                              onChange={() => {}}
                              className="h-4 w-4 accent-emerald-600"
                            />
                          </div>
                          <h6 className="mb-1 text-[0.95rem] font-bold text-slate-900">
                            Sohojogi Verified Specialist
                          </h6>
                          <p className="mb-0 text-[0.78rem] text-slate-500">
                            The Sohojogi team will assign an experienced consultant therapist based on your condition and rehab schedule.
                          </p>
                        </div>
                      </div>

                      {/* Option 2: Direct Choice */}
                      <div>
                        <div
                          onClick={() => setAssignmentMode('direct')}
                          className={`h-full cursor-pointer rounded-xl border p-4 transition-all ${
                            assignmentMode === 'direct'
                              ? 'border-emerald-600 bg-emerald-50 shadow-md ring-1 ring-emerald-600'
                              : 'bg-slate-100'
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-600">
                              Custom Choice
                            </span>
                            <input
                              type="radio"
                              name="assignModePhysio"
                              checked={assignmentMode === 'direct'}
                              onChange={() => {}}
                              className="h-4 w-4 accent-emerald-600"
                            />
                          </div>
                          <h6 className="mb-1 text-[0.95rem] font-bold text-slate-900">
                            Select Your Preferred Therapist Directly
                          </h6>
                          <p className="mb-0 text-[0.78rem] text-slate-500">
                            Browse profiles and directly choose the therapist you prefer from the list.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Matched Physiotherapists */}
                    {assignmentMode === 'direct' && (
                      <div className="border-t pt-4">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-sm font-bold text-slate-900">
                            Available specialists for selected session ({shiftPreference}):
                          </span>
                          <span className="badge badge-green rounded-full">
                            {matchedPhysios.length} matched
                          </span>
                        </div>

                        <div className="flex max-h-[260px] flex-col gap-2 overflow-y-auto">
                          {matchedPhysios.map((pt) => {
                            const isChosen = selectedPhysioId === pt.id;
                            return (
                              <div
                                key={pt.id}
                                onClick={() => setSelectedPhysioId(pt.id)}
                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 transition-all ${
                                  isChosen ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={pt.image_url || '/assets/images/doctor-default.png'}
                                    alt={pt.name}
                                    className="h-[42px] w-[42px] rounded-full border object-cover"
                                  />
                                  <div>
                                    <h6 className="mb-0 text-sm font-bold text-slate-900">{pt.name}</h6>
                                    <div className="text-xs text-slate-500">
                                      {pt.speciality || 'Consultant Physiotherapist'} • {pt.district?.name ?? 'Rangpur'}
                                    </div>
                                    <div className="text-[0.72rem] font-semibold text-emerald-600">
                                      <i className="bi bi-clock-check mr-1"></i>
                                      Time: {pt.work_start_time || '09:00'} - {pt.work_end_time || '21:00'}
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
                      <i className="bi bi-file-earmark-person-fill mr-1.5 text-emerald-600"></i>
                      Patient &amp; Therapy Booking Details
                    </h5>

                    {bookingError && (
                      <div className="alert-danger mb-4 rounded-xl px-3 py-2 text-sm">
                        <i className="bi bi-exclamation-triangle mr-1"></i> {bookingError}
                      </div>
                    )}

                    <form onSubmit={handlePackageBookingSubmit}>
                      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-500">Your Name *</label>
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
                          <label className="mb-1 block text-xs font-semibold text-slate-500">Mobile Number *</label>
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
                          <label className="mb-1 block text-xs font-semibold text-slate-500">Therapy Address / House No. *</label>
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
                          <label className="mb-1 block text-xs font-semibold text-slate-500">Patient Condition &amp; Therapy History</label>
                          <textarea
                            rows={3}
                            className="input-tl py-2"
                            placeholder="Describe paralysis, stroke, back/knee pain, or post-fracture rehab needs..."
                            value={patientDetails}
                            onChange={(e) => setPatientDetails(e.target.value)}
                          ></textarea>
                        </div>
                      </div>

                      {/* Package Total Summary */}
                      <div className="mb-6 flex items-center justify-between rounded-xl border bg-slate-100 p-4">
                        <div>
                          <div className="text-sm text-slate-500">Selected Package:</div>
                          <strong className="text-slate-900">{selectedOption?.name || selectedPackage?.name}</strong>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-slate-500">Total Fee:</div>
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
                            Confirming booking...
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

        {/* TAB 2: ALL PHYSIOTHERAPISTS DIRECTORY */}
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
                    className="p-0 text-sm font-semibold text-emerald-600 hover:underline"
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

            {/* Right: Physiotherapists Grid */}
            <div className="md:col-span-8 lg:col-span-9">
              {loadingPhysio ? (
                <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:lg:grid-cols-3">
                  <CardGridSkeleton count={6} columns="" />
                </div>
              ) : physiotherapists.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {physiotherapists.map((pt: any) => (
                    <div key={pt.id}>
                      <div className="card-tl hover-elevate flex h-full flex-col rounded-2xl p-6 text-center">
                        {/* Avatar with soft halo */}
                        <div className="mb-4 flex justify-center">
                          <div
                            className="h-[92px] w-[92px] rounded-full p-[3px]"
                            style={{ background: 'linear-gradient(135deg, #bbf7d0 0%, #dcfce7 100%)' }}
                          >
                            <img
                              src={pt.image_url || '/assets/images/doctor-default.png'}
                              alt={pt.name}
                              className="h-full w-full rounded-full bg-white object-cover"
                            />
                          </div>
                        </div>

                        {/* Name & Role */}
                        <h5 className="mb-1 truncate text-lg font-bold text-slate-900" title={pt.name}>
                          {pt.name}
                        </h5>
                        <div className="mb-2 truncate text-sm font-semibold text-emerald-600">
                          {pt.speciality || pt.qualification || 'Consultant Physiotherapist'}
                        </div>

                        {/* Location */}
                        <div className="mb-4 flex items-center justify-center gap-1 text-sm text-slate-500">
                          <i className="bi bi-geo-alt-fill text-red-600 text-[0.85rem]"></i>
                          <span className="truncate">
                            {pt.upazila?.name ? `${pt.upazila.name}, ` : ''}
                            {pt.district?.name || 'Rangpur'}
                          </span>
                        </div>

                        {/* Shifts / Hours info badge */}
                        {pt.work_start_time && (
                          <div className="mb-4 rounded-lg bg-slate-100 px-2 py-1 text-sm text-slate-500">
                            <i className="bi bi-clock mr-1 text-emerald-600"></i>
                            {pt.work_start_time} - {pt.work_end_time || '21:00'}
                          </div>
                        )}

                        {/* Divider */}
                        <div className="mt-auto flex items-center justify-between border-t pt-4">
                          <Link
                            href={`/eshastho/physiotherapists/${pt.id}`}
                            className="btn-outline-success btn-sm rounded-full px-3 py-1 font-medium text-[0.825rem]"
                          >
                            View Profile
                          </Link>
                          <span className="text-[0.825rem] font-semibold text-slate-500">
                            {pt.rate_type || 'Negotiable'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border bg-white p-12 text-center shadow-sm">
                  <i className="bi bi-person-x mb-4 block text-[2.5rem] text-slate-500"></i>
                  <h5 className="mb-1 text-lg font-bold text-slate-900">No Physiotherapists Found</h5>
                  <p className="mb-4 text-sm text-slate-500">No physiotherapy specialists are currently listed in your selected district or upazila.</p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="btn-primary btn-sm rounded-full px-3 py-1.5 font-semibold"
                  >
                    Reset All Filters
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
