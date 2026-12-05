"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doctorAuthApi, doctorApi } from '@/lib/api';
import {
  STANDARD_DESIGNATIONS,
  STANDARD_DEPARTMENTS,
  STANDARD_INSTITUTIONS
} from '@/lib/doctorConstants';

export default function DoctorRegisterPage() {
  const router = useRouter();

  // Step wizard: 1 = Personal, 2 = Professional, 3 = Package & Payment
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Available packages & specializations
  const [packages, setPackages] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Step 1: Personal
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('male');
  const [dob, setDob] = useState('');

  // Step 2: Professional
  const [bmdcNumber, setBmdcNumber] = useState('');
  const [bmdcType, setBmdcType] = useState('medical');
  const [experienceYears, setExperienceYears] = useState('5');
  const [designation, setDesignation] = useState('Consultant');
  const [customDesignation, setCustomDesignation] = useState('');
  const [department, setDepartment] = useState('Cardiology');
  const [customDepartment, setCustomDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [specialitySelect, setSpecialitySelect] = useState<string>('');
  const [customSpecialization, setCustomSpecialization] = useState('');
  const [showCustomSpecialization, setShowCustomSpecialization] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState<number[]>([]);
  const [qualifications, setQualifications] = useState<Array<{ degree: string; institute: string; customInstitute?: string; passing_year: string }>>([
    { degree: 'MBBS', institute: 'Dhaka Medical College (DMC)', customInstitute: '', passing_year: '' },
  ]);

  // Step 3: Package & Payment
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [durationMonths, setDurationMonths] = useState<1 | 3 | 6 | 12>(1);
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingInitial(true);
        const [pkgs, specs] = await Promise.all([
          doctorAuthApi.getPackages(),
          doctorApi.getSpecializations(),
        ]);
        setPackages(pkgs || []);
        setSpecializations(specs || []);
        if (pkgs && pkgs.length > 0) {
          // Default to Standard package if available
          const std = pkgs.find((p: any) => p.slug === 'standard') || pkgs[0];
          setSelectedPackageId(std.id);
        }
      } catch (err) {
        console.error('Error loading registration data:', err);
      } finally {
        setLoadingInitial(false);
      }
    }
    loadData();
  }, []);

  const handleAddQualification = () => {
    setQualifications([...qualifications, { degree: '', institute: '', passing_year: '' }]);
  };

  const handleRemoveQualification = (index: number) => {
    setQualifications(qualifications.filter((_, idx) => idx !== index));
  };

  const handleQualificationChange = (index: number, field: string, val: string) => {
    const updated = [...qualifications];
    (updated[index] as any)[field] = val;
    setQualifications(updated);
  };

  const toggleSpecialization = (id: number) => {
    if (selectedSpecializations.includes(id)) {
      setSelectedSpecializations(selectedSpecializations.filter((sid) => sid !== id));
    } else {
      setSelectedSpecializations([...selectedSpecializations, id]);
    }
  };

  const selectedPkgObj = packages.find((p) => p.id === selectedPackageId);
  const isPaid = selectedPkgObj && Number(selectedPkgObj.price) > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedPackageId) {
      setError('অনুগ্রহ করে একটি সাবস্ক্রিপশন প্যাকেজ নির্বাচন করুন।');
      return;
    }

    if (isPaid && (!trxId || !senderNumber)) {
      setError('পেইড প্যাকেজের ক্ষেত্রে পেমেন্ট সেন্ডার নম্বর ও ট্রানজেকশন আইডি প্রদান আবশ্যক।');
      return;
    }

    setSubmitting(true);

    try {
      const finalDesignation = designation === 'other' ? (customDesignation || 'Medical Specialist') : designation;
      const finalDepartment = department === 'other' ? (customDepartment || '') : department;

      const payload = {
        name,
        email,
        phone,
        password,
        gender,
        date_of_birth: dob || null,
        bmdc_number: bmdcNumber,
        bmdc_type: bmdcType,
        experience_years: Number(experienceYears),
        designation: finalDesignation,
        department: finalDepartment || null,
        custom_specialization: customSpecialization.trim() || null,
        bio,
        package_id: selectedPackageId,
        duration_months: durationMonths,
        specialization_ids: selectedSpecializations,
        qualifications: qualifications
          .map((q) => {
            const inst = q.institute === 'other' ? (q.customInstitute || '') : (q.institute || '');
            return {
              degree: q.degree,
              institute: inst,
              institution: inst,
              passing_year: q.passing_year,
            };
          })
          .filter((q) => q.degree && q.institute),
        payment_method: isPaid ? paymentMethod : null,
        sender_number: isPaid ? senderNumber : null,
        trx_id: isPaid ? trxId : null,
      };

      const res = await doctorAuthApi.register(payload);
      setSuccessResult(res.data);
    } catch (err: any) {
      console.error('Registration failed:', err);
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstErr = Object.values(errors).flat()[0] as string;
        setError(firstErr);
      } else {
        setError(err.response?.data?.message || 'নিবন্ধন সম্পন্ন করতে ব্যর্থ হয়েছে। অনুগ্রহ করে সকল তথ্য যাচাই করুন।');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (successResult) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:py-14">
        <div className="w-full max-w-lg text-center">
          <div className="card-tl border-0 bg-white p-6 sm:p-10">
            <div className="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <i className="bi bi-check-circle-fill text-4xl text-emerald-600"></i>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-slate-900">অভিনন্দন, ড. {successResult.user?.name}!</h2>
            <p className="mb-6 text-sm text-slate-500">
              আপনার ডাক্তার একাউন্ট আবেদনটি সফলভাবে গৃহীত হয়েছে।
              {successResult.registration_status === 'payment_verification' && (
                <span className="mt-2 block font-semibold text-amber-800">
                  পেমেন্ট ভেরিফিকেশন সম্পন্ন হওয়ার পর আপনার সাবস্ক্রিপশন সক্রিয় হবে।
                </span>
              )}
              {successResult.registration_status === 'under_review' && (
                <span className="mt-2 block font-semibold text-blue-600">
                  আপনার বিএমডিসি ভেরিফিকেশন সম্পন্ন হলে প্রোফাইলে ভেরিফাইড ব্যাজ যুক্ত হবে।
                </span>
              )}
            </p>

            <div className="flex flex-col justify-center gap-2 sm:flex-row">
              <Link
                href="/doctor/dashboard"
                className="btn-primary w-full sm:w-auto"
              >
                ডাক্তার ড্যাশবোর্ডে প্রবেশ করুন
              </Link>
              <Link href="/" className="btn-outline w-full sm:w-auto">
                মূল ওয়েবসাইটে ফিরুন
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link href="/" className="mb-3 inline-flex flex-col items-center">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="mb-2 h-[52px] w-auto rounded-xl object-contain shadow-sm"
            />
            <span className="badge-green">ডাক্তার পোর্টাল</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">নতুন ডাক্তার নিবন্ধন ফরম</h1>
          <p className="mt-1 text-sm text-slate-500">সহযোগী হেলথকেয়ার নেটওয়ার্কে যুক্ত হয়ে স্মার্ট চেম্বার ও ডিজিটাল প্রেসক্রিপশন পরিচালনা করুন</p>
        </div>

        {/* Wizard Steps indicator */}
        <div className="mx-auto mb-6 w-full max-w-2xl">
          <div className="relative flex justify-between">
            <div className="absolute left-0 top-[19px] h-0.5 w-full bg-slate-200"></div>
            <div
              className="absolute left-0 top-[19px] h-0.5 bg-emerald-600 transition-all"
              style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
            ></div>

            {[
              { s: 1, label: 'ব্যক্তিগত তথ্য' },
              { s: 2, label: 'পেশাগত তথ্য' },
              { s: 3, label: 'প্যাকেজ ও পেমেন্ট' },
            ].map(({ s, label }) => (
              <div key={s} className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setStep(s as any)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-sm transition-all ${
                    step >= s ? 'bg-brand text-white' : 'border border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  {s}
                </button>
                <span className={`mt-1 text-xs font-semibold sm:text-sm ${step === s ? 'text-slate-900' : 'text-slate-500'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="mx-auto w-full max-w-4xl">
          <div className="card-tl border-0 bg-white p-4 sm:p-6 md:p-8">
            {error && (
              <div className="alert-danger mb-4 flex items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill shrink-0"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* STEP 1: PERSONAL INFORMATION */}
              {step === 1 && (
                <div className="animate-fade">
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">১. ব্যক্তিগত তথ্য ও লগইন ক্রেডেনশিয়াল</h5>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">পুরো নাম (ডাক্তার) *</label>
                      <input
                        type="text"
                        className="input-tl"
                        placeholder="Prof. Dr. Mohammad Ali"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="label-tl">ইমেইল ঠিকানা *</label>
                      <input
                        type="email"
                        className="input-tl"
                        placeholder="doctor@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">মোবাইল নম্বর *</label>
                      <input
                        type="text"
                        className="input-tl"
                        placeholder="017xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="label-tl">পাসওয়ার্ড (লগইনের জন্য) *</label>
                      <input
                        type="password"
                        className="input-tl"
                        placeholder="নূন্যতম ৬ অক্ষর"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">লিঙ্গ *</label>
                      <select
                        className="select-tl"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                      >
                        <option value="male">পুরুষ (Male)</option>
                        <option value="female">মহিলা (Female)</option>
                        <option value="other">অন্যান্য</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-tl">জন্ম তারিখ</label>
                      <input
                        type="date"
                        className="input-tl"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (!name || !email || !phone || !password) {
                          setError('অনুগ্রহ করে প্রয়োজনীয় সকল তথ্য পূরণ করুন।');
                          return;
                        }
                        setError(null);
                        setStep(2);
                      }}
                      className="btn-primary w-full sm:w-auto"
                    >
                      পরবর্তী ধাপ &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PROFESSIONAL INFORMATION */}
              {step === 2 && (
                <div className="animate-fade">
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">২. পেশাগত তথ্য ও বিএমডিসি সনদ</h5>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">BMDC রেজিস্ট্রেশন নম্বর *</label>
                      <input
                        type="text"
                        className="input-tl font-mono"
                        placeholder="A-12345"
                        value={bmdcNumber}
                        onChange={(e) => setBmdcNumber(e.target.value)}
                        required
                      />
                      <div className="mt-1 text-xs text-slate-500">বাংলাদেশ মেডিকেল অ্যান্ড ডেন্টাল কাউন্সিল প্রদত্ত নম্বর</div>
                    </div>
                    <div>
                      <label className="label-tl">বিএমডিসি ধরন *</label>
                      <select
                        className="select-tl"
                        value={bmdcType}
                        onChange={(e) => setBmdcType(e.target.value)}
                      >
                        <option value="medical">মেডিকেল (MBBS)</option>
                        <option value="dental">ডেন্টাল (BDS)</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Designation (Select) */}
                    <div>
                      <label className="label-tl">পদবী / পদমর্যাদা (Designation) *</label>
                      <select
                        className="select-tl"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        required
                      >
                        <option value="">-- পদবী নির্বাচন করুন --</option>
                        {STANDARD_DESIGNATIONS.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>

                      {designation === 'other' && (
                        <input
                          type="text"
                          className="input-tl mt-2"
                          placeholder="আপনার নির্দিষ্ট পদবী লিখুন..."
                          value={customDesignation}
                          onChange={(e) => setCustomDesignation(e.target.value)}
                          required
                        />
                      )}
                    </div>

                    {/* Department (Select) */}
                    <div>
                      <label className="label-tl">বিভাগ (Department) *</label>
                      <select
                        className="select-tl"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        required
                      >
                        <option value="">-- বিভাগ নির্বাচন করুন --</option>
                        {STANDARD_DEPARTMENTS.map((dept) => (
                          <option key={dept.value} value={dept.value}>
                            {dept.label}
                          </option>
                        ))}
                      </select>

                      {department === 'other' && (
                        <input
                          type="text"
                          className="input-tl mt-2"
                          placeholder="আপনার নির্দিষ্ট বিভাগের নাম লিখুন..."
                          value={customDepartment}
                          onChange={(e) => setCustomDepartment(e.target.value)}
                          required
                        />
                      )}
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">অভিজ্ঞতা (বছর) *</label>
                      <input
                        type="number"
                        min="0"
                        max="70"
                        className="input-tl"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="label-tl">ডাক্তার সম্পর্কে পরিচিতি (Bio)</label>
                      <input
                        type="text"
                        className="input-tl"
                        placeholder="আপনার চিকিৎসা অভিজ্ঞতা ও দক্ষতার সংক্ষিপ্ত বিবরণ..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Speciality: select, list a na thakle input */}
                  <div className="mb-5">
                    <div className="mb-1 flex items-center justify-between">
                      <label className="label-tl mb-0">
                        বিশেষজ্ঞ বিভাগ (Speciality) *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowCustomSpecialization(!showCustomSpecialization)}
                        className="cursor-pointer bg-transparent p-0 text-xs font-semibold text-emerald-600"
                      >
                        <i className="bi bi-plus-circle mr-1"></i>
                        {showCustomSpecialization ? 'কাস্টম ইনপুট বন্ধ করুন' : '+ নতুন স্পেশালিটি ইনপুট'}
                      </button>
                    </div>

                    {/* Speciality Select Dropdown */}
                    <div className="mb-2">
                      <select
                        className="select-tl"
                        value={specialitySelect}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSpecialitySelect(val);
                          if (val === 'other') {
                            setShowCustomSpecialization(true);
                          } else if (val) {
                            const numId = Number(val);
                            if (!selectedSpecializations.includes(numId)) {
                              setSelectedSpecializations([...selectedSpecializations, numId]);
                            }
                          }
                        }}
                      >
                        <option value="">-- বিশেষজ্ঞ বিভাগ (Speciality) সিলেক্ট করুন --</option>
                        {specializations
                          .filter((spec) => spec && spec.name && spec.name.trim().length > 0)
                          .map((spec) => (
                            <option key={spec.id} value={spec.id}>
                              {spec.name} {spec.bn_name ? `(${spec.bn_name})` : ''}
                            </option>
                          ))}
                        <option value="other">✍️ তালিকার বাইরে নতুন স্পেশালিটি (Not in list)</option>
                      </select>
                    </div>

                    {/* Input if not in list */}
                    {showCustomSpecialization && (
                      <div className="animate-fade mb-3 rounded-xl bg-slate-100 p-4 ring-1 ring-slate-200">
                        <label className="label-tl mb-1">
                          <i className="bi bi-pencil-square mr-1 text-emerald-600"></i>
                          তালিকার বাইরে আপনার বিশেষজ্ঞ বিষয়ের নাম লিখুন:
                        </label>
                        <div className="flex">
                          <input
                            type="text"
                            className="input-tl rounded-r-none"
                            placeholder="যেমন: Pediatric Cardiology, Interventional Radiology..."
                            value={customSpecialization}
                            onChange={(e) => setCustomSpecialization(e.target.value)}
                          />
                          {customSpecialization.trim() && (
                            <button
                              type="button"
                              className="btn-primary shrink-0 rounded-l-none border-l border-brand-deep px-3"
                              onClick={() => {
                                // Keep it stored in customSpecialization
                              }}
                            >
                              <i className="bi bi-check-lg"></i> সংরক্ষিত
                            </button>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          তালিকার বাইরে থাকলে এখানে লিখুন, এটি আপনার প্রোফাইলে এবং সিস্টেমে নতুন বিভাগ হিসেবে যুক্ত হবে।
                        </div>
                      </div>
                    )}

                    {/* Selected Speciality Pills (Only selected items, with remove X) */}
                    {(selectedSpecializations.length > 0 || customSpecialization.trim()) && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                        <span className="mr-1 text-xs font-semibold text-slate-500">
                          নির্বাচিত স্পেশালিটি:
                        </span>
                        {selectedSpecializations.map((specId) => {
                          const found = specializations.find((s) => s.id === specId);
                          const label = found ? (found.name || found.bn_name) : `Speciality #${specId}`;
                          return (
                            <span
                              key={specId}
                              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white"
                            >
                              <i className="bi bi-check-circle-fill text-[0.75rem]"></i>
                              {label}
                              <button
                                type="button"
                                onClick={() => toggleSpecialization(specId)}
                                className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white"
                                aria-label="Remove"
                              >
                                <span className="material-symbols-rounded text-[13px]">close</span>
                              </button>
                            </span>
                          );
                        })}

                        {customSpecialization.trim() && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#E8F3ED] px-3 py-1 text-xs font-semibold text-brand">
                            <i className="bi bi-plus-circle-fill text-[0.75rem] text-emerald-600"></i>
                            {customSpecialization.trim()} (নতুন)
                            <button
                              type="button"
                              onClick={() => setCustomSpecialization('')}
                              className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-brand/70 transition hover:bg-brand/10 hover:text-brand"
                              aria-label="Remove"
                            >
                              <span className="material-symbols-rounded text-[13px]">close</span>
                            </button>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Degree & Institute Section (Degree: input, Institute: select + select) */}
                  <div className="mb-5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className="label-tl mb-0">ডিগ্রি ও শিক্ষা প্রতিষ্ঠান (Degree & Institute) *</label>
                        <div className="text-sm text-slate-500">ডিগ্রি লিখুন এবং তালিকা থেকে মেডিকেল কলেজ / প্রতিষ্ঠান সিলেক্ট করুন</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQualifications([...qualifications, { degree: '', institute: 'Dhaka Medical College (DMC)', customInstitute: '', passing_year: '' }])}
                        className="btn rounded-full border-slate-200 bg-white px-3 text-xs font-semibold text-brand hover:border-brand"
                      >
                        + ডিগ্রি যোগ করুন
                      </button>
                    </div>

                    {qualifications.map((q, idx) => (
                      <div key={idx} className="mb-3 rounded-xl bg-slate-100 p-4 ring-1 ring-slate-200">
                        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
                          {/* Degree - input */}
                          <div className="md:col-span-4">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">ডিগ্রি (Degree) *</label>
                            <input
                              type="text"
                              className="input-tl py-2 text-xs"
                              placeholder="যেমন: MBBS, FCPS, MD, MS"
                              value={q.degree}
                              onChange={(e) => handleQualificationChange(idx, 'degree', e.target.value)}
                              required
                            />
                          </div>

                          {/* Institute - select */}
                          <div className="md:col-span-5">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">প্রতিষ্ঠান (Institute) *</label>
                            <select
                              className="select-tl py-2 text-xs"
                              value={q.institute}
                              onChange={(e) => handleQualificationChange(idx, 'institute', e.target.value)}
                              required
                            >
                              <option value="">-- প্রতিষ্ঠান সিলেক্ট করুন --</option>
                              {STANDARD_INSTITUTIONS.map((group, gIdx) => (
                                <optgroup key={gIdx} label={group.group}>
                                  {group.items.map((item, iIdx) => (
                                    <option key={iIdx} value={item}>
                                      {item}
                                    </option>
                                  ))}
                                </optgroup>
                              ))}
                              <option value="other">✍️ অন্যান্য প্রতিষ্ঠান (তালিকার বাইরে নিজে লিখুন)</option>
                            </select>
                          </div>

                          {/* Passing Year - input */}
                          <div className="md:col-span-2">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">পাসের সাল</label>
                            <input
                              type="text"
                              className="input-tl py-2 font-mono text-xs"
                              placeholder="2016"
                              value={q.passing_year}
                              onChange={(e) => handleQualificationChange(idx, 'passing_year', e.target.value)}
                            />
                          </div>

                          {/* Delete Button */}
                          <div className="md:col-span-1 md:pt-5 md:text-right">
                            {qualifications.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveQualification(idx)}
                                className="cursor-pointer bg-transparent p-0 text-red-600"
                                title="মুছে ফেলুন"
                              >
                                <i className="bi bi-trash text-lg"></i>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Custom Institute input if 'other' is selected */}
                        {q.institute === 'other' && (
                          <div className="mt-2 border-t border-slate-200 pt-2">
                            <input
                              type="text"
                              className="input-tl bg-white py-2 text-xs"
                              placeholder="আপনার মেডিকেল কলেজ বা বিশ্ববিদ্যালয়ের পূর্ণ নাম লিখুন..."
                              value={q.customInstitute || ''}
                              onChange={(e) => handleQualificationChange(idx, 'customInstitute', e.target.value)}
                              required
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="btn-outline w-full sm:w-auto"
                    >
                      &larr; পূর্ববর্তী ধাপ
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bmdcNumber) {
                          setError('BMDC রেজিস্ট্রেশন নম্বর প্রদান বাধ্যতামূলক।');
                          return;
                        }
                        setError(null);
                        setStep(3);
                      }}
                      className="btn-primary w-full sm:w-auto"
                    >
                      পরবর্তী ধাপ &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PACKAGE SELECTION & PAYMENT */}
              {step === 3 && (
                <div className="animate-fade">
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">৩. সাবস্ক্রিপশন প্যাকেজ নির্বাচন</h5>

                  {/* Package Cards */}
                  <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {packages.map((pkg) => {
                      const isSelected = selectedPackageId === pkg.id;
                      const isFree = Number(pkg.price) === 0;

                      return (
                        <div key={pkg.id}>
                          <div
                            onClick={() => setSelectedPackageId(pkg.id)}
                            className={`h-full cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                              isSelected ? 'border-brand bg-emerald-50 shadow-sm' : 'border-slate-200 bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <h6 className="mb-0 font-bold text-slate-900">{pkg.name}</h6>
                              {isSelected && (
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                                  <i className="bi bi-check-lg"></i>
                                </span>
                              )}
                            </div>

                            <div className="mb-2 text-2xl font-bold text-slate-900">
                              {isFree ? 'ফ্রি' : `৳ ${pkg.price}`}
                              <small className="text-base font-normal text-slate-500">/{isFree ? 'আজীবন' : 'মাস'}</small>
                            </div>

                            <p className="mb-3 text-sm text-slate-500">{pkg.description}</p>

                            <ul className="mb-0 list-none text-sm text-slate-600">
                              {pkg.slug === 'starter' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>পাবলিক প্রোফাইল লিস্টিং</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>চেম্বার ঠিকানা প্রদর্শন</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>অনলাইন বুকিং</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>প্রেসক্রিপশন ক্রিয়েটর</li>
                                </>
                              )}
                              {pkg.slug === 'standard' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>স্টার্টারের সব সুবিধা</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>অনলাইন সিরিয়াল বুকিং</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>শেয়ার্ড সিরিয়াল কিউ</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>চেম্বার ও রোগী ডিরেক্টরি</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>ডিজিটাল প্রেসক্রিপশন</li>
                                </>
                              )}
                              {pkg.slug === 'premium' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>স্ট্যান্ডার্ডের সব সুবিধা</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>ডিজিটাল প্রেসক্রিপশন ক্রিয়েটর</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>প্রিন্টেবল A4 প্রেসক্রিপশন</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>লাইভ কিউ কলিং কন্ট্রোলার</li>
                                </>
                              )}
                            </ul>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Duration & Multi-Month Discount Selector for Paid Package */}
                  {isPaid && (
                    <div className="mb-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h6 className="mb-0 font-bold text-slate-900">
                            <i className="bi bi-clock-history mr-1.5 text-emerald-600"></i>
                            সাবস্ক্রিপশনের মেয়াদ নির্বাচন করুন (Duration &amp; Discounts)
                          </h6>
                          <small className="text-slate-500">একসাথে ৩, ৬ বা ১২ মাসের প্যাকেজ নিলে বিশেষ ছাড় পাবেন</small>
                        </div>
                        {durationMonths > 1 && (
                          <span className="badge-red rounded-full px-2.5 py-1 font-semibold">
                            <i className="bi bi-tag-fill mr-1"></i>
                            {durationMonths === 3
                              ? `${selectedPkgObj?.discount_3_months ?? 5}% ছাড় প্রযোজ্য`
                              : durationMonths === 6
                                ? `${selectedPkgObj?.discount_6_months ?? 10}% ছাড় প্রযোজ্য`
                                : `${selectedPkgObj?.discount_12_months ?? 20}% ছাড় প্রযোজ্য`}
                          </span>
                        )}
                      </div>

                      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                        {[
                          { m: 1, label: '১ মাস', badge: null, desc: 'মাসিক বিলিং' },
                          { m: 3, label: '৩ মাস', badge: `${selectedPkgObj?.discount_3_months ?? 5}% OFF`, desc: 'ত্রৈমাসিক প্ল্যান' },
                          { m: 6, label: '৬ মাস', badge: `${selectedPkgObj?.discount_6_months ?? 10}% OFF`, desc: 'অর্ধবার্ষিক প্ল্যান' },
                          { m: 12, label: '১২ মাস / ১ বছর', badge: `${selectedPkgObj?.discount_12_months ?? 20}% OFF`, desc: 'সর্বোচ্চ সাশ্রয়ী' },
                        ].map((opt) => {
                          const isCurrent = durationMonths === opt.m;
                          const mPrice = Number(selectedPkgObj?.price || 0);
                          let dPercent = 0;
                          if (opt.m === 3) dPercent = Number(selectedPkgObj?.discount_3_months ?? 5);
                          else if (opt.m === 6) dPercent = Number(selectedPkgObj?.discount_6_months ?? 10);
                          else if (opt.m === 12) dPercent = Number(selectedPkgObj?.discount_12_months ?? 20);

                          const bTotal = mPrice * opt.m;
                          const dAmt = Math.round((bTotal * dPercent) / 100);
                          const fPrice = Math.max(0, bTotal - dAmt);

                          return (
                            <div key={opt.m}>
                              <div
                                onClick={() => setDurationMonths(opt.m as any)}
                                className={`h-full cursor-pointer rounded-xl border p-3 text-center transition-all ${
                                  isCurrent ? 'border-2 border-emerald-600 bg-emerald-50 shadow-sm ring-1 ring-emerald-500' : 'border-slate-200 bg-slate-100'
                                }`}
                              >
                                <div className="mb-1 flex flex-wrap items-center justify-center gap-1">
                                  <strong className="text-sm text-slate-900">{opt.label}</strong>
                                  {opt.badge && (
                                    <span className="inline-flex items-center rounded-full bg-red-600 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
                                      {opt.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="mb-0.5 text-base font-bold text-emerald-600">৳ {fPrice}</div>
                                {dPercent > 0 && (
                                  <small className="block text-xs text-slate-500 line-through">
                                    ৳ {bTotal}
                                  </small>
                                )}
                                <span className="block text-[0.7rem] text-slate-500">{opt.desc}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* MFS Payment Details for Paid Package */}
                  {isPaid && (() => {
                    const mPrice = Number(selectedPkgObj?.price || 0);
                    let dPercent = 0;
                    if (durationMonths === 3) dPercent = Number(selectedPkgObj?.discount_3_months ?? 5);
                    else if (durationMonths === 6) dPercent = Number(selectedPkgObj?.discount_6_months ?? 10);
                    else if (durationMonths === 12) dPercent = Number(selectedPkgObj?.discount_12_months ?? 20);
                    const bTotal = mPrice * durationMonths;
                    const dAmt = Math.round((bTotal * dPercent) / 100);
                    const fPrice = Math.max(0, bTotal - dAmt);

                    return (
                      <div className="mb-5 rounded-2xl border border-amber-200 bg-slate-100 p-4 sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                          <i className="bi bi-credit-card-2-front text-lg text-amber-600"></i>
                          <h6 className="mb-0 font-bold text-slate-900">পেমেন্ট নির্দেশনা (MFS Payment)</h6>
                        </div>

                        <div className="mb-3 rounded-xl border border-emerald-200 bg-white p-4">
                          <div className="flex flex-wrap items-center gap-3 text-center sm:text-left">
                            <div className="min-w-[120px] flex-1">
                              <small className="block text-slate-500">নির্বাচিত মেয়াদ</small>
                              <strong className="text-slate-900">{durationMonths === 1 ? '১ মাস' : durationMonths === 3 ? '৩ মাস' : durationMonths === 6 ? '৬ মাস' : '১২ মাস / ১ বছর'}</strong>
                            </div>
                            {dPercent > 0 && (
                              <div className="min-w-[120px] flex-1">
                                <small className="block text-slate-500">মূল মূল্য ও ছাড়</small>
                                <span className="mr-1 text-slate-500 line-through">৳ {bTotal}</span>
                                <span className="badge-green">{dPercent}% ছাড়</span>
                              </div>
                            )}
                            <div className="min-w-[120px] flex-1 sm:text-right">
                              <small className="block text-slate-500">মোট প্রদেয় বিল</small>
                              <strong className="text-xl font-bold text-emerald-600">৳ {fPrice}</strong>
                            </div>
                          </div>
                        </div>

                        <p className="mb-3 text-sm text-slate-500">
                          মোট ফি <strong>৳ {fPrice}</strong> নিচের যেকোনো নম্বরে Send Money / Payment করুন:
                          <br />
                          <strong className="text-slate-900">bKash (Merchant): 01700-112233</strong> | <strong className="text-slate-900">Nagad: 01800-445566</strong>
                        </p>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div>
                            <label className="label-tl">পেমেন্ট মেথড</label>
                            <select
                              className="select-tl py-2 text-xs sm:text-sm"
                              value={paymentMethod}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                            >
                              <option value="bKash">bKash</option>
                              <option value="Nagad">Nagad</option>
                              <option value="Rocket">Rocket</option>
                              <option value="Bank">Bank Transfer</option>
                            </select>
                          </div>
                          <div>
                            <label className="label-tl">প্রেরকের নম্বর (Sender Phone) *</label>
                            <input
                              type="text"
                              className="input-tl py-2 text-xs sm:text-sm"
                              placeholder="01xxxxxxxxx"
                              value={senderNumber}
                              onChange={(e) => setSenderNumber(e.target.value)}
                              required
                            />
                          </div>
                          <div>
                            <label className="label-tl">ট্রানজেকশন আইডি (TrxID) *</label>
                            <input
                              type="text"
                              className="input-tl py-2 font-mono text-xs sm:text-sm"
                              placeholder="TRX-ABC12345"
                              value={trxId}
                              onChange={(e) => setTrxId(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="btn-outline w-full sm:w-auto"
                    >
                      &larr; পূর্ববর্তী ধাপ
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary btn-lg w-full sm:w-auto"
                    >
                      {submitting ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="spinner h-4 w-4" role="status"></span>
                          নিবন্ধন জমা হচ্ছে...
                        </span>
                      ) : (
                        'নিবন্ধন সম্পন্ন করুন'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="mt-5 text-center">
            <p className="text-sm text-slate-500">
              ইতোমধ্যে একাউন্ট আছে?{' '}
              <Link href="/doctor-login" className="font-bold text-brand">
                ডাক্তার লগইন করুন
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
