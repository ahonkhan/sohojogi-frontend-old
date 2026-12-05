"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiCamera,
  FiSearch,
  FiPhone,
  FiMapPin,
  FiStar,
  FiCheckCircle,
  FiCalendar,
  FiArrowLeft,
  FiAward,
  FiCheck,
  FiUserCheck,
  FiClock,
  FiX,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi';

function PhotographerContent() {
  const [activeTab, setActiveTab] = useState<'packages' | 'directory'>('packages');

  // Packages state (Caregiver-style)
  const [packages, setPackages] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<any>(null);
  const [expandedPackageId, setExpandedPackageId] = useState<number | null>(null);

  // Photographers Directory state
  const [photographers, setPhotographers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Assignment mode: sohojogi_assigned (default) or direct photographer choice
  const [assignmentMode, setAssignmentMode] = useState<'sohojogi_assigned' | 'direct'>('sohojogi_assigned');
  const [selectedPhotographerId, setSelectedPhotographerId] = useState<number | null>(null);

  // Booking Form State
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState('wedding');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [venue, setVenue] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const loadData = async (cat = selectedCategory, q = search) => {
    try {
      setLoading(true);
      const res = await eshebaApi.getPhotographers({
        category: cat !== 'all' ? cat : undefined,
        search: q || undefined,
      });

      const pkgs = res.packages || [];
      setPackages(pkgs);
      if (pkgs.length > 0) {
        setSelectedPackage(pkgs[0]);
        setExpandedPackageId(pkgs[0].id);
        if (pkgs[0].options && pkgs[0].options.length > 0) {
          setSelectedOption(pkgs[0].options[0]);
        }
      }

      setPhotographers(res.data || []);
      setCategories(res.categories || []);
    } catch (err) {
      console.error('Failed to load photographers data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
      const res = await eshebaApi.bookPhotographer({
        package_id: selectedPackage?.id,
        package_title: selectedPackage?.name,
        package_option_name: selectedOption?.name,
        package_price: selectedOption?.price || selectedPackage?.starts_from_price,
        assignment_mode: assignmentMode,
        photographer_id: assignmentMode === 'direct' ? selectedPhotographerId : null,
        contact_name: contactName,
        phone,
        event_date: eventDate,
        event_type: eventType,
        venue,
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
        style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-indigo-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20 mb-3 backdrop-blur-xs">
                <FiCamera className="text-amber-400" />
                <span>ই-সেবা ফটোগ্রাফি ও সিনেমাটোগ্রাফি প্যাকেজ</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                প্রফেশনাল ফটোগ্রাফি প্যাকেজ ও বুকিং
              </h1>
              <p className="mt-2 text-indigo-100 text-sm md:text-base max-w-2xl leading-relaxed">
                প্যাকেজ নির্বাচন করুন, নির্দিষ্ট ফটোগ্রাফার পছন্দ করুন অথবা সহযোগীর পক্ষ থেকে যাচাইকৃত অভিজ্ঞ ফটোগ্রাফার টিম বুক করুন।
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-300">১০০%</div>
                <div className="text-[11px] text-indigo-100">কোয়ালিটি গ্যারান্টি</div>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center px-2">
                <div className="text-2xl font-black text-emerald-400">4K HDR</div>
                <div className="text-[11px] text-indigo-100">ড্রোন ও সিনেমা</div>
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
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FiAward className="text-base" />
            <span>ফটোগ্রাফি প্যাকেজ ও বুকিং (Caregiver স্টাইল)</span>
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`flex-1 py-3 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
              activeTab === 'directory'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FiCamera className="text-base" />
            <span>সকল ফটোগ্রাফার ডিরেক্টরি ({photographers.length})</span>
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
                  আপনার অনুষ্ঠানের জন্য প্রযোজ্য প্যাকেজটি নির্বাচন করুন:
                </p>

                {/* Package Cards with Accordion (Image 1 Style) */}
                <div className="space-y-4">
                  {packages.map((pkg) => {
                    const isSelected = selectedPackage?.id === pkg.id;
                    const isExpanded = expandedPackageId === pkg.id;

                    return (
                      <div
                        key={pkg.id}
                        className={`bg-white rounded-2xl border-2 transition-all shadow-xs overflow-hidden ${
                          isSelected ? 'border-indigo-600 shadow-indigo-600/10' : 'border-slate-200'
                        }`}
                      >
                        {/* Package Header Row */}
                        <div
                          onClick={() => handlePackageSelect(pkg)}
                          className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={pkg.image || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400'}
                              alt={pkg.name}
                              className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                            />
                            <div>
                              <h3 className="text-base font-bold text-slate-900">{pkg.name}</h3>
                              <div className="text-xs text-slate-500 font-medium mt-0.5">
                                Starts from <b className="text-emerald-700 text-sm font-extrabold">৳{Number(pkg.starts_from_price).toLocaleString('bn-BD')}</b>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <FiCheck className="text-xs" />}
                            </div>
                          </div>
                        </div>

                        {/* Tap to Schedule Accordion Header */}
                        <div
                          onClick={() => setExpandedPackageId(isExpanded ? null : pkg.id)}
                          className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between cursor-pointer text-xs font-semibold text-slate-600 hover:text-indigo-600 transition"
                        >
                          <span className="flex items-center gap-2">
                            <FiCalendar className="text-indigo-600" /> Tap to Schedule & Options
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
                                        src={pkg.image || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400'}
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
                                      <div className="text-sm font-black text-emerald-700 mt-1">
                                        ৳ {Number(opt.price).toLocaleString('bn-BD')}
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

              {/* Assignment Mode: Sohojogi vs Choose Photographer */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  ফটোগ্রাফার নির্বাচন পদ্ধতি
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  আপনি চাইলে সহযোগীর পক্ষ থেকে অটোমেটিক দক্ষ টিম নিতে পারেন অথবা তালিকা থেকে পছন্দের ফটোগ্রাফার বেছে নিতে পারেন:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div
                    onClick={() => {
                      setAssignmentMode('sohojogi_assigned');
                      setSelectedPhotographerId(null);
                    }}
                    className={`cursor-pointer rounded-xl p-4 border-2 transition ${
                      assignmentMode === 'sohojogi_assigned'
                        ? 'border-indigo-600 bg-indigo-50/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-indigo-950">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          assignmentMode === 'sohojogi_assigned'
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {assignmentMode === 'sohojogi_assigned' && <FiCheck className="text-[10px]" />}
                      </div>
                      সহযোগীর পক্ষ থেকে পাঠানো হবে
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-6">
                      (আমরা ভেরিফাইড সেরা ফটোগ্রাফার শিডিউল অনুযায়ী আপনার ভেন্যুতে পাঠাবো)
                    </p>
                  </div>

                  <div
                    onClick={() => setAssignmentMode('direct')}
                    className={`cursor-pointer rounded-xl p-4 border-2 transition ${
                      assignmentMode === 'direct'
                        ? 'border-indigo-600 bg-indigo-50/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs text-indigo-950">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          assignmentMode === 'direct'
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {assignmentMode === 'direct' && <FiCheck className="text-[10px]" />}
                      </div>
                      নির্দিষ্ট ফটোগ্রাফার বেছে নিন
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-6">
                      (নিচের তালিকা থেকে আপনার পছন্দের ফটোগ্রাফার নির্বাচন করুন)
                    </p>
                  </div>
                </div>

                {/* Direct Selection Grid */}
                {assignmentMode === 'direct' && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-800 mb-2">
                      উপলব্ধ ফটোগ্রাফার তালিকা (শিডিউল ম্যাচিং):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto p-1">
                      {photographers.map((p) => {
                        const isChosen = selectedPhotographerId === p.id;
                        return (
                          <div
                            key={p.id}
                            onClick={() => setSelectedPhotographerId(p.id)}
                            className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-center gap-3 ${
                              isChosen
                                ? 'border-indigo-600 bg-indigo-50/30'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <img
                              src={p.avatar}
                              alt={p.name}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-bold text-slate-900 truncate">{p.name}</h5>
                              <div className="text-[11px] text-indigo-700 font-medium">
                                {p.category_label}
                              </div>
                              <div className="text-[10px] text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                                <FiStar className="fill-amber-500" /> {p.rating} ({p.experience})
                              </div>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isChosen ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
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
                  বুকিং বিবরণ ও সারসংক্ষেপ
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  তথ্য দিয়ে আপনার শিডিউল রিজার্ভ করুন।
                </p>

                {bookingSuccess ? (
                  <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 text-center text-indigo-950">
                    <FiCheckCircle className="text-4xl text-indigo-600 mx-auto mb-2" />
                    <h4 className="text-base font-bold">বুকিং নিশ্চিত হয়েছে!</h4>
                    <p className="text-xs text-indigo-800 mt-1">{bookingSuccess.message}</p>
                    <div className="mt-3 py-2 px-3 bg-white rounded-xl border border-indigo-200 text-xs font-mono font-bold text-indigo-700">
                      বুকিং আইডি: {bookingSuccess.booking_id}
                    </div>
                    <button
                      onClick={() => setBookingSuccess(null)}
                      className="mt-4 px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition"
                    >
                      আরেকটি বুকিং করুন
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-3">
                    {/* Selected Summary Card */}
                    <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs space-y-1">
                      <div className="text-slate-500 text-[11px]">নির্বাচিত প্যাকেজ ও অপশন:</div>
                      <div className="font-bold text-indigo-950 text-sm">
                        {selectedPackage?.name}
                      </div>
                      <div className="font-semibold text-slate-700">
                        {selectedOption ? selectedOption.name : 'স্ট্যান্ডার্ড অপশন'}
                      </div>
                      <div className="text-emerald-700 font-extrabold text-base pt-1">
                        ৳ {Number(selectedOption?.price || selectedPackage?.starts_from_price || 0).toLocaleString('bn-BD')}
                      </div>
                      <div className="text-[11px] text-slate-600 pt-1 border-t border-indigo-100">
                        <b>ফটোগ্রাফার:</b>{' '}
                        {assignmentMode === 'sohojogi_assigned'
                          ? 'সহযোগীর পক্ষ থেকে নির্ধারিত হবে'
                          : photographers.find((p) => p.id === selectedPhotographerId)?.name || 'নির্বাচন করুন'}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ইভেন্টের তারিখ *</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">ইভেন্টের ধরন</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500 bg-white"
                        >
                          <option value="wedding">বিয়ে / বৌভাত</option>
                          <option value="haldi">গায়ে হলুদ / মেহেন্দী</option>
                          <option value="birthday">জন্মদিন / বিবাহবার্ষিকী</option>
                          <option value="corporate">কর্পোরেট সেমিনার / সভা</option>
                          <option value="portrait">মডেলিং ও পোর্ট্রেট</option>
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
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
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
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">ভেন্যু / এলাকা *</label>
                      <input
                        type="text"
                        required
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="যেমন: পুলিশ লাইন কমিউনিটি সেন্টার, রংপুর"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">বিশেষ নির্দেশনা (ঐচ্ছিক)</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="ড্রোন শুট বা নির্দিষ্ট সময়ের নির্দেশিকা..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 mt-2"
                    >
                      {submitting ? 'বুকিং পাঠানো হচ্ছে...' : 'প্যাকেজ বুকিং নিশ্চিত করুন'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Photographers Directory */}
        {activeTab === 'directory' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {photographers.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {p.category_label}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1 truncate">{p.name}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                          <span className="flex items-center gap-1 text-amber-500 font-bold">
                            <FiStar className="fill-amber-500" /> {p.rating} ({p.reviews_count} রিভিউ)
                          </span>
                          <span>•</span>
                          <span>{p.experience}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 mt-3 line-clamp-2">{p.bio}</p>

                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 text-[11px] text-slate-600">
                      <b className="text-slate-800">গিয়ার:</b> {p.gears}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400">শুরু মাত্র</div>
                      <div className="text-base font-extrabold text-indigo-700">৳ {p.starting_price}</div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('packages');
                        setAssignmentMode('direct');
                        setSelectedPhotographerId(p.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                    >
                      প্যাকেজ বুক করুন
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

export default function PhotographerPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">লোড হচ্ছে...</div>}>
      <PhotographerContent />
    </Suspense>
  );
}
