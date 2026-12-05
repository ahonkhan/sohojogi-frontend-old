"use client";

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiHome,
  FiSearch,
  FiPhone,
  FiMapPin,
  FiCheckCircle,
  FiCalendar,
  FiArrowLeft,
  FiPlusCircle,
  FiMaximize,
  FiLayers,
  FiX,
  FiHeart,
  FiFilter,
  FiArrowRight,
} from 'react-icons/fi';

const AMENITY_OPTIONS = [
  '২৪/৭ পানি',
  'গ্যাস লাইন',
  'লিফট সুবিধা',
  'গাড়ি পার্কিং',
  'সিসিটিভি নিরাপত্তা',
  'জেনারেটর / আইপিএস',
  'ওয়াইফাই',
  'নিরিবিলি পরিবেশ',
];

const SAVED_KEY = 'sohojogi_tolet_saved_v1';

function ToLetContent() {
  const [properties, setProperties] = useState<any[]>([]);
  const [selectedType, setSelectedType] = useState('all');
  const [search, setSearch] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [sortBy, setSortBy] = useState('newest');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Post Ad Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postType, setPostType] = useState('family');
  const [postRent, setPostRent] = useState('');
  const [postAdvance, setPostAdvance] = useState('');
  const [postBeds, setPostBeds] = useState('3');
  const [postBaths, setPostBaths] = useState('2');
  const [postBalconies, setPostBalconies] = useState('1');
  const [postFloor, setPostFloor] = useState('৩য় তলা');
  const [postSize, setPostSize] = useState('1100');
  const [postLocation, setPostLocation] = useState('');
  const [postContactName, setPostContactName] = useState('');
  const [postPhone, setPostPhone] = useState('');
  const [postAvailableFrom, setPostAvailableFrom] = useState('আগামী মাস থেকে');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postAmenities, setPostAmenities] = useState<string[]>(['২৪/৭ পানি', 'নিরিবিলি পরিবেশ']);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      if (Array.isArray(saved)) setSavedIds(saved);
    } catch {
      // ignore
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await eshebaApi.getToLetListings({});
      setProperties(res.data || []);
    } catch (err) {
      console.error('Failed to load to-let listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleAmenity = (item: string) => {
    setPostAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const filteredProperties = useMemo(() => {
    const list = properties.filter((p) => {
      if (showSavedOnly && !savedIds.includes(p.id)) return false;
      if (selectedType !== 'all' && p.type !== selectedType) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !String(p.title || '').toLowerCase().includes(q) &&
          !String(p.location || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      const rent = Number(p.rent) || 0;
      if (minRent && rent < Number(minRent)) return false;
      if (maxRent && rent > Number(maxRent)) return false;
      if (minBeds > 0 && (Number(p.bedrooms) || 0) < minBeds) return false;
      return true;
    });

    if (sortBy === 'rent_asc') return [...list].sort((a, b) => Number(a.rent) - Number(b.rent));
    if (sortBy === 'rent_desc') return [...list].sort((a, b) => Number(b.rent) - Number(a.rent));
    return list;
  }, [properties, showSavedOnly, savedIds, selectedType, search, minRent, maxRent, minBeds, sortBy]);

  const clearFilters = () => {
    setSelectedType('all');
    setSearch('');
    setMinRent('');
    setMaxRent('');
    setMinBeds(0);
    setShowSavedOnly(false);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setPostSubmitting(true);
      const res = await eshebaApi.postToLetAd({
        title: postTitle,
        type: postType,
        rent: postRent,
        advance: postAdvance,
        bedrooms: postBeds,
        bathrooms: postBaths,
        balconies: postBalconies,
        floor: postFloor,
        size_sqft: postSize,
        location: postLocation,
        contact_name: postContactName,
        phone: postPhone,
        available_from: postAvailableFrom,
        image_url: postImageUrl || undefined,
        features: postAmenities,
      });
      setPostSuccess(res.message || 'বিজ্ঞাপন সফলভাবে প্রকাশিত হয়েছে!');
      loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setPostSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Hero Header */}
      <div
        className="w-full text-white py-10 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-sky-200 hover:text-white mb-3 transition font-medium"
          >
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-2.5 backdrop-blur-xs">
                <FiHome className="text-amber-300" />
                <span>ই-সেবা টু-লেট ও প্রোপার্টি পোর্টাল</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1">
                বাসা ভাড়া, ফ্ল্যাট, সাবলেট ও মেস খুঁজুন
              </h1>
              <p className="text-xs sm:text-sm text-sky-100 max-w-2xl mb-0">
                দালাল বা মিডলম্যান ছাড়াই সরাসরি বাড়িওয়ালার সাথে যোগাযোগ করে পছন্দের বাসা বেছে নিন।
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPostSuccess('');
                setShowPostModal(true);
              }}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              <FiPlusCircle className="text-base" />
              <span>ফ্রি টু-লেট বিজ্ঞাপন দিন</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Portal */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        {/* Search & Sort Top Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs mb-6 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="এলাকা, রোড বা বাসার ধরন লিখে খুঁজুন (যেমন: মিরপুর, ধানমন্ডি, রংপুর সদর)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:border-sky-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                showSavedOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FiHeart className={showSavedOnly ? 'fill-rose-600 text-rose-600' : ''} />
              <span>সেভ করা ({savedIds.length})</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="newest">সর্বশেষ বিজ্ঞাপন</option>
              <option value="rent_asc">কম ভাড়া আগে</option>
              <option value="rent_desc">বেশি ভাড়া আগে</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT FILTER SIDEBAR */}
          <aside className="w-full lg:w-72 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 mb-0 flex items-center gap-1.5">
                <FiFilter className="text-sky-700" />
                <span>ফিল্টার সমূহ</span>
              </h3>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
              >
                রিসেট
              </button>
            </div>

            {/* Property Type */}
            <div>
              <h4 className="text-xs font-black text-slate-700 mb-2">প্রোপার্টির ধরন</h4>
              <div className="space-y-1.5 text-xs">
                {[
                  { id: 'all', label: 'সকল বাসা' },
                  { id: 'family', label: 'ফ্যামিলি ফ্ল্যাট' },
                  { id: 'bachelor', label: 'ব্যাচেলর মেস' },
                  { id: 'sublet', label: 'সাবলেট / রুম' },
                  { id: 'office', label: 'অফিস / কমার্শিয়াল' },
                ].map((t) => (
                  <label key={t.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="tolet_type"
                      checked={selectedType === t.id}
                      onChange={() => setSelectedType(t.id)}
                      className="accent-sky-700"
                    />
                    <span className={selectedType === t.id ? 'font-bold text-sky-800' : 'text-slate-600'}>
                      {t.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Rent Range */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-slate-700 mb-2">মাসিক ভাড়া (৳)</h4>
              <div className="grid grid-cols-2 gap-2 mb-2.5">
                <input
                  type="number"
                  placeholder="সর্বনিম্ন"
                  value={minRent}
                  onChange={(e) => setMinRent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500"
                />
                <input
                  type="number"
                  placeholder="সর্বোচ্চ"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-sky-500"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '৫ হাজারের নিচে', min: '', max: '5000' },
                  { label: '৫-১০ হাজার', min: '5000', max: '10000' },
                  { label: '১০-২০ হাজার', min: '10000', max: '20000' },
                  { label: '২০ হাজার+', min: '20000', max: '' },
                ].map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMinRent(preset.min);
                      setMaxRent(preset.max);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 hover:border-sky-400 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bedrooms */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-slate-700 mb-2">বেডরুম সংখ্যা</h4>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { val: 0, label: 'যেকোনো' },
                  { val: 1, label: '১+' },
                  { val: 2, label: '২+' },
                  { val: 3, label: '৩+' },
                  { val: 4, label: '৪+' },
                ].map((b) => (
                  <button
                    key={b.val}
                    type="button"
                    onClick={() => setMinBeds(b.val)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold border cursor-pointer transition ${
                      minBeds === b.val
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT LISTING GRID */}
          <div className="flex-1 w-full">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>
                মোট <strong className="text-slate-900">{filteredProperties.length}</strong> টি টু-লেট বিজ্ঞাপন পাওয়া গেছে
              </span>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
                বাসার তালিকা লোড হচ্ছে...
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <FiHome className="mx-auto text-4xl text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700 mb-1">কোনো বাসা পাওয়া যায়নি</p>
                <p className="text-xs text-slate-400 mb-4">ফিল্টার পরিবর্তন করুন অথবা নতুন টু-লেট বিজ্ঞাপন দিন।</p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-sky-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  সব ফিল্টার রিসেট করুন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProperties.map((prop) => {
                  const isSaved = savedIds.includes(prop.id);
                  const coverImg =
                    prop.images?.[0] ||
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80';
                  return (
                    <div
                      key={prop.id}
                      className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-sky-300 transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 bg-slate-100 overflow-hidden">
                          <Link href={`/esheba/to-let/${prop.id}`}>
                            <img
                              src={coverImg}
                              alt={prop.title}
                              className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                            />
                          </Link>
                          <span className="absolute top-3 left-3 rounded-full bg-sky-700/90 text-white px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs">
                            {prop.type_label || 'ফ্ল্যাট'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSave(prop.id)}
                            className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition"
                            title="সেভ করুন"
                          >
                            <FiHeart className={isSaved ? 'fill-rose-600 text-rose-600' : 'text-slate-600'} />
                          </button>
                          <div className="absolute bottom-2.5 left-3 rounded-lg bg-slate-900/80 text-white px-2.5 py-1 text-xs font-black backdrop-blur-xs">
                            ৳{Number(prop.rent).toLocaleString()} / মাস
                          </div>
                        </div>

                        <div className="p-4">
                          <Link
                            href={`/esheba/to-let/${prop.id}`}
                            className="text-sm font-extrabold text-slate-900 hover:text-sky-700 line-clamp-1 mb-1 block"
                          >
                            {prop.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mb-3">
                            <FiMapPin className="text-rose-500 shrink-0" />
                            <span className="truncate">{prop.location}</span>
                          </p>

                          <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2 text-[11px] text-slate-700 text-center font-semibold">
                            <div>{prop.bedrooms || 2} বেড</div>
                            <div>{prop.bathrooms || 2} বাথ</div>
                            <div>{prop.size_sqft || 900} sqft</div>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                          <FiCalendar className="w-3 h-3" /> {prop.available_from || 'চলতি মাস'}
                        </span>
                        <Link
                          href={`/esheba/to-let/${prop.id}`}
                          className="rounded-xl bg-sky-700 hover:bg-sky-800 text-white px-3.5 py-1.5 text-xs font-bold flex items-center gap-1 transition"
                        >
                          <span>বিস্তারিত</span>
                          <FiArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Post To-Let Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
              <h3 className="text-base font-black text-slate-900 mb-0">ফ্রি টু-লেট বিজ্ঞাপন পোস্ট করুন</h3>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="h-8 w-8 rounded-full bg-slate-200/70 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <FiX />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {postSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                  <h4 className="text-lg font-extrabold text-slate-900">{postSuccess}</h4>
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="rounded-xl bg-sky-700 text-white px-6 py-2 text-xs font-bold cursor-pointer"
                  >
                    বন্ধ করুন
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePostSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">বিজ্ঞাপনের শিরোনাম *</label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: মিরপুর-১০ এ ৩ বেডের সুন্দর ফ্যামিলি ফ্ল্যাট ভাড়া হবে"
                        value={postTitle}
                        onChange={(e) => setPostTitle(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">বাসার ধরন</label>
                      <select
                        value={postType}
                        onChange={(e) => setPostType(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      >
                        <option value="family">ফ্যামিলি ফ্ল্যাট</option>
                        <option value="bachelor">ব্যাচেলর মেস</option>
                        <option value="sublet">সাবলেট / রুম</option>
                        <option value="office">অফিস / কমার্শিয়াল</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">মাসিক ভাড়া (৳) *</label>
                      <input
                        type="number"
                        required
                        placeholder="15000"
                        value={postRent}
                        onChange={(e) => setPostRent(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">বেডরুম</label>
                      <input type="number" value={postBeds} onChange={(e) => setPostBeds(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">বাথরুম</label>
                      <input type="number" value={postBaths} onChange={(e) => setPostBaths(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">ফ্লোর (তলা)</label>
                      <input type="text" value={postFloor} onChange={(e) => setPostFloor(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">সাইজ (sq.ft)</label>
                      <input type="number" value={postSize} onChange={(e) => setPostSize(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">লোকেশন / ঠিকানা *</label>
                      <input
                        type="text"
                        required
                        placeholder="এলাকা, রোড নং, জেলা"
                        value={postLocation}
                        onChange={(e) => setPostLocation(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">যোগাযোগকারীর নাম</label>
                      <input type="text" value={postContactName} onChange={(e) => setPostContactName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                      <input type="tel" required placeholder="017XXXXXXXX" value={postPhone} onChange={(e) => setPostPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">সুবিধাসমূহ (Amenities)</label>
                    <div className="flex flex-wrap gap-2">
                      {AMENITY_OPTIONS.map((am) => {
                        const checked = postAmenities.includes(am);
                        return (
                          <button
                            key={am}
                            type="button"
                            onClick={() => toggleAmenity(am)}
                            className={`rounded-lg px-3 py-1.5 text-[11px] font-bold border cursor-pointer ${
                              checked
                                ? 'bg-sky-50 border-sky-500 text-sky-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {checked ? '✓ ' : '+ '}{am}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowPostModal(false)}
                      className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 cursor-pointer"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      disabled={postSubmitting}
                      className="rounded-xl bg-sky-700 hover:bg-sky-800 text-white px-6 py-2 font-bold cursor-pointer disabled:opacity-50"
                    >
                      {postSubmitting ? 'পাবলিশ হচ্ছে...' : 'বিজ্ঞাপন পাবলিশ করুন'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ToLetPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-sky-700 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <ToLetContent />
    </Suspense>
  );
}
