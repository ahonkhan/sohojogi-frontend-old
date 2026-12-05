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
      alert(err?.response?.data?.message || 'সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Hero Header */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #0f766e 0%, #0d9488 50%, #059669 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-teal-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
                <FiUsers className="text-amber-300" />
                <span>ই-সেবা ইভেন্ট বয় ও কর্মী প্যাকেজ সিস্টেম</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                ইভেন্ট বয় সার্ভিস প্যাকেজ ও বুকিং
              </h1>
              <p className="mt-2 text-teal-100 text-sm md:text-base max-w-2xl leading-relaxed">
                প্যাকেজ নির্বাচন করুন, কর্মী সংখ্যা ও শিফট নির্ধারণ করুন। সহযোগীর দক্ষ টিম অথবা পছন্দের কর্মী নিশ্চিত করুন।
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-300">{totalStaff}+</div>
                <div className="text-[11px] text-teal-100">প্রশিক্ষিত কর্মী সক্রিয়</div>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <div className="text-2xl font-black text-white">১০০%</div>
                <div className="text-[11px] text-teal-100">এনআইডি ভেরিফাইড</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 -mt-6">
        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 mb-8 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('packages')}
            className={`flex-1 py-3 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
              activeTab === 'packages'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FiAward className="text-base" />
            <span>ইভেন্ট বয় প্যাকেজ ও শিডিউল (Caregiver স্টাইল)</span>
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex-1 py-3 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
              activeTab === 'directory'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FiUsers className="text-base" />
            <span>কর্মী ও সহকারী ডিরেক্টরি ({staffMembers.length})</span>
          </button>
        </div>

        {/* TAB 1: Caregiver-Style Packages Workflow */}
        {activeTab === 'packages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Select Service & Options (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-1">Select a service</h2>
                <p className="text-xs text-slate-500 mb-4">
                  আপনার ইভেন্টের জন্য প্যাকেজ নির্বাচন করুন:
                </p>

                {/* Package Cards with Accordion (Image 1 & 2 Style) */}
                <div className="space-y-4">
                  {packages.map((pkg) => {
                    const isSelected = selectedPackage?.id === pkg.id;
                    const isExpanded = expandedPackageId === pkg.id;

                    return (
                      <div
                        key={pkg.id}
                        className={`bg-white rounded-2xl border-2 transition-all shadow-xs overflow-hidden ${
                          isSelected ? 'border-teal-600 shadow-teal-600/10' : 'border-slate-200'
                        }`}
                      >
                        {/* Package Header Row */}
                        <div
                          onClick={() => handlePackageSelect(pkg)}
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={pkg.image || 'https://images.unsplash.com/photo-1555244162-803834f70033?w=400'}
                              alt={pkg.name}
                              className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                            />
                            <div>
                              <h3 className="text-base font-bold text-slate-900">{pkg.name}</h3>
                              <div className="text-xs text-slate-500 font-medium mt-0.5">
                                Starts from <b className="text-teal-700 text-sm font-extrabold">৳{Number(pkg.starts_from_price).toLocaleString('bn-BD')}</b>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                isSelected ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <FiCheck className="text-xs" />}
                            </div>
                          </div>
                        </div>

                        {/* Tap to Schedule Accordion Header */}
                        <div
                          onClick={() => setExpandedPackageId(isExpanded ? null : pkg.id)}
                          className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between cursor-pointer text-xs font-semibold text-slate-600 hover:text-teal-600 transition"
                        >
                          <span className="flex items-center gap-2">
                            <FiCalendar className="text-teal-600" /> Tap to Schedule & Shift Options
                          </span>
                          {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                        </div>

                        {/* Expanded Options Cards (Image 2 Style) */}
                        {isExpanded && pkg.options && pkg.options.length > 0 && (
                          <div className="p-4 bg-slate-50/70 border-t border-slate-100">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-bold text-slate-900">{pkg.name}</h4>
                              <span className="text-xs text-slate-500">
                                ({pkg.options.length} Options available)
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {pkg.options.map((opt: any, optIdx: number) => {
                                const isOptionSelected =
                                  isSelected && selectedOption?.name === opt.name;

                                return (
                                  <div
                                    key={optIdx}
                                    onClick={() => {
                                      setSelectedPackage(pkg);
                                      setSelectedOption(opt);
                                    }}
                                    className={`bg-white rounded-xl p-3 border-2 transition cursor-pointer relative flex flex-col justify-between ${
                                      isOptionSelected
                                        ? 'border-pink-600 bg-pink-50/10 shadow-sm'
                                        : 'border-slate-200 hover:border-slate-300'
                                    }`}
                                  >
                                    <div className="relative h-28 w-full rounded-lg overflow-hidden bg-slate-100 mb-2">
                                      <img
                                        src={pkg.image || 'https://images.unsplash.com/photo-1555244162-803834f70033?w=400'}
                                        alt={opt.name}
                                        className="w-full h-full object-cover"
                                      />
                                      <div className="absolute bottom-2 right-2">
                                        <button
                                          type="button"
                                          className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm transition ${
                                            isOptionSelected ? 'bg-pink-700' : 'bg-pink-600 hover:bg-pink-700'
                                          }`}
                                        >
                                          {isOptionSelected ? 'Selected ✓' : 'Add'}
                                        </button>
                                      </div>
                                    </div>

                                    <div>
                                      <h5 className="text-xs font-bold text-slate-800">{opt.name}</h5>
                                      <div className="text-sm font-black text-teal-700 mt-1">
                                        ৳ {Number(opt.price).toLocaleString('bn-BD')} <span className="text-[10px] text-slate-400 font-normal">/ জন</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Assignment Mode: Sohojogi vs Choose Specific Staff */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  কর্মী নিয়োগ পদ্ধতি
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  সহযোগীর অভিজ্ঞ টিম পাঠানো হবে অথবা আপনি সরাসরি প্রোফাইল দেখে কর্মী নির্বাচন করতে পারেন:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div
                    onClick={() => {
                      setAssignmentMode('sohojogi_assigned');
                      setSelectedStaffId(null);
                    }}
                    className={`cursor-pointer rounded-xl p-4 border-2 transition ${
                      assignmentMode === 'sohojogi_assigned'
                        ? 'border-teal-600 bg-teal-50/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-teal-950">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          assignmentMode === 'sohojogi_assigned'
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {assignmentMode === 'sohojogi_assigned' && <FiCheck className="text-[10px]" />}
                      </div>
                      সহযোগীর পক্ষ থেকে পাঠানো হবে
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-6">
                      (আমরা ভেরিফাইড এবং প্রশিক্ষিত কর্মী টিম সঠিক সময়ে ভেন্যুতে নিশ্চিত করব)
                    </p>
                  </div>

                  <div
                    onClick={() => setAssignmentMode('direct')}
                    className={`cursor-pointer rounded-xl p-4 border-2 transition ${
                      assignmentMode === 'direct'
                        ? 'border-teal-600 bg-teal-50/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-teal-950">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          assignmentMode === 'direct'
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {assignmentMode === 'direct' && <FiCheck className="text-[10px]" />}
                      </div>
                      নির্দিষ্ট কর্মী নির্বাচন করুন
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-6">
                      (প্রোফাইল ও শিডিউল দেখে পছন্দের প্রধান কর্মীকে বেছে নিন)
                    </p>
                  </div>
                </div>

                {/* Direct Selection Grid */}
                {assignmentMode === 'direct' && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-800 mb-2">
                      উপলব্ধ কর্মী তালিকা (শিডিউল সক্রিয়):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto p-1">
                      {staffMembers.map((staff) => {
                        const isChosen = selectedStaffId === staff.id;
                        return (
                          <div
                            key={staff.id}
                            onClick={() => setSelectedStaffId(staff.id)}
                            className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center gap-3 ${
                              isChosen
                                ? 'border-teal-600 bg-teal-50/30'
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
                              <div className="text-[11px] text-teal-700 font-medium">
                                {staff.category === 'vip' ? 'ভিআইপি প্রটোকল' : 'ক্যাটারিং ও সার্ভিস'}
                              </div>
                              <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                                ★ {staff.rating} ({staff.experience})
                              </div>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isChosen ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300'
                              }`}
                            >
                              {isChosen && <FiCheck className="text-xs" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Sticky Booking Summary Form (5 cols) */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sticky top-6">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  বুকিং ক্যালকুলেটর ও অর্ডার
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  কর্মী সংখ্যা ও তারিখ দিয়ে তৎক্ষণাৎ হিসাব দেখুন ও কনফার্ম করুন।
                </p>

                {bookingSuccess ? (
                  <div className="p-5 rounded-2xl bg-teal-50 border border-teal-200 text-center text-teal-950">
                    <FiCheckCircle className="text-4xl text-teal-600 mx-auto mb-2" />
                    <h4 className="text-base font-bold">বুকিং নিশ্চিত হয়েছে!</h4>
                    <p className="text-xs text-teal-800 mt-1">{bookingSuccess.message}</p>
                    <div className="mt-3 py-2 px-3 bg-white rounded-xl border border-teal-200 text-xs font-mono font-bold text-teal-700">
                      বুকিং আইডি: {bookingSuccess.booking_id}
                    </div>
                    <button
                      onClick={() => setBookingSuccess(null)}
                      className="mt-4 px-5 py-2 rounded-xl bg-teal-700 text-white font-bold text-xs hover:bg-teal-800 transition"
                    >
                      আরেকটি বুকিং করুন
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-3">
                    {/* Selected Summary Card */}
                    <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 text-xs space-y-1">
                      <div className="text-slate-500 text-[11px]">নির্বাচিত প্যাকেজ ও অপশন:</div>
                      <div className="font-bold text-teal-950 text-sm">
                        {selectedPackage?.name}
                      </div>
                      <div className="font-semibold text-slate-700">
                        {selectedOption ? selectedOption.name : 'স্ট্যান্ডার্ড অপশন'}
                      </div>
                      <div className="text-teal-800 font-bold text-xs">
                        ৳ {unitPrice} / প্রতি কর্মী
                      </div>
                    </div>

                    {/* Staff Counter */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        প্রয়োজনীয় কর্মী সংখ্যা:
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setStaffCount((prev) => Math.max(1, prev - 1))}
                          className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm transition"
                        >
                          <FiMinus />
                        </button>
                        <div className="flex-1 text-center py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-base text-slate-900">
                          {staffCount} জন
                        </div>
                        <button
                          type="button"
                          onClick={() => setStaffCount((prev) => prev + 1)}
                          className="w-10 h-10 rounded-xl bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center font-bold text-sm transition"
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>

                    {/* Total Cost Display */}
                    <div className="p-3.5 rounded-xl bg-teal-700 text-white flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-teal-100">আনুমানিক মোট খরচ:</div>
                        <div className="text-xl font-black">৳ {totalCost.toLocaleString('bn-BD')}</div>
                      </div>
                      <span className="text-[11px] text-teal-100 px-2 py-1 rounded bg-teal-800/60 font-medium">
                        {staffCount} জন × ৳ {unitPrice}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ইভেন্টের তারিখ *</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ইভেন্টের ধরন</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500 bg-white"
                        >
                          <option value="wedding">বিয়ে / বৌভাত / মেজবান</option>
                          <option value="birthday">জন্মদিন / ফ্যামিলি পার্টি</option>
                          <option value="corporate">কর্পোরেট কনফারেন্স</option>
                          <option value="exhibition">মেলা ও প্রদর্শনী</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নাম *</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="নাম"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল নম্বর *</label>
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">ইভেন্ট ভেন্যু / এলাকা *</label>
                      <input
                        type="text"
                        required
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="যেমন: পুলিশ লাইন কমিউনিটি সেন্টার, রংপুর"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition disabled:opacity-50 mt-2"
                    >
                      {submitting ? 'বুকিং পাঠানো হচ্ছে...' : 'ইভেন্ট কর্মী বুক করুন'}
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
                          {staff.category === 'vip' ? 'ভিআইপি প্রটোকল' : 'ক্যাটারিং ও সার্ভিস'}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">{staff.name}</h3>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {staff.experience} • ★ {staff.rating} ({staff.reviews_count} কাজ)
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
                    <span className="text-xs text-emerald-700 font-bold">ভেরিফাইড কর্মী</span>
                    <button
                      onClick={() => {
                        setActiveTab('packages');
                        setAssignmentMode('direct');
                        setSelectedStaffId(staff.id);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs transition"
                    >
                      প্যাকেজ বুকিং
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
    <Suspense fallback={<div className="p-8 text-center text-slate-400">লোড হচ্ছে...</div>}>
      <EventBoyContent />
    </Suspense>
  );
}
