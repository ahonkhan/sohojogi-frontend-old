"use client";

import React, { useEffect, useState } from 'react';
import SearchableSelect from '@/components/common/SearchableSelect';
import { locationApi } from '@/lib/api';

export default function OnushondhanPage() {
  const [submitted, setSubmitted] = useState(false);
  const [districts, setDistricts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    service_type: 'lost_found',
    name: '',
    phone: '',
    district: '',
    details: '',
  });

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(() => null);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.district) {
      alert('অনুগ্রহ করে আপনার জেলা নির্বাচন করুন।');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 py-4 md:py-6">
      <div className="page-container">
        {/* Banner */}
        <div
          className="relative mb-4 overflow-hidden rounded-2xl p-4 text-white shadow-sm md:p-6"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
          }}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:items-center">
            <div className="md:col-span-2">
              <span className="badge mb-3 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-900">
                🔍 সহযোগী অনুসন্ধান সার্ভিস (Onushondhan)
              </span>
              <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">জরুরি অনুসন্ধান ও তদন্ত সহায়তা</h1>
              <p className="mb-6 max-w-[640px] text-white/70">
                হারানো বিজ্ঞপ্তি, দলিল-সম্পত্তি সংক্রান্ত তথ্য যাচাই, ব্যাকগ্রাউন্ড ভেরিফিকেশন এবং আইনি ও পারিবারিক যেকোনো অনুসন্ধানে পেশাদার ও গোপনীয় সহায়তা সেবা।
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="tel:09666767655"
                  className="btn inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 font-bold text-slate-900 shadow-sm hover:bg-amber-500 w-full sm:w-auto"
                >
                  <span className="material-symbols-rounded text-[20px]">
                    call
                  </span>
                  হটলাইন: ০৯৬৬৬ ৭৬ ৭৬ ৫৫
                </a>
              </div>
            </div>
            <div className="hidden text-center md:block md:col-span-1">
              <span className="material-symbols-rounded text-[140px] text-white opacity-25">
                search_insights
              </span>
            </div>
          </div>
        </div>

        {/* 3 Main Pillars Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#FEF3C7', color: '#B45309' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                person_search
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">হারানো ব্যক্তি ও সম্পদ সন্ধান</h5>
            <p className="mb-0 text-sm text-slate-500">
              হারিয়ে যাওয়া ব্যক্তি, প্রয়োজনীয় নথিপত্র বা হারানো মালামাল দ্রুত পুনরুদ্ধারে ডিজিটাল প্রচার ও মাঠপর্যায়ের সমন্বিত নেটওয়ার্ক সহায়তা।
            </p>
          </div>

          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#E0F2FE', color: '#0369A1' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                verified_user
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">ব্যাকগ্রাউন্ড ভেরিফিকেশন</h5>
            <p className="mb-0 text-sm text-slate-500">
              বাসায় কর্মী নিয়োগ, কেয়ারগিভার বা ব্যবসায়িক পার্টনার নির্বাচনের পূর্বে পরিচয়পত্র, ঠিকানা ও অতীত ট্র্যাক রেকর্ড যাচাই-বাছাই সেবা।
            </p>
          </div>

          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                description
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">সম্পত্তি ও দলিল যাচাই</h5>
            <p className="mb-0 text-sm text-slate-500">
              জমি বা ফ্ল্যাট ক্রয়-বিক্রয়ের পূর্বে মালিকানা দলিল, খতিয়ান ও লিগ্যাল স্ট্যাটাস অভিজ্ঞ আইনজীবী ও মাঠপর্যায়ে পর্যবেক্ষণ।
            </p>
          </div>
        </div>

        {/* Request Case Submission Form */}
        <div className="mx-auto w-full lg:max-w-2/3">
          <div className="card-tl border-0 p-4 sm:p-6 md:p-12">
            <div className="mb-6 text-center">
              <h4 className="mb-1 text-xl font-bold text-slate-900">অনুসন্ধান রিকোয়েস্ট পাঠান</h4>
              <p className="mb-0 text-sm text-slate-500">আপনার পরিচয় ও কেস সংক্রান্ত সকল তথ্য সর্বোচ্চ গোপনীয়তার সাথে সংরক্ষণ করা হবে।</p>
            </div>

            {submitted ? (
              <div className="py-6 text-center">
                <span className="material-symbols-rounded mb-4 text-[56px] text-emerald-600">
                  check_circle
                </span>
                <h5 className="mb-1 text-lg font-bold text-slate-900">আপনার অনুসন্ধান আবেদন গৃহীত হয়েছে!</h5>
                <p className="mb-6 text-sm text-slate-500">
                  আমাদের স্পেশাল ইনভেস্টিগেশন টিম আপনার <strong>{formData.phone}</strong> নম্বরে শীঘ্রই যোগাযোগ করবে।
                </p>
                <button
                  type="button"
                  className="btn rounded-full bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 w-full sm:w-auto"
                  onClick={() => setSubmitted(false)}
                >
                  নতুন রিকোয়েস্ট পাঠান
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="label-tl text-xs">সেবার ধরন নির্বাচন করুন <span className="text-red-600">*</span></label>
                  <select
                    className="select-tl"
                    value={formData.service_type}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                    required
                  >
                    <option value="lost_found">হারানো ব্যক্তি বা বস্তু সংক্রান্ত অনুসন্ধান</option>
                    <option value="background_check">ব্যক্তিগত বা প্রাতিষ্ঠানিক ব্যাকগ্রাউন্ড ভেরিফিকেশন</option>
                    <option value="property_verification">জমি/সম্পত্তি দলিল ও লিগ্যাল স্ট্যাটাস যাচাই</option>
                    <option value="other_inquiry">অন্যান্য বিশেষ অনুসন্ধান সেবা</option>
                  </select>
                </div>

                <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-tl text-xs">আপনার নাম <span className="text-red-600">*</span></label>
                    <input
                      type="text"
                      className="input-tl"
                      placeholder="আপনার নাম"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-tl text-xs">মোবাইল নম্বর <span className="text-red-600">*</span></label>
                    <input
                      type="tel"
                      className="input-tl"
                      placeholder="017xxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="label-tl text-xs">এলাকা / জেলা <span className="text-red-600">*</span></label>
                  <SearchableSelect
                    options={districts.map((d: any) => ({
                      value: d.name,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    }))}
                    value={formData.district}
                    onChange={(val) => setFormData({ ...formData, district: val })}
                    placeholder="জেলা নির্বাচন করুন..."
                    searchPlaceholder="জেলা সার্চ করুন..."
                  />
                </div>

                <div className="mb-6">
                  <label className="label-tl text-xs">অনুসন্ধানের বিস্তারিত তথ্য <span className="text-red-600">*</span></label>
                  <textarea
                    className="input-tl"
                    rows={4}
                    placeholder="ঘটনার প্রেক্ষাপট, স্থান, তারিখ এবং আপনার প্রত্যাশিত সহায়তা সম্পর্কে লিখুন..."
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn w-full rounded-full bg-slate-900 py-2.5 font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  আবেদন সাবমিট করুন
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
