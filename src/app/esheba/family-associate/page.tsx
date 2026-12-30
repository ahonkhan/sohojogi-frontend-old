"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiUsers,
  FiSearch,
  FiPhone,
  FiMapPin,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiArrowLeft,
  FiUserCheck,
  FiStar,
} from 'react-icons/fi';

function FamilyAssociateContent() {
  const [associates, setAssociates] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedAssociate, setSelectedAssociate] = useState<any | null>(null);
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dutyType, setDutyType] = useState('full_time');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async (cat = selectedCategory, q = search) => {
    try {
      setLoading(true);
      const res = await eshebaApi.getFamilyAssociates({
        category: cat !== 'all' ? cat : undefined,
        search: q || undefined,
      });
      setAssociates(res.data || []);
      setCategories(res.categories || []);
    } catch (err) {
      console.error('Failed to load family associates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    loadData(catId, search);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData(selectedCategory, search);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await eshebaApi.requestFamilyAssociate({
        associate_id: selectedAssociate?.id,
        contact_name: contactName,
        phone,
        address,
        service_type: dutyType,
        notes,
      });
      setSuccessMsg(res.message || 'Request submitted successfully!');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Hero Header */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #0d9488 100%)' }}
      >
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> Back to Home
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Verified Family Associate & Home Help
          </div>
          <h1 className="text-2xl sm:text-4xl font-black mb-3 tracking-tight">
            Trusted Family Associates & Home Helpers
          </h1>
          <p className="text-xs sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
            NID & police-verified family associates for elderly companionship and care, cooking, housekeeping & childcare.
          </p>
        </div>
      </div>

      <div className="page-container pt-8 space-y-6">
        {/* Search Bar & Category Pills (Matching Reference) */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="relative z-10 p-4 sm:p-5 space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by associate name, job type or skill..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-tl !rounded-full !pl-11 !pr-4 !py-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#14532D] hover:bg-emerald-800 text-white rounded-full text-sm font-bold shadow-sm transition shrink-0"
              >
                <FiSearch className="w-4 h-4" />
                <span>Search</span>
              </button>
            </form>

            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((cat: any) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition border ${
                      active
                        ? 'bg-[#14532D] text-white border-[#14532D] shadow-sm'
                        : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <FiUsers className={`w-3.5 h-3.5 ${active ? 'text-emerald-200' : 'text-emerald-600'}`} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-[4px] w-full" style={{ background: 'linear-gradient(90deg, #10b981 0%, #14532D 50%, #34d399 100%)' }} />
        </div>

        {/* Associates Grid */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#14532D] border border-emerald-200">
                <FiUsers className="w-5 h-5" />
              </span>
              <span>
                Available <span className="text-[#14532D]">Associates ({associates.length})</span>
              </span>
            </h2>
            <a
              href="tel:09666767655"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#14532D] no-underline hover:bg-emerald-100 transition"
            >
              <FiPhone className="w-3.5 h-3.5 text-emerald-700" />
              <span>Emergency Hotline: 09666 76 76 55</span>
            </a>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border">
              Loading associates...
            </div>
          ) : associates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {associates.map((item: any) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden bg-white rounded-3xl border border-emerald-200/80 hover:border-emerald-500 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="relative z-10 p-5 pb-4">
                    {/* Top Row: Large Framed Avatar + Details */}
                    <div className="flex items-start gap-4">
                      <div className="relative shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-300 bg-emerald-50 shadow-sm"
                        />
                        <span className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#14532D] text-white border-2 border-white shadow-sm">
                          <FiCheckCircle className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg leading-snug truncate">
                            {item.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full shrink-0">
                            <FiStar className="text-amber-500 fill-amber-500 w-3.5 h-3.5" />
                            {item.rating}
                          </span>
                        </div>
                        <p className="text-sm text-[#14532D] font-bold mt-0.5">
                          {item.category_label}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                          <span className="inline-flex items-center gap-1">
                            <FiClock className="w-3.5 h-3.5 text-emerald-600" /> {item.experience}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span>Age: {item.age} yrs</span>
                        </div>

                        {/* Green Pill Skills */}
                        {item.skills && item.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {item.skills.map((sk: string, i: number) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] px-2.5 py-1 rounded-full font-semibold"
                              >
                                <FiCheckCircle className="w-3 h-3 text-[#14532D] shrink-0" />
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Verification & Location */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 text-[11.5px] text-slate-600">
                          <span className="inline-flex items-center gap-1 text-[#14532D] font-bold">
                            <FiShield className="w-3.5 h-3.5" /> NID Verified
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#14532D] font-bold">
                            <FiCheckCircle className="w-3.5 h-3.5" /> Police Checked
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <FiMapPin className="text-rose-500 w-3.5 h-3.5" /> {item.upazila}, {item.district}
                          </span>
                        </div>

                        {item.about && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-2 mb-0">
                            {item.about}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Salary & CTA Footer Strip with Wave */}
                  <div className="relative overflow-hidden border-t border-emerald-100 bg-gradient-to-r from-emerald-50 via-emerald-50/70 to-white px-5 py-3.5 flex items-center justify-between gap-3">
                    <svg
                      className="pointer-events-none absolute bottom-0 left-0 h-full w-full opacity-35"
                      viewBox="0 0 400 60"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d="M0 40C90 15 190 55 300 30C345 20 375 24 400 32V60H0V40Z" fill="#10b981" />
                    </svg>
                    <div className="relative z-10">
                      <span className="text-[10.5px] uppercase font-bold tracking-wider text-emerald-800/75 block">
                        Expected Salary:
                      </span>
                      <span className="text-base sm:text-lg font-black text-[#14532D]">
                        {item.salary_expectation}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAssociate(item);
                        setSuccessMsg('');
                      }}
                      className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 bg-[#14532D] hover:bg-emerald-800 text-white rounded-full text-xs sm:text-[13px] font-bold shadow-md transition active:scale-[0.98]"
                    >
                      <FiUserCheck className="w-4 h-4" />
                      <span>Hire / Send Request</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border p-10 text-center text-slate-500">
              No associates found. Try a different category or keyword.
            </div>
          )}
        </div>
      </div>

      {/* Booking / Request Modal */}
      {selectedAssociate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedAssociate(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4 pb-3 border-b">
              <img
                src={selectedAssociate.image}
                alt={selectedAssociate.name}
                className="w-12 h-12 rounded-xl object-cover border"
              />
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedAssociate.name}</h3>
                <p className="text-xs text-emerald-700 font-semibold">
                  {selectedAssociate.category_label}
                </p>
              </div>
            </div>

            {successMsg ? (
              <div className="text-center py-6">
                <FiCheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
                <h4 className="text-lg font-bold text-slate-900 mb-1">Request Received!</h4>
                <p className="text-xs text-slate-600 mb-4">{successMsg}</p>
                <button
                  onClick={() => setSelectedAssociate(null)}
                  className="bg-[#14532D] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-800 transition"
                >
                  OK
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                <h4 className="font-bold text-slate-900 text-sm">Associate Request Form</h4>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your full name..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Job Type / Shift *
                  </label>
                  <select
                    value={dutyType}
                    onChange={(e) => setDutyType(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="full_time">Full-Time (24/7 Live-in)</option>
                    <option value="day_shift">Day Shift (8:00 AM – 5:00 PM)</option>
                    <option value="part_time">Part-Time (Selected Hours)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Service Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House No, Road No, Area & District..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Special Requirements
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Family members, patient condition or special instructions..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#14532D] hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs sm:text-sm transition disabled:opacity-50 mt-2 shadow-sm"
                >
                  {submitting ? 'Sending...' : 'Submit Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FamilyAssociatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading...</div>}>
      <FamilyAssociateContent />
    </Suspense>
  );
}

