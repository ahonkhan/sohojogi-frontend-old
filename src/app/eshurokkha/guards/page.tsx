"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { esurokkhaApi } from '@/lib/api';
import {
  FiShield,
  FiUserCheck,
  FiCheckCircle,
  FiPhone,
  FiMapPin,
  FiCheck,
  FiArrowLeft,
  FiAward,
  FiClock,
  FiUsers,
  FiX,
  FiPlus,
  FiMinus,
  FiCalendar,
  FiChevronDown,
  FiStar,
} from 'react-icons/fi';

function GuardsContent() {
  const [packages, setPackages] = useState<any[]>([]);
  const [guards, setGuards] = useState<any[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [totalGuards, setTotalGuards] = useState(120);
  const [loading, setLoading] = useState(true);

  // Active View Tab: Packages Booking vs Guard Directory
  const [activeTab, setActiveTab] = useState<'packages' | 'directory'>('packages');

  // Selected Service Package & Option
  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);
  const [selectedOption, setSelectedOption] = useState<any | null>(null);

  // Staff Assignment Mode
  const [assignmentMode, setAssignmentMode] = useState<'sohojogi_assigned' | 'direct'>('sohojogi_assigned');
  const [selectedGuard, setSelectedGuard] = useState<any | null>(null);

  // Booking Form Fields
  const [guardCount, setGuardCount] = useState<number>(1);
  const [propertyType, setPropertyType] = useState('residential');
  const [location, setLocation] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await esurokkhaApi.getGuardPackages();
      const pkgs = res.data || [];
      const gList = res.guards || [];
      setPackages(pkgs);
      setGuards(gList);
      setFeatures(res.features || []);
      setTotalGuards(res.total_guards_deployed || 120);

      if (pkgs.length > 0) {
        setSelectedPackage(pkgs[0]);
        if (pkgs[0].options && pkgs[0].options.length > 0) {
          setSelectedOption(pkgs[0].options[0]);
        }
      }
      if (gList.length > 0) {
        setSelectedGuard(gList[0]);
      }
    } catch (err) {
      console.error('Failed to load guard packages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate pricing
  const unitPrice = selectedOption?.price || selectedPackage?.starts_from_price || 12000;
  const totalPrice = unitPrice * guardCount;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !selectedOption) return;

    try {
      setSubmitting(true);
      const res = await esurokkhaApi.bookGuard({
        package_id: selectedPackage.id,
        guard_title: selectedPackage.name,
        package_option_name: selectedOption.name,
        package_price: selectedOption.price,
        assignment_mode: assignmentMode,
        security_guard_id: assignmentMode === 'direct' ? selectedGuard?.id : null,
        guard_count: guardCount,
        shift: selectedOption.shift_type || selectedOption.name,
        property_type: propertyType,
        location,
        contact_name: contactName,
        phone,
        total_monthly_cost: totalPrice,
        notes: `Start date: ${startDate || 'ASAP'} | Venue: ${location} | ${notes}`,
      });

      setBookingSuccess({
        booking_id: res.booking_id,
        package_name: selectedPackage.name,
        option_name: selectedOption.name,
        guard_count: guardCount,
        total_price: totalPrice,
        assignment_mode: assignmentMode,
        guard_name: assignmentMode === 'direct' ? selectedGuard?.name : 'Sohojogi Verified Team',
        start_date: startDate || 'ASAP',
      });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-20">
      {/* Top Banner Header */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #0369a1 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-sky-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> Back to Home
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
                <FiShield className="text-amber-300" />
                <span>eSurokkha Professional Security Guard Service</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Smart & Trained Security Guards
              </h1>
              <p className="mt-2 text-sky-100 text-sm md:text-base max-w-2xl leading-relaxed">
                100% NID & police-verified uniformed security personnel for apartments, housing societies, corporate offices, showrooms & VIP protocols.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-300">{totalGuards}+</div>
                <div className="text-[11px] text-sky-100 font-medium">Guards Deployed</div>
              </div>
              <div className="w-[1px] h-9 bg-white/20"></div>
              <div className="text-center px-2">
                <div className="text-2xl font-black text-white">24/7</div>
                <div className="text-[11px] text-sky-100 font-medium">Supervisor Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 -mt-6">
        {/* Navigation Tabs (Packages vs All Guards Directory) */}
        <div className="mb-6 flex max-w-md flex-wrap gap-2 rounded-full border border-slate-200 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'packages'
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiShield />
            Service Package Booking
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`flex-1 py-2 px-4 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'directory'
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FiUsers />
            All Security Guards ({guards.length})
          </button>
        </div>

        {/* Success Modal / State */}
        {bookingSuccess && (
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-xl p-8 max-w-xl mx-auto my-8 text-center animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-black">
              ✓
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
              Booking Ref: #{bookingSuccess.booking_id}
            </span>
            <h2 className="text-2xl font-black text-slate-800 mb-2">
              Security Guard Request Received!
            </h2>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              Our security field officer will visit your location to assess the venue and finalize the duty roster.
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Package:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.package_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Shift / Plan:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.option_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Guard Count:</span>
                <span className="font-bold text-indigo-700">{bookingSuccess.guard_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assignment:</span>
                <span className="font-bold text-slate-800">
                  {bookingSuccess.assignment_mode === 'sohojogi_assigned'
                    ? 'Sohojogi Best Representative (Assigned)'
                    : bookingSuccess.guard_name}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base">
                <span className="text-slate-700">Total Monthly Rate:</span>
                <span className="text-emerald-700">৳ {Number(bookingSuccess.total_price).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 text-sm transition"
              >
                New Request
              </button>
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-[#1e3a8a] text-white font-semibold text-sm hover:bg-blue-900 transition"
              >
                Back to Home
              </Link>
            </div>
          </div>
        )}

        {/* TAB 1: SERVICE PACKAGES BOOKING (Caregiver Pattern) */}
        {!bookingSuccess && activeTab === 'packages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Select a Service (Accordion Style) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Select a service</h2>
                    <p className="text-xs text-slate-500">Choose the right security category for your needs</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200">
                    3 Categories
                  </span>
                </div>

                {loading ? (
                  <div className="py-12 text-center text-slate-400">
                    <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading packages...
                  </div>
                ) : (
                  <div className="space-y-3.5">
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
                          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#1e3a8a] ring-2 ring-blue-600/20 bg-blue-50/20 shadow-sm'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl overflow-hidden relative shrink-0 bg-slate-100 border border-slate-200">
                              <Image
                                src={pkg.image || 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400'}
                                alt={pkg.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1">
                                  {pkg.name}
                                </h3>
                                {isSelected && (
                                  <span className="w-5 h-5 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center text-xs shrink-0">
                                    ✓
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{pkg.description}</p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                  Starts from ৳ {Number(pkg.starts_from_price).toLocaleString()}
                                </span>
                                <span className="text-[11px] font-semibold text-blue-700 flex items-center gap-0.5">
                                  Tap to Schedule & Options →
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Options Accordion List when selected */}
                          {isSelected && pkg.options && pkg.options.length > 0 && (
                            <div className="mt-3.5 pt-3.5 border-t border-slate-200 space-y-2">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                Shift & Schedule Options:
                              </div>
                              {pkg.options.map((opt: any, idx: number) => {
                                const isOptSelected = selectedOption?.name === opt.name;
                                return (
                                  <div
                                    key={idx}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedOption(opt);
                                    }}
                                    className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                                      isOptSelected
                                        ? 'border-emerald-600 bg-emerald-50/50 shadow-2xs'
                                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="font-bold text-xs text-slate-900">{opt.name}</div>
                                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 whitespace-nowrap">
                                        <FiClock className="text-slate-400" />
                                        <span>{opt.shift_hours || 12} Hours</span>
                                        <span>•</span>
                                        <span>{opt.shift_type || 'Shift'}</span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className="font-extrabold text-sm text-emerald-700 whitespace-nowrap">
                                        ৳ {Number(opt.price).toLocaleString()}
                                      </span>
                                      <span
                                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                                          isOptSelected
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-white text-slate-700 border border-slate-300'
                                        }`}
                                      >
                                        {isOptSelected ? 'Selected ✓' : '[Add]'}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Verified Features Card */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm">
                <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                  <FiAward className="text-blue-600" />
                  Sohojogi Security Guarantee
                </h4>
                <div className="space-y-2 text-xs text-slate-600">
                  {features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <FiCheck className="text-emerald-600 mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Schedule & Guard Assignment & Checkout */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm">
                <div className="border-b border-slate-100 pb-4 mb-5">
                  <span className="text-xs font-semibold px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                    Step 2: Staff Assignment & Booking
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-2">
                    Select Security Staff & Order Details
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    You selected: <span className="font-bold text-slate-800">{selectedPackage?.name}</span> ({selectedOption?.name})
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-5">
                  {/* Step 2.1: Staff Assignment Mode (Caregiver Style) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Staff Assignment Method
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => setAssignmentMode('sohojogi_assigned')}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          assignmentMode === 'sohojogi_assigned'
                            ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                              assignmentMode === 'sohojogi_assigned' ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300'
                            }`}
                          >
                            ✓
                          </span>
                          Assigned by Sohojogi
                        </div>
                        <p className="text-xs text-slate-500 mt-1 pl-6 leading-relaxed">
                          The Sohojogi team will assign the most experienced, fastest & verified guard for your location.
                        </p>
                      </div>

                      <div
                        onClick={() => setAssignmentMode('direct')}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          assignmentMode === 'direct'
                            ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                              assignmentMode === 'direct' ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300'
                            }`}
                          >
                            ✓
                          </span>
                          Choose a Specific Guard
                        </div>
                        <p className="text-xs text-slate-500 mt-1 pl-6 leading-relaxed">
                          Browse guard experience, height & profile from the list to pick your preferred person.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Direct Guard Selection Profiles (when direct mode selected) */}
                  {assignmentMode === 'direct' && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
                        <span>Available Security Guard Profiles:</span>
                        <span className="text-[11px] text-blue-700">{guards.length} ready</span>
                      </div>

                      {guards.length === 0 ? (
                        <div className="py-6 px-4 text-center rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900">
                          <div className="font-bold mb-1">No security guard profiles found yet</div>
                          <p className="mb-0 text-[11px] text-amber-800">
                            Please select <strong>Assigned by Sohojogi</strong> to book immediately, or add active guards from the Admin Panel.
                          </p>
                        </div>
                      ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                        {guards.map((g) => {
                          const isGSelected = selectedGuard?.id === g.id;
                          return (
                            <div
                              key={g.id}
                              onClick={() => setSelectedGuard(g)}
                              className={`p-3 rounded-xl border cursor-pointer transition-all bg-white flex items-center gap-3 ${
                                isGSelected
                                  ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-full overflow-hidden relative shrink-0 border border-slate-200 bg-slate-100">
                                <Image
                                  src={g.avatar || 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400'}
                                  alt={g.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-xs text-slate-900 truncate">{g.name}</div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                                  <span>{g.experience_years}</span>
                                  <span>•</span>
                                  <span className="text-amber-600 flex items-center">
                                    <FiStar className="inline text-[10px] fill-amber-500 mr-0.5" />
                                    {g.rating}
                                  </span>
                                </div>
                                <div className="text-[10px] text-emerald-700 font-medium">
                                  Badge: {g.badge_number || 'Verified'}
                                </div>
                              </div>
                              {isGSelected && (
                                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs shrink-0">
                                  ✓
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      )}
                    </div>
                  )}

                  {/* Step 2.2: Guard Count & Property Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Required Guard Count (Staff Count)
                      </label>
                      <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden p-1">
                        <button
                          type="button"
                          onClick={() => setGuardCount(Math.max(1, guardCount - 1))}
                          className="w-10 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-lg transition"
                        >
                          <FiMinus />
                        </button>
                        <span className="flex-1 text-center font-bold text-base text-slate-900">
                          {guardCount} {guardCount === 1 ? 'Guard' : 'Guards'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGuardCount(guardCount + 1)}
                          className="w-10 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-lg transition"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Property / Organization Type
                      </label>
                      <select
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="residential">Residential Home / Apartment Society</option>
                        <option value="corporate">Corporate Office / Showroom</option>
                        <option value="factory">Factory / Warehouse</option>
                        <option value="bank">Bank Branch / ATM Booth</option>
                        <option value="event">Event / Exhibition / Fair</option>
                      </select>
                    </div>
                  </div>

                  {/* Step 2.3: Contact & Venue Form */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Your Name (Client Name) *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Md. Jahid Hasan"
                        className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Mobile Number (Phone) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 017xxxxxxxx"
                        className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Expected Start Date
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Location / Venue Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. RDRS Mor, Jail Road, Rangpur"
                        className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Additional Instructions or Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Whether the gate has CCTV, night patrol timings, etc..."
                      className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Price Calculation Summary Box */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-600">
                        Estimated Rate: ৳ {Number(unitPrice).toLocaleString()} × {guardCount} {guardCount === 1 ? 'guard' : 'guards'}
                      </div>
                      <div className="text-lg font-extrabold text-[#1e3a8a]">
                        Total: ৳ {Number(totalPrice).toLocaleString()}
                        <span className="text-xs text-slate-500 font-normal ml-1">/ monthly contract</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#1e3a8a] text-white font-bold text-sm hover:bg-blue-900 transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                    >
                      {submitting ? 'Processing...' : 'Confirm Booking Request →'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ALL SECURITY GUARDS DIRECTORY */}
        {activeTab === 'directory' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Verified Security Guard Directory</h3>
                <p className="text-xs text-slate-500">
                  Every guard registered with Sohojogi is police-verified and trained for disciplined duty.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('packages')}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
              >
                Book from Packages
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {guards.map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-3.5 mb-3">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden relative shrink-0 border border-slate-200 bg-slate-100">
                        <Image
                          src={g.avatar || 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400'}
                          alt={g.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {g.badge_number || 'Verified Guard'}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-1">{g.name}</h4>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <FiAward className="text-blue-600" />
                          <span>{g.experience_years} experience</span>
                          <span>•</span>
                          <span className="text-amber-600 font-semibold flex items-center">
                            ★ {g.rating}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 my-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      <div>
                        <b>Height:</b> {g.height || "5' 9\""}
                      </div>
                      <div>
                        <b>Background:</b> {g.background_type || 'Trained Residential & Corporate Guard'}
                      </div>
                      <div className="flex items-center gap-2 pt-1 text-emerald-700 font-medium">
                        <FiCheckCircle className="text-emerald-600" />
                        <span>100% NID & Police Clearance Verified</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGuard(g);
                      setAssignmentMode('direct');
                      setActiveTab('packages');
                    }}
                    className="w-full py-2.5 rounded-xl border border-blue-600 text-blue-700 font-bold text-xs hover:bg-blue-50 transition text-center"
                  >
                    Select This Guard & Book →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GuardsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
          Loading...
        </div>
      }
    >
      <GuardsContent />
    </Suspense>
  );
}
