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
      setSuccessMsg(res.message || 'রিকোয়েস্ট সফলভাবে জমা হয়েছে!');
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
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #0d9488 100%)' }}
      >
        <div className="max-w-5xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            ভেরিফাইড ফ্যামিলি অ্যাসোসিয়েট ও হোম হেল্প
          </div>
          <h1 className="text-2xl sm:text-4xl font-black mb-3 tracking-tight">
            বিশ্বস্ত ফ্যামিলি অ্যাসোসিয়েট ও হোম হেল্পার
          </h1>
          <p className="text-xs sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
            বয়স্কদের সার্বক্ষণিক সঙ্গ ও সেবা, রান্নাবান্না, হাউসকিপিং ও শিশুর যত্নে এনআইডি ও পুলিশ ভেরিফাইড পারিবারিক সহকারীদের তালিকা।
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Search Bar & Category Pills */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-grow">
              <FiSearch className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="সহকারীর নাম, কাজের ধরণ বা দক্ষতা দিয়ে খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#14532D] hover:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition"
            >
              অনুসন্ধান
            </button>
          </form>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat: any) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Associates Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              উপলব্ধ সহকারী তালিকা ({associates.length})
            </h2>
            <div className="text-xs text-slate-500">
              জরুরী হটলাইন: <strong className="text-emerald-700">09666 76 76 55</strong>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border">
              সহকারীদের তথ্য লোড হচ্ছে...
            </div>
          ) : associates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {associates.map((item: any) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-400 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Avatar & Name */}
                    <div className="flex items-start gap-3.5 pb-3 border-b border-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-xs shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                            {item.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                            <FiStar className="text-amber-500 fill-amber-500 w-3 h-3" />
                            {item.rating}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-700 font-bold mt-0.5">
                          {item.category_label}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                          <span className="flex items-center gap-1">
                            <FiClock className="w-3 h-3 text-slate-400" /> {item.experience}
                          </span>
                          <span>•</span>
                          <span>বয়স: {item.age} বছর</span>
                        </div>
                      </div>
                    </div>

                    {/* Skills & Badges */}
                    <div className="py-3 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {item.skills?.map((sk: string, i: number) => (
                          <span
                            key={i}
                            className="bg-slate-100 text-slate-700 text-[11px] px-2.5 py-1 rounded-lg font-medium"
                          >
                            ✓ {sk}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <FiShield className="w-3 h-3" /> NID Verified
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <FiCheckCircle className="w-3 h-3" /> Police Checked
                        </span>
                        <span className="text-slate-400">|</span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <FiMapPin className="text-rose-500 w-3 h-3" /> {item.upazila}, {item.district}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed pt-1">
                        {item.about}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action & Salary */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        বেতন প্রত্যাশা:
                      </span>
                      <span className="text-sm font-black text-emerald-700">
                        {item.salary_expectation}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAssociate(item);
                        setSuccessMsg('');
                      }}
                      className="px-4 py-2 bg-[#14532D] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs transition"
                    >
                      হায়ার করুন / রিকোয়েস্ট পাঠান
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border p-10 text-center text-slate-500">
              কোনো সহকারী পাওয়া যায়নি। অন্য ক্যাটাগরি বা কিওয়ার্ড দিয়ে চেষ্টা করুন।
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
                <h4 className="text-lg font-bold text-slate-900 mb-1">রিকোয়েস্ট গৃহীত হয়েছে!</h4>
                <p className="text-xs text-slate-600 mb-4">{successMsg}</p>
                <button
                  onClick={() => setSelectedAssociate(null)}
                  className="bg-[#14532D] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-800 transition"
                >
                  ঠিক আছে
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                <h4 className="font-bold text-slate-900 text-sm">সহকারী রিকোয়েস্ট ফর্ম</h4>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    আপনার নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    মোবাইল নাম্বার *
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
                    কাজের ধরণ / শিফট *
                  </label>
                  <select
                    value={dutyType}
                    onChange={(e) => setDutyType(e.target.value)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="full_time">ফুল-টাইম (২৪ ঘণ্টা থাকা-খাওয়া)</option>
                    <option value="day_shift">ডে-শিফট (সকাল ৮টা - বিকাল ৫টা)</option>
                    <option value="part_time">পার্ট-টাইম (নির্দিষ্ট কয়েক ঘণ্টা)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    সার্ভিস প্রদানের ঠিকানা *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বাড়ি নং, রোড নং, এলাকা ও জেলা..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    বিশেষ কোনো রিকোয়ারমেন্ট
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="পরিবারের সদস্য সংখ্যা, রোগীর অবস্থা বা বিশেষ নির্দেশনা..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#14532D] hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs sm:text-sm transition disabled:opacity-50 mt-2 shadow-sm"
                >
                  {submitting ? 'পাঠানো হচ্ছে...' : 'রিকোয়েস্ট সাবমিট করুন'}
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

