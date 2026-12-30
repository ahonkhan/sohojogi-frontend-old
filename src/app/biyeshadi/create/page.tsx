'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { biyeshadiApi } from '@/lib/api';
import { BD_DISTRICTS, toBnNum } from '@/lib/biyeshadiData';

const STEPS = [
  { id: 1, title: 'Basic Info', icon: 'bi-person-vcard' },
  { id: 2, title: 'Address', icon: 'bi-geo-alt' },
  { id: 3, title: 'Education', icon: 'bi-mortarboard' },
  { id: 4, title: 'Family Info', icon: 'bi-people' },
  { id: 5, title: 'Expected Partner', icon: 'bi-heart' },
  { id: 6, title: 'Contact & Submit', icon: 'bi-telephone-check' },
];

export default function CreateBiodataMultiStepPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const [form, setForm] = useState({
    gender: 'groom',
    marital_status: 'Unmarried',
    birth_year: '1997',
    birth_month: 'January',
    height: '5 ft 6 in',
    weight: '65 kg',
    complexion: 'Light Wheatish',
    blood_group: 'O+',
    profession: '',
    monthly_income: '',

    permanent_district: 'Dhaka',
    permanent_upazila: '',
    permanent_area: '',
    present_district: 'Dhaka',
    present_upazila: '',
    present_area: '',
    grew_up_in: '',

    education_medium: 'General',
    ssc_year: '',
    ssc_group: 'Science',
    ssc_result: '',
    hsc_year: '',
    hsc_group: 'Science',
    hsc_result: '',
    graduation_subject: '',
    graduation_institution: '',
    graduation_year: '',

    father_name: '',
    father_profession: '',
    mother_name: '',
    mother_profession: 'Homemaker',
    brothers_count: '',
    sisters_count: '',
    family_financial_status: 'Middle Class',
    family_religious_environment: '',

    prayer_habit: 'Prays five times a day regularly',
    veil_or_beard: '',
    about_me: '',
    partner_age_range: '20 - 27 years',
    partner_height_range: '5\' 1" - 5\' 6"',
    partner_complexion: 'Any',
    partner_education: '',
    partner_district: 'Any District',
    partner_marital_status: 'Unmarried',
    partner_profession: '',
    partner_qualities: '',

    guardian_phone: '',
    email: '',
    guardian_relationship: 'Father',
    agreed: true,
  });

  const updateField = (key: string, val: any) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 1 && !form.profession.trim()) {
      setError('Please enter your profession.');
      return false;
    }
    if (step === 2 && !form.permanent_district) {
      setError('Please select your permanent district.');
      return false;
    }
    if (step === 6) {
      if (!form.guardian_phone.trim()) {
        setError('Please enter the guardian\'s mobile number.');
        return false;
      }
      if (!form.agreed) {
        setError('Please agree to the terms and declaration.');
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
        throw new Error(res?.message || 'Could not save biodata.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to submit. Please try again.');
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
              <span>Biyeshadi Home</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166]">
              All Biodatas
            </Link>
          </div>
          <span className="text-xs font-extrabold text-[#5b2166]">
            Step {toBnNum(step)} / {toBnNum(6)}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4c1d57] mb-1">
            Create New Biodata
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mb-0">
            Provide accurate information step by step to upload your biodata for free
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
              Alhamdulillah! Your biodata has been created successfully
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-5">
              Your Biodata Number: <strong className="text-[#5b2166] text-base">{createdCode}</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => router.push(`/biyeshadi/biodatas/${encodeURIComponent(createdCode)}`)}
                className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] text-white px-6 py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                View Your Biodata →
              </button>
              <Link
                href="/biyeshadi/biodatas"
                className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-xs sm:text-sm font-bold text-slate-700"
              >
                Browse All Biodatas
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

            {/* STEP 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  1. Basic Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Biodata Type *</label>
                    <select
                      value={form.gender}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="groom">Groom&apos;s Biodata</option>
                      <option value="bride">Bride&apos;s Biodata</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Marital Status *</label>
                    <select
                      value={form.marital_status}
                      onChange={(e) => updateField('marital_status', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="Unmarried">Unmarried</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widow">Widow</option>
                      <option value="Widower">Widower</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Birth Year *</label>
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
                    <label className="block font-bold text-slate-700 mb-1">Birth Month</label>
                    <input
                      type="text"
                      value={form.birth_month}
                      onChange={(e) => updateField('birth_month', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Height *</label>
                    <input
                      type="text"
                      placeholder="e.g. 5 ft 6 in"
                      value={form.height}
                      onChange={(e) => updateField('height', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Weight</label>
                    <input
                      type="text"
                      placeholder="e.g. 65 kg"
                      value={form.weight}
                      onChange={(e) => updateField('weight', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Complexion</label>
                    <select
                      value={form.complexion}
                      onChange={(e) => updateField('complexion', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="Fair">Fair</option>
                      <option value="Light Wheatish">Light Wheatish</option>
                      <option value="Wheatish">Wheatish</option>
                      <option value="Dark">Dark</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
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
                    <label className="block font-bold text-slate-700 mb-1">Profession *</label>
                    <input
                      type="text"
                      placeholder="e.g. Software Engineer / Government Job / Teacher"
                      value={form.profession}
                      onChange={(e) => updateField('profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Monthly Income (optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 50,000 BDT"
                      value={form.monthly_income}
                      onChange={(e) => updateField('monthly_income', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Address */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  2. Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Permanent District *</label>
                    <select
                      value={form.permanent_district}
                      onChange={(e) => updateField('permanent_district', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      {BD_DISTRICTS.filter((d) => d !== 'All Districts').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Permanent Upazila / Thana</label>
                    <input
                      type="text"
                      placeholder="e.g. Pirganj / Mirpur"
                      value={form.permanent_upazila}
                      onChange={(e) => updateField('permanent_upazila', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Area / Village Name (Permanent)</label>
                    <input
                      type="text"
                      placeholder="Enter village or area name"
                      value={form.permanent_area}
                      onChange={(e) => updateField('permanent_area', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Present District</label>
                    <select
                      value={form.present_district}
                      onChange={(e) => updateField('present_district', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      {BD_DISTRICTS.filter((d) => d !== 'All Districts').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Present Area</label>
                    <input
                      type="text"
                      placeholder="Current residential area"
                      value={form.present_area}
                      onChange={(e) => updateField('present_area', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Where did you grow up?</label>
                    <input
                      type="text"
                      placeholder="e.g. Rangpur / Dhaka"
                      value={form.grew_up_in}
                      onChange={(e) => updateField('grew_up_in', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Education */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  3. Educational Qualifications
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="sm:col-span-3">
                    <label className="block font-bold text-slate-700 mb-1">Education Medium *</label>
                    <select
                      value={form.education_medium}
                      onChange={(e) => updateField('education_medium', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="General">General</option>
                      <option value="Qawmi">Qawmi</option>
                      <option value="Alia">Alia</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">SSC / Dakhil Year</label>
                    <input
                      type="text"
                      placeholder="e.g. 2014"
                      value={form.ssc_year}
                      onChange={(e) => updateField('ssc_year', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Group</label>
                    <input
                      type="text"
                      value={form.ssc_group}
                      onChange={(e) => updateField('ssc_group', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Result (GPA)</label>
                    <input
                      type="text"
                      placeholder="e.g. GPA 5.00"
                      value={form.ssc_result}
                      onChange={(e) => updateField('ssc_result', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">HSC / Alim Year</label>
                    <input
                      type="text"
                      placeholder="e.g. 2016"
                      value={form.hsc_year}
                      onChange={(e) => updateField('hsc_year', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Group</label>
                    <input
                      type="text"
                      value={form.hsc_group}
                      onChange={(e) => updateField('hsc_group', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Result</label>
                    <input
                      type="text"
                      placeholder="e.g. GPA 5.00"
                      value={form.hsc_result}
                      onChange={(e) => updateField('hsc_result', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Graduation / Post-graduation Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. BSc in CSE / Kamil"
                      value={form.graduation_subject}
                      onChange={(e) => updateField('graduation_subject', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Institution</label>
                    <input
                      type="text"
                      placeholder="University / Madrasa name"
                      value={form.graduation_institution}
                      onChange={(e) => updateField('graduation_institution', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Family Info */}
            {step === 4 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  4. Family Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Father&apos;s Profession</label>
                    <input
                      type="text"
                      placeholder="e.g. Businessman / Government Officer"
                      value={form.father_profession}
                      onChange={(e) => updateField('father_profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mother&apos;s Profession</label>
                    <input
                      type="text"
                      value={form.mother_profession}
                      onChange={(e) => updateField('mother_profession', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Number of Brothers</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 brother (married)"
                      value={form.brothers_count}
                      onChange={(e) => updateField('brothers_count', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Number of Sisters</label>
                    <input
                      type="text"
                      placeholder="e.g. 2 sisters (1 married)"
                      value={form.sisters_count}
                      onChange={(e) => updateField('sisters_count', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Family Financial Status</label>
                    <select
                      value={form.family_financial_status}
                      onChange={(e) => updateField('family_financial_status', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    >
                      <option value="Upper Class">Upper Class</option>
                      <option value="Upper Middle Class">Upper Middle Class</option>
                      <option value="Middle Class">Middle Class</option>
                      <option value="Lower Middle Class">Lower Middle Class</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Family Religious Environment</label>
                    <textarea
                      rows={3}
                      placeholder="Briefly describe your family's religious and social environment..."
                      value={form.family_religious_environment}
                      onChange={(e) => updateField('family_religious_environment', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Personal & Expected Partner */}
            {step === 5 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  5. Personal & Expected Partner
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Prayer & Worship</label>
                    <input
                      type="text"
                      value={form.prayer_habit}
                      onChange={(e) => updateField('prayer_habit', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Purdah / Sunnah Beard</label>
                    <input
                      type="text"
                      placeholder="e.g. Sunnah beard / Purdah with niqab"
                      value={form.veil_or_beard}
                      onChange={(e) => updateField('veil_or_beard', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Expected Age</label>
                    <input
                      type="text"
                      value={form.partner_age_range}
                      onChange={(e) => updateField('partner_age_range', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Expected Height</label>
                    <input
                      type="text"
                      value={form.partner_height_range}
                      onChange={(e) => updateField('partner_height_range', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Qualities Expected in a Life Partner</label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Religious, modest, humble, and caring towards family..."
                      value={form.partner_qualities}
                      onChange={(e) => updateField('partner_qualities', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Contact & Submit */}
            {step === 6 && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#5b2166] border-b border-slate-100 pb-2">
                  6. Guardian Contact Information & Submit
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Guardian&apos;s Mobile Number *</label>
                    <input
                      type="tel"
                      placeholder="017XXXXXXXX"
                      value={form.guardian_phone}
                      onChange={(e) => updateField('guardian_phone', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Relationship with Guardian</label>
                    <input
                      type="text"
                      placeholder="e.g. Father / Mother / Elder Brother"
                      value={form.guardian_relationship}
                      onChange={(e) => updateField('guardian_relationship', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Email (optional)</label>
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
                        I solemnly declare that all information provided in this biodata is true and is being published with the full consent of my guardian.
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
                  ← Previous Step
                </button>
              ) : (
                <Link href="/biyeshadi" className="text-xs font-bold text-slate-500 hover:text-slate-800">
                  Cancel
                </Link>
              )}

              {step < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-6 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
                >
                  Next Step →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-7 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Publish Biodata ✓'}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
