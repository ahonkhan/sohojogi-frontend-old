'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { biyeshadiApi } from '@/lib/api';
import { BD_DISTRICTS, toBnNum } from '@/lib/biyeshadiData';

const STEPS = [
  { id: 1, title: 'প্রাথমিক তথ্য', icon: 'bi-person-vcard' },
  { id: 2, title: 'ঠিকানা', icon: 'bi-geo-alt' },
  { id: 3, title: 'শিক্ষাগত যোগ্যতা', icon: 'bi-mortarboard' },
  { id: 4, title: 'পারিবারিক তথ্য', icon: 'bi-people' },
  { id: 5, title: 'প্রত্যাশিত জীবনসঙ্গী', icon: 'bi-heart' },
  { id: 6, title: 'যোগাযোগ ও সাবমিট', icon: 'bi-telephone-check' },
];

export default function CreateBiodataMultiStepPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const [form, setForm] = useState({
    gender: 'groom',
    marital_status: 'অবিবাহিত',
    birth_year: '1997',
    birth_month: 'জানুয়ারি',
    height: '৫ ফুট ৬ ইঞ্চি',
    weight: '৬৫ কেজি',
    complexion: 'উজ্জ্বল শ্যামলা',
    blood_group: 'O+',
    profession: '',
    monthly_income: '',

    permanent_district: 'ঢাকা',
    permanent_upazila: '',
    permanent_area: '',
    present_district: 'ঢাকা',
    present_upazila: '',
    present_area: '',
    grew_up_in: '',

    education_medium: 'জেনারেল',
    ssc_year: '',
    ssc_group: 'বিজ্ঞান',
    ssc_result: '',
    hsc_year: '',
    hsc_group: 'বিজ্ঞান',
    hsc_result: '',
    graduation_subject: '',
    graduation_institution: '',
    graduation_year: '',

    father_name: '',
    father_profession: '',
    mother_name: '',
    mother_profession: 'গৃহিণী',
    brothers_count: '',
    sisters_count: '',
    family_financial_status: 'মধ্যবিত্ত',
    family_religious_environment: '',

    prayer_habit: 'নিয়মিত পাঁচ ওয়াক্ত নামাজ আদায় করি',
    veil_or_beard: '',
    about_me: '',
    partner_age_range: '২০ - ২৭ বছর',
    partner_height_range: '৫\' ১" - ৫\' ৬"',
    partner_complexion: 'যে কোনো',
    partner_education: '',
    partner_district: 'যেকোনো জেলা',
    partner_marital_status: 'অবিবাহিত',
    partner_profession: '',
    partner_qualities: '',

    guardian_phone: '',
    email: '',
    guardian_relationship: 'পিতা',
    agreed: true,
  });

  const updateField = (key: string, val: any) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 1 && !form.profession.trim()) {
      setError('অনুগ্রহ করে আপনার পেশা লিখুন।');
      return false;
    }
    if (step === 2 && !form.permanent_district) {
      setError('অনুগ্রহ করে স্থায়ী জেলা নির্বাচন করুন।');
      return false;
    }
    if (step === 6) {
      if (!form.guardian_phone.trim()) {
        setError('অভিভাবকের মোবাইল নম্বর প্রদান করুন।');
        return false;
      }
      if (!form.agreed) {
        setError('শর্তাবলীতে সম্মতি প্রদান করুন।');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep((s) => Math.min(6, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    try {
      setSubmitting(true);
      setError(null);
      const res = await biyeshadiApi.createBiodata({
        ...form,
        birth_year: Number(form.birth_year),
      });

      const newCode = res?.data?.biodata_code;
      if (newCode) {
        setCreatedCode(newCode);
      } else {
        throw new Error(res?.message || 'বায়োডাটা সংরক্ষণ করা যায়নি।');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'সাবমিট করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-slate-800 font-sans pb-16">
      {/* Sub-header */}
      <div className="border-b border-purple-100 bg-white sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600">
          <div className="flex items-center gap-6">
            <Link href="/biyeshadi" className="hover:text-[#5b2166] flex items-center gap-1.5">
              <i className="bi bi-heart-fill text-[#a21caf]" />
              <span>বিয়েশাদী হোম</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166]">
              সকল বায়োডাটা
            </Link>
          </div>
          <span className="text-xs font-extrabold text-[#5b2166]">
            ধাপ {toBnNum(step)} / {toBnNum(6)}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4c1d57] mb-1">
            নতুন বায়োডাটা তৈরি করুন
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mb-0">
            ধাপে ধাপে সঠিক তথ্য প্রদান করে সম্পূর্ণ বিনামূল্যে আপনার বায়োডাটা আপলোড করুন
          </p>
        </div>

        {/* Stepper Header */}
        <div className="mb-6 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STEPS.map((s) => {
            const isActive = step === s.id;
            const isDone = step > s.id || !!createdCode;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => !createdCode && s.id < step && setStep(s.id)}
                className={`rounded-xl p-2.5 text-center border transition ${
                  isActive
                    ? 'border-[#5b2166] bg-[#5b2166] text-white shadow-sm'
                    : isDone
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 cursor-pointer'
                      : 'border-slate-200 bg-white text-slate-400'
                }`}
              >
                <i className={`bi ${isDone && !isActive ? 'bi-check-circle-fill' : s.icon} block text-base mb-1`} />
                <span className="block text-[10px] sm:text-[11px] font-bold leading-tight">{s.title}</span>
              </button>
            );
          })}
        </div>

        {createdCode ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-3xl">
              <i className="bi bi-check-circle-fill" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2">
              আলহামদুলিল্লাহ! আপনার বায়োডাটা সফলভাবে তৈরি হয়েছে
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-5">
              আপনার বায়োডাটা নম্বর: <strong className="text-[#5b2166] text-base">{createdCode}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push(`/biyeshadi/biodatas/${encodeURIComponent(createdCode)}`)}
                className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] text-white px-6 py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                আপনার বায়োডাটা দেখুন →
              </button>
              <Link
                href="/biyeshadi/biodatas"
                className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-xs sm:text-sm font-bold text-slate-700"
              >
                সকল বায়োডাটা দেখুন
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-purple-100 bg-white p-6 sm:p-8 shadow-sm space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
                <i className="bi bi-exclamation-circle-fill" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1: প্রাথমিক তথ্য */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ১. প্রাথমিক তথ্য
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বায়োডাটার ধরন *</label>
                    <select
                      value={form.gender}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="groom">পাত্রের বায়োডাটা</option>
                      <option value="bride">পাত্রীর বায়োডাটা</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বৈবাহিক অবস্থা *</label>
                    <select
                      value={form.marital_status}
                      onChange={(e) => updateField('marital_status', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="অবিবাহিত">অবিবাহিত</option>
                      <option value="বিবাহিত">বিবাহিত</option>
                      <option value="ডিভোর্সড">ডিভোর্সড</option>
                      <option value="বিধবা">বিধবা</option>
                      <option value="বিপত্নীক">বিপত্নীক</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">জন্মসন *</label>
                    <input
                      type="number"
                      min={1960}
                      max={2008}
                      value={form.birth_year}
                      onChange={(e) => updateField('birth_year', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">জন্ম মাস</label>
                    <input
                      type="text"
                      value={form.birth_month}
                      onChange={(e) => updateField('birth_month', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">উচ্চতা *</label>
                    <input
                      type="text"
                      placeholder="যেমন: ৫ ফুট ৬ ইঞ্চি"
                      value={form.height}
                      onChange={(e) => updateField('height', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ওজন</label>
                    <input
                      type="text"
                      placeholder="যেমন: ৬৫ কেজি"
                      value={form.weight}
                      onChange={(e) => updateField('weight', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">গাত্রবর্ণ</label>
                    <select
                      value={form.complexion}
                      onChange={(e) => updateField('complexion', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="ফর্সা">ফর্সা</option>
                      <option value="উজ্জ্বল শ্যামলা">উজ্জ্বল শ্যামলা</option>
                      <option value="শ্যামলা">শ্যামলা</option>
                      <option value="কালো">কালো</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">রক্তের গ্রুপ</label>
                    <select
                      value={form.blood_group}
                      onChange={(e) => updateField('blood_group', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">পেশা *</label>
                    <input
                      type="text"
                      placeholder="যেমন: সফটওয়্যার ইঞ্জিনিয়ার / সরকারি চাকুরী / শিক্ষিকা"
                      value={form.profession}
                      onChange={(e) => updateField('profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">মাসিক আয় (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      placeholder="যেমন: ৫০,০০০ টাকা"
                      value={form.monthly_income}
                      onChange={(e) => updateField('monthly_income', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: ঠিকানা */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ২. ঠিকানা
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">স্থায়ী জেলা *</label>
                    <select
                      value={form.permanent_district}
                      onChange={(e) => updateField('permanent_district', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      {BD_DISTRICTS.filter((d) => d !== 'সকল জেলা').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">স্থায়ী উপজেলা / থানা</label>
                    <input
                      type="text"
                      placeholder="যেমন: পীরগঞ্জ / মিরপুর"
                      value={form.permanent_upazila}
                      onChange={(e) => updateField('permanent_upazila', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">এলাকা / গ্রামের নাম (স্থায়ী)</label>
                    <input
                      type="text"
                      placeholder="গ্রাম বা এলাকার নাম লিখুন"
                      value={form.permanent_area}
                      onChange={(e) => updateField('permanent_area', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বর্তমান জেলা</label>
                    <select
                      value={form.present_district}
                      onChange={(e) => updateField('present_district', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      {BD_DISTRICTS.filter((d) => d !== 'সকল জেলা').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বর্তমান এলাকা</label>
                    <input
                      type="text"
                      placeholder="বর্তমান বসবাসের এলাকা"
                      value={form.present_area}
                      onChange={(e) => updateField('present_area', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">কোথায় বড় হয়েছেন?</label>
                    <input
                      type="text"
                      placeholder="যেমন: রংপুর / ঢাকা"
                      value={form.grew_up_in}
                      onChange={(e) => updateField('grew_up_in', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: শিক্ষাগত যোগ্যতা */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ৩. শিক্ষাগত যোগ্যতা
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="sm:col-span-3">
                    <label className="block font-bold text-slate-700 mb-1">শিক্ষার মাধ্যম *</label>
                    <select
                      value={form.education_medium}
                      onChange={(e) => updateField('education_medium', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="জেনারেল">জেনারেল</option>
                      <option value="কওমি">কওমি</option>
                      <option value="আলিয়া">আলিয়া</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">এস.এস.সি / দাখিল সন</label>
                    <input
                      type="text"
                      placeholder="যেমন: ২০১৪"
                      value={form.ssc_year}
                      onChange={(e) => updateField('ssc_year', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বিভাগ</label>
                    <input
                      type="text"
                      value={form.ssc_group}
                      onChange={(e) => updateField('ssc_group', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ফলাফল (GPA)</label>
                    <input
                      type="text"
                      placeholder="যেমন: GPA 5.00"
                      value={form.ssc_result}
                      onChange={(e) => updateField('ssc_result', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">এইচ.এস.সি / আলিম সন</label>
                    <input
                      type="text"
                      placeholder="যেমন: ২০১৬"
                      value={form.hsc_year}
                      onChange={(e) => updateField('hsc_year', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বিভাগ</label>
                    <input
                      type="text"
                      value={form.hsc_group}
                      onChange={(e) => updateField('hsc_group', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ফলাফল</label>
                    <input
                      type="text"
                      placeholder="যেমন: GPA 5.00"
                      value={form.hsc_result}
                      onChange={(e) => updateField('hsc_result', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">স্নাতক / স্নাতকোত্তর বিষয়</label>
                    <input
                      type="text"
                      placeholder="যেমন: বিএসসি ইন সিএসই / কামিল"
                      value={form.graduation_subject}
                      onChange={(e) => updateField('graduation_subject', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">শিক্ষাপ্রতিষ্ঠান</label>
                    <input
                      type="text"
                      placeholder="বিশ্ববিদ্যালয় / মাদ্রাসার নাম"
                      value={form.graduation_institution}
                      onChange={(e) => updateField('graduation_institution', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: পারিবারিক তথ্য */}
            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ৪. পারিবারিক তথ্য
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">পিতার পেশা</label>
                    <input
                      type="text"
                      placeholder="যেমন: ব্যবসায়ী / সরকারি চাকুরীজীবী"
                      value={form.father_profession}
                      onChange={(e) => updateField('father_profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">মাতার পেশা</label>
                    <input
                      type="text"
                      value={form.mother_profession}
                      onChange={(e) => updateField('mother_profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ভাই কয়জন?</label>
                    <input
                      type="text"
                      placeholder="যেমন: ১ ভাই (বিবাহিত)"
                      value={form.brothers_count}
                      onChange={(e) => updateField('brothers_count', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">বোন কয়জন?</label>
                    <input
                      type="text"
                      placeholder="যেমন: ২ বোন (১ জন বিবাহিতা)"
                      value={form.sisters_count}
                      onChange={(e) => updateField('sisters_count', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">পারিবারিক অর্থনৈতিক অবস্থা</label>
                    <select
                      value={form.family_financial_status}
                      onChange={(e) => updateField('family_financial_status', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="উচ্চবিত্ত">উচ্চবিত্ত</option>
                      <option value="উচ্চ মধ্যবিত্ত">উচ্চ মধ্যবিত্ত</option>
                      <option value="মধ্যবিত্ত">মধ্যবিত্ত</option>
                      <option value="নিম্ন মধ্যবিত্ত">নিম্ন মধ্যবিত্ত</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">পারিবারিক দ্বীনি পরিবেশ</label>
                    <textarea
                      rows={3}
                      placeholder="আপনার পরিবারের দ্বীনি ও সামাজিক পরিবেশ সম্পর্কে সংক্ষেপে লিখুন..."
                      value={form.family_religious_environment}
                      onChange={(e) => updateField('family_religious_environment', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: ব্যক্তিগত ও প্রত্যাশিত জীবনসঙ্গী */}
            {step === 5 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ৫. ব্যক্তিগত ও প্রত্যাশিত জীবনসঙ্গী
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">নামাজ ও ইবাদত</label>
                    <input
                      type="text"
                      value={form.prayer_habit}
                      onChange={(e) => updateField('prayer_habit', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">পর্দা / সুন্নতি দাড়ি</label>
                    <input
                      type="text"
                      placeholder="যেমন: সুন্নতি দাড়ি আছে / নিকাবসহ পর্দা করি"
                      value={form.veil_or_beard}
                      onChange={(e) => updateField('veil_or_beard', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">প্রত্যাশিত বয়স</label>
                    <input
                      type="text"
                      value={form.partner_age_range}
                      onChange={(e) => updateField('partner_age_range', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">প্রত্যাশিত উচ্চতা</label>
                    <input
                      type="text"
                      value={form.partner_height_range}
                      onChange={(e) => updateField('partner_height_range', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">জীবনসঙ্গীর যেসব গুণাবলি প্রত্যাশা করেন</label>
                    <textarea
                      rows={3}
                      placeholder="যেমন: দ্বীনদার, পর্দাশীল, বিনয়ী ও পরিবারের প্রতি যত্নশীল..."
                      value={form.partner_qualities}
                      onChange={(e) => updateField('partner_qualities', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: যোগাযোগ ও সাবমিট */}
            {step === 6 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  ৬. অভিভাবকের যোগাযোগ তথ্য ও সাবমিট
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">অভিভাবকের মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      placeholder="017XXXXXXXX"
                      value={form.guardian_phone}
                      onChange={(e) => updateField('guardian_phone', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">অভিভাবকের সাথে সম্পর্ক</label>
                    <input
                      type="text"
                      placeholder="যেমন: পিতা / মাতা / বড় ভাই"
                      value={form.guardian_relationship}
                      onChange={(e) => updateField('guardian_relationship', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">ইমেইল (ঐচ্ছিক)</label>
                    <input
                      type="email"
                      placeholder="example@email.com"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={form.agreed}
                        onChange={(e) => updateField('agreed', e.target.checked)}
                        className="mt-0.5 accent-[#5b2166]"
                      />
                      <span>
                        আমি আল্লাহর নামে শপথ করে বলছি যে, বায়োডাটায় প্রদত্ত সকল তথ্য সত্য এবং অভিভাবকের পূর্ণ সম্মতিতে প্রকাশ করা হচ্ছে।
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  ← পূর্ববর্তী ধাপ
                </button>
              ) : (
                <Link href="/biyeshadi" className="text-xs font-bold text-slate-500 hover:text-slate-800">
                  বাতিল করুন
                </Link>
              )}

              {step < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-6 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
                >
                  পরবর্তী ধাপ →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-7 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'সাবমিট হচ্ছে...' : 'বায়োডাটা পাবলিশ করুন ✓'}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
