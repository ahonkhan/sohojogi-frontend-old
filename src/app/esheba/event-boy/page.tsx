"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiUsers,
  FiCheckCircle,
  FiShield,
  FiClock,
  FiPhone,
  FiCalendar,
  FiArrowLeft,
  FiMapPin,
  FiAward,
  FiCheck,
  FiPlus,
  FiMinus,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi';

function EventBoyContent() {
  const [activeTab, setActiveTab] = useState<'packages' | 'directory'>('packages');

  // Packages state (Caregiver-style)
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [expandedPackageId, setExpandedPackageId] = useState<number | null>(null);

  // Staff Members Directory
  const [staffMembers, setStaffMembers] = useState<any[]>([]);
  const [totalStaff, setTotalStaff] = useState(75);
  const [loading, setLoading] = useState(true);

  // Assignment Mode
  const [assignmentMode, setAssignmentMode] = useState<'sohojogi_assigned' | 'direct'>('sohojogi_assigned');
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null);

  // Booking Calculator State
  const [staffCount, setStaffCount] = useState<number>(3);
  const [eventDate, setEventDate] = useState('');
  const [shift, setShift] = useState('half_day');
  const [eventType, setEventType] = useState('wedding');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [venue, setVenue] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await eshebaApi.getEventBoys();
      const pkgs = res.packages || [];
      setPackages(pkgs);
      if (pkgs.length > 0) {
        setSelectedPackage(pkgs[0]);
        setExpandedPackageId(pkgs[0].id);
        if (pkgs[0].options && pkgs[0].options.length > 0) {
          setSelectedOption(pkgs[0].options[0]);
        }
      }
      setStaffMembers(res.staff_members || []);
      setTotalStaff(res.total_available_staff || 75);
    } catch (err) {
      console.error('Failed to load event boys data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const unitPrice = selectedOption ? Number(selectedOption.price) : Number(selectedPackage?.starts_from_price || 700);
  const totalCost = unitPrice * staffCount;

  const handlePackageSelect = (pkg: any) => {
    setSelectedPackage(pkg);
    setExpandedPackageId(expandedPackageId === pkg.id ? null : pkg.id);
    if (pkg.options && pkg.options.length > 0) {
      setSelectedOption(pkg.options[0]);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await eshebaApi.bookEventBoys({
        package_id: selectedPackage?.id,
        package_title: selectedPackage?.name,
        package_option_name: selectedOption?.name,
        package_price: unitPrice,
        staff_count: staffCount,
        assignment_mode: assignmentMode,
        event_boy_id: assignmentMode === 'direct' ? selectedStaffId : null,
        event_date: eventDate,
        shift: selectedOption?.shift_type || shift,
        event_type: eventType,
        contact_name: contactName,
        phone,
        venue,
        total_cost: totalCost,
        notes,
      });
      setBookingSuccess(res);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f7] text-slate-800 pb-16">
      {/* Slim Green Top Accent Band (Matching Reference) */}
      <div className="w-full h-10 bg-[#0f6b4a]" />

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 -mt-7">
        {/* Navigation Tabs (Matching Reference Pill Bar) */}
        <div className="bg-white rounded-full shadow-md border border-slate-200/80 p-1.5 mb-8 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('packages')}
            className={`flex-1 py-3 rounded-full font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
              activeTab === 'packages'
                ? 'bg-[#0f6b4a] text-white shadow-sm'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <FiAward className="text-base" />
            <span>Event Boy Packages &amp; Schedule</span>
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex-1 py-3 rounded-full font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
              activeTab === 'directory'
                ? 'bg-[#0f6b4a] text-white shadow-sm'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <FiUsers className="text-base" />
            <span>Staff &amp; Assistants Directory ({staffMembers.length})</span>
          </button>
        </div>

        {/* TAB 1: Event Boy Unified Layout (Matching Reference) */}
        {activeTab === 'packages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Select Service + Mascot & Staff Assignment Card (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-0.5 tracking-tight">Select a service</h2>
                <p className="text-sm text-slate-500">
                  Choose a package for your event:
                </p>
              </div>

              {/* Unified Event Boy Card with Mascot + Assignment Method */}
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 overflow-hidden">
                {/* Card Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0f6b4a] border border-emerald-200/70">
                    <FiCalendar className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#14532D] leading-tight">
                      Event Boy
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Professional support for your event
                    </p>
                  </div>
                </div>

                {/* Mascot + Assignment Side-by-Side */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  {/* Left: Mascot Illustration */}
                  <div className="md:col-span-5 flex items-center justify-center">
                    <img
                      src="/assets/images/event-boy-mascot.jpg"
                      alt="Sohojogi Event Boy"
                      className="w-full max-w-[240px] h-auto object-contain rounded-2xl"
                    />
                  </div>

                  {/* Right: Staff Assignment Method */}
                  <div className="md:col-span-7 md:border-l md:border-slate-100 md:pl-5">
                    <h4 className="text-base font-extrabold text-slate-900 mb-1">
                      Staff Assignment Method
                    </h4>
                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      Have Sohojogi send an experienced event boy, or pick your preferred event boy directly from profiles:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => {
                          setAssignmentMode('sohojogi_assigned');
                          setSelectedStaffId(null);
                        }}
                        className={`cursor-pointer rounded-2xl p-3.5 border-2 transition ${
                          assignmentMode === 'sohojogi_assigned'
                            ? 'border-[#0f6b4a] bg-emerald-50/25 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2 font-bold text-xs text-slate-900">
                          <div
                            className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              assignmentMode === 'sohojogi_assigned'
                                ? 'border-[#0f6b4a] bg-[#0f6b4a] text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {assignmentMode === 'sohojogi_assigned' && <FiCheck className="text-[10px]" />}
                          </div>
                          <span>Assigned by Sohojogi</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1.5 pl-6 leading-snug">
                          (We will ensure a verified, trained event boy arrives at your event on time)
                        </p>
                      </div>

                      <div
                        onClick={() => setAssignmentMode('direct')}
                        className={`cursor-pointer rounded-2xl p-3.5 border-2 transition ${
                          assignmentMode === 'direct'
                            ? 'border-[#0f6b4a] bg-emerald-50/25 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2 font-bold text-xs text-slate-900">
                          <div
                            className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              assignmentMode === 'direct'
                                ? 'border-[#0f6b4a] bg-[#0f6b4a] text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {assignmentMode === 'direct' && <FiCheck className="text-[10px]" />}
                          </div>
                          <span>Choose Specific Staff</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1.5 pl-6 leading-snug">
                          (Browse profiles and schedule to choose your event boy)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Selection Grid */}
                {assignmentMode === 'direct' && (
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="text-xs font-bold text-slate-800">
                        Available Event Boy Profiles (Active Schedule)
                      </div>
                      <span className="text-[11px] font-bold text-[#0f6b4a] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        {staffMembers.length} available
                      </span>
                    </div>
                    {loading ? (
                      <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                        Loading event boy profiles...
                      </div>
                    ) : staffMembers.length === 0 ? (
                      <div className="py-6 px-4 text-center rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900">
                        <div className="font-bold mb-1">No event boy profiles found yet</div>
                        <p className="mb-0 text-[11px] text-amber-800">
                          Please select <strong>Assigned by Sohojogi</strong> to book immediately, or add active event boys from the Admin Panel.
                        </p>
                      </div>
                    ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto p-1">
                      {staffMembers.map((staff) => {
                        const isChosen = selectedStaffId === staff.id;
                        return (
                          <div
                            key={staff.id}
                            onClick={() => setSelectedStaffId(staff.id)}
                            className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center gap-3 ${
                              isChosen
                                ? 'border-[#0f6b4a] bg-emerald-50/30'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <img
                              src={staff.avatar}
                              alt={staff.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-bold text-slate-900 truncate">{staff.name}</h5>
                              <div className="text-[11px] text-[#0f6b4a] font-medium">
                                {staff.category === 'vip' ? 'VIP Protocol' : 'Catering & Service'}
                              </div>
                              <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                                ★ {staff.rating} ({staff.experience})
                              </div>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isChosen ? 'border-[#0f6b4a] bg-[#0f6b4a] text-white' : 'border-slate-300'
                              }`}
                            >
                              {isChosen && <FiCheck className="text-xs" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    )}
                  </div>
                )}
              </div>

              {/* Compact Package Selector Chips (if multiple packages exist) */}
              {packages.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="text-xs font-bold text-slate-700 mb-2.5">
                    Available Packages &amp; Options:
                  </div>
                  <div className="space-y-2.5">
                    {packages.map((pkg) => {
                      const isSelected = selectedPackage?.id === pkg.id;
                      return (
                        <div key={pkg.id} className="space-y-2">
                          <button
                            type="button"
                            onClick={() => handlePackageSelect(pkg)}
                            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border-2 text-left transition ${
                              isSelected
                                ? 'border-[#0f6b4a] bg-emerald-50/40'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div>
                              <div className="text-sm font-bold text-slate-900">{pkg.name}</div>
                              <div className="text-[11px] text-slate-500">
                                Starts from <strong className="text-[#0f6b4a]">৳ {Number(pkg.starts_from_price).toLocaleString('en-US')}</strong>
                              </div>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected ? 'border-[#0f6b4a] bg-[#0f6b4a] text-white' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <FiCheck className="text-xs" />}
                            </span>
                          </button>

                          {isSelected && pkg.options && pkg.options.length > 0 && (
                            <div className="flex flex-wrap gap-2 pl-1">
                              {pkg.options.map((opt: any, optIdx: number) => {
                                const isOpt = selectedOption?.name === opt.name;
                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    onClick={() => {
                                      setSelectedPackage(pkg);
                                      setSelectedOption(opt);
                                    }}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                                      isOpt
                                        ? 'bg-[#0f6b4a] text-white border-[#0f6b4a]'
                                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
                                    }`}
                                  >
                                    {opt.name} — ৳{Number(opt.price).toLocaleString('en-US')}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Booking Summary Form (5 cols) */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sticky top-6">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  Booking Calculator & Order
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Enter staff count and date for an instant estimate and confirmation.
                </p>

                {bookingSuccess ? (
                  <div className="p-5 rounded-2xl bg-teal-50 border border-teal-200 text-center text-teal-950">
                    <FiCheckCircle className="text-4xl text-teal-600 mx-auto mb-2" />
                    <h4 className="text-base font-bold">Booking Confirmed!</h4>
                    <p className="text-xs text-teal-800 mt-1">{bookingSuccess.message}</p>
                    <div className="mt-3 py-2 px-3 bg-white rounded-xl border border-teal-200 text-xs font-mono font-bold text-teal-700">
                      Booking ID: {bookingSuccess.booking_id}
                    </div>
                    <button
                      onClick={() => setBookingSuccess(null)}
                      className="mt-4 px-5 py-2 rounded-xl bg-teal-700 text-white font-bold text-xs hover:bg-teal-800 transition"
                    >
                      Make Another Booking
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-3">
                    {/* Selected Summary Card */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-xs space-y-1">
                      <div className="text-slate-500 text-[11px] font-medium">Selected Package &amp; Option:</div>
                      <div className="font-bold text-[#14532D] text-sm">
                        {selectedPackage?.name}
                      </div>
                      <div className="font-semibold text-slate-700">
                        {selectedOption ? selectedOption.name : 'Standard Option'}
                      </div>
                      <div className="text-[#0f6b4a] font-extrabold text-xs">
                        ৳ {unitPrice} / per staff
                      </div>
                    </div>

                    {/* Staff Counter */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Required Staff Count:
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setStaffCount((prev) => Math.max(1, prev - 1))}
                          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm transition"
                        >
                          <FiMinus />
                        </button>
                        <div className="flex-1 text-center py-2.5 bg-white border border-slate-200 rounded-xl font-extrabold text-base text-slate-900 shadow-2xs">
                          {staffCount} {staffCount === 1 ? 'person' : 'people'}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStaffCount((prev) => prev + 1)}
                          className="w-10 h-10 rounded-xl bg-[#0f6b4a] hover:bg-[#14532D] text-white flex items-center justify-center font-bold text-sm shadow-sm transition"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>

                    {/* Total Cost Display */}
                    <div className="p-4 rounded-2xl bg-[#0f6b4a] text-white flex items-center justify-between shadow-sm">
                      <div>
                        <div className="text-[11px] text-emerald-100">Estimated Total Cost:</div>
                        <div className="text-2xl font-black leading-tight">৳ {totalCost.toLocaleString('en-US')}</div>
                      </div>
                      <span className="text-xs text-white px-3 py-1.5 rounded-lg bg-[#14532D]/70 font-bold">
                        {staffCount} × ৳ {unitPrice}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Event Date *</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="input-tl !px-3 !py-2 !text-xs !rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Event Type</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="select-tl !px-3 !py-2 !text-xs !rounded-xl"
                        >
                          <option value="wedding">Wedding / Reception / Feast</option>
                          <option value="birthday">Birthday / Family Party</option>
                          <option value="corporate">Corporate Conference</option>
                          <option value="exhibition">Fair &amp; Exhibition</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Name"
                        className="input-tl !px-3 !py-2 !text-xs !rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Event Venue / Area *</label>
                      <input
                        type="text"
                        required
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="e.g. Police Line Community Center, Rangpur"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition disabled:opacity-50 mt-2"
                    >
                      {submitting ? 'Submitting Booking...' : 'Book Event Staff'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Staff Directory */}
        {activeTab === 'directory' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {staffMembers.map((staff) => (
                <div
                  key={staff.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <img
                        src={staff.avatar}
                        alt={staff.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-100">
                          {staff.category === 'vip' ? 'VIP Protocol' : 'Catering & Service'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">{staff.name}</h3>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {staff.experience} • ★ {staff.rating} ({staff.reviews_count} jobs)
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {staff.skills?.map((s: string, sIdx: number) => (
                        <span key={sIdx} className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-emerald-700 font-bold">Verified Staff</span>
                    <button
                      onClick={() => {
                        setActiveTab('packages');
                        setAssignmentMode('direct');
                        setSelectedStaffId(staff.id);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition"
                    >
                      Book Package
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventBoyPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading...</div>}>
      <EventBoyContent />
    </Suspense>
  );
}
