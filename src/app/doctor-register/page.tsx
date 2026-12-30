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
      setError('Please select a subscription package.');
      return;
    }

    if (isPaid && (!trxId || !senderNumber)) {
      setError('Sender number and transaction ID are required for paid packages.');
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
        setError(err.response?.data?.message || 'Registration failed. Please verify all details.');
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
            <h2 className="mb-2 text-2xl font-bold text-slate-900">Congratulations, Dr. {successResult.user?.name}!</h2>
            <p className="mb-6 text-sm text-slate-500">
              Your doctor account application has been received successfully.
              {successResult.registration_status === 'payment_verification' && (
                <span className="mt-2 block font-semibold text-amber-800">
                  Your subscription will be activated after payment verification.
                </span>
              )}
              {successResult.registration_status === 'under_review' && (
                <span className="mt-2 block font-semibold text-blue-600">
                  A verified badge will be added to your profile once BMDC verification is complete.
                </span>
              )}
            </p>

            <div className="flex flex-col justify-center gap-2 sm:flex-row">
              <Link
                href="/doctor/dashboard"
                className="btn-primary w-full sm:w-auto"
              >
                Go to Doctor Dashboard
              </Link>
              <Link href="/" className="btn-outline w-full sm:w-auto">
                Back to Home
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
            <span className="badge-green">Doctor Portal</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Doctor Registration Form</h1>
          <p className="mt-1 text-sm text-slate-500">Join the Sohojogi Healthcare network to manage smart chambers and digital prescriptions</p>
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
              { s: 1, label: 'Personal Info' },
              { s: 2, label: 'Professional Info' },
              { s: 3, label: 'Package & Payment' },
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
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">1. Personal Information & Login Credentials</h5>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">Full Name (Doctor) *</label>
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
                      <label className="label-tl">Email Address *</label>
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
                      <label className="label-tl">Mobile Number *</label>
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
                      <label className="label-tl">Password (for login) *</label>
                      <input
                        type="password"
                        className="input-tl"
                        placeholder="Minimum 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">Gender *</label>
                      <select
                        className="select-tl"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-tl">Date of Birth</label>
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
                          setError('Please fill in all required fields.');
                          return;
                        }
                        setError(null);
                        setStep(2);
                      }}
                      className="btn-primary w-full sm:w-auto"
                    >
                      Next Step &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PROFESSIONAL INFORMATION */}
              {step === 2 && (
                <div className="animate-fade">
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">2. Professional Info & BMDC Registration</h5>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">BMDC Registration Number *</label>
                      <input
                        type="text"
                        className="input-tl font-mono"
                        placeholder="A-12345"
                        value={bmdcNumber}
                        onChange={(e) => setBmdcNumber(e.target.value)}
                        required
                      />
                      <div className="mt-1 text-xs text-slate-500">Number issued by Bangladesh Medical & Dental Council</div>
                    </div>
                    <div>
                      <label className="label-tl">BMDC Type *</label>
                      <select
                        className="select-tl"
                        value={bmdcType}
                        onChange={(e) => setBmdcType(e.target.value)}
                      >
                        <option value="medical">Medical (MBBS)</option>
                        <option value="dental">Dental (BDS)</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Designation (Select) */}
                    <div>
                      <label className="label-tl">Designation *</label>
                      <select
                        className="select-tl"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        required
                      >
                        <option value="">-- Select Designation --</option>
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
                          placeholder="Enter your designation..."
                          value={customDesignation}
                          onChange={(e) => setCustomDesignation(e.target.value)}
                          required
                        />
                      )}
                    </div>

                    {/* Department (Select) */}
                    <div>
                      <label className="label-tl">Department *</label>
                      <select
                        className="select-tl"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        required
                      >
                        <option value="">-- Select Department --</option>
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
                          placeholder="Enter your department name..."
                          value={customDepartment}
                          onChange={(e) => setCustomDepartment(e.target.value)}
                          required
                        />
                      )}
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="label-tl">Experience (Years) *</label>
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
                      <label className="label-tl">Short Bio</label>
                      <input
                        type="text"
                        className="input-tl"
                        placeholder="Brief description of your experience and expertise..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Speciality: select, list a na thakle input */}
                  <div className="mb-5">
                    <div className="mb-1 flex items-center justify-between">
                      <label className="label-tl mb-0">
                        Specialty *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowCustomSpecialization(!showCustomSpecialization)}
                        className="cursor-pointer bg-transparent p-0 text-xs font-semibold text-emerald-600"
                      >
                        <i className="bi bi-plus-circle mr-1"></i>
                        {showCustomSpecialization ? 'Close custom input' : '+ New Specialty'}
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
                        <option value="">-- Select Specialty --</option>
                        {specializations
                          .filter((spec) => spec && spec.name && spec.name.trim().length > 0)
                          .map((spec) => (
                            <option key={spec.id} value={spec.id}>
                              {spec.name}
                            </option>
                          ))}
                        <option value="other">Other (Not in list)</option>
                      </select>
                    </div>

                    {/* Input if not in list */}
                    {showCustomSpecialization && (
                      <div className="animate-fade mb-3 rounded-xl bg-slate-100 p-4 ring-1 ring-slate-200">
                        <label className="label-tl mb-1">
                          <i className="bi bi-pencil-square mr-1 text-emerald-600"></i>
                          Enter custom specialty name:
                        </label>
                        <div className="flex">
                          <input
                            type="text"
                            className="input-tl rounded-r-none"
                            placeholder="e.g., Pediatric Cardiology, Interventional Radiology..."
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
                              <i className="bi bi-check-lg"></i> Saved
                            </button>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          If your specialty is not listed, enter it here and it will be added to your profile.
                        </div>
                      </div>
                    )}

                    {/* Selected Speciality Pills (Only selected items, with remove X) */}
                    {(selectedSpecializations.length > 0 || customSpecialization.trim()) && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                        <span className="mr-1 text-xs font-semibold text-slate-500">
                          Selected Specialties:
                        </span>
                        {selectedSpecializations.map((specId) => {
                          const found = specializations.find((s) => s.id === specId);
                          const label = found ? found.name : `Speciality #${specId}`;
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
                            {customSpecialization.trim()} (New)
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
                        <label className="label-tl mb-0">Degree & Institute *</label>
                        <div className="text-sm text-slate-500">Enter your degree and select the medical college / institution from the list</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQualifications([...qualifications, { degree: '', institute: 'Dhaka Medical College (DMC)', customInstitute: '', passing_year: '' }])}
                        className="btn rounded-full border-slate-200 bg-white px-3 text-xs font-semibold text-brand hover:border-brand"
                      >
                        + Add Degree
                      </button>
                    </div>

                    {qualifications.map((q, idx) => (
                      <div key={idx} className="mb-3 rounded-xl bg-slate-100 p-4 ring-1 ring-slate-200">
                        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
                          {/* Degree - input */}
                          <div className="md:col-span-4">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">Degree *</label>
                            <input
                              type="text"
                              className="input-tl py-2 text-xs"
                              placeholder="e.g., MBBS, FCPS, MD, MS"
                              value={q.degree}
                              onChange={(e) => handleQualificationChange(idx, 'degree', e.target.value)}
                              required
                            />
                          </div>

                          {/* Institute - select */}
                          <div className="md:col-span-5">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">Institute *</label>
                            <select
                              className="select-tl py-2 text-xs"
                              value={q.institute}
                              onChange={(e) => handleQualificationChange(idx, 'institute', e.target.value)}
                              required
                            >
                              <option value="">-- Select Institution --</option>
                              {STANDARD_INSTITUTIONS.map((group, gIdx) => (
                                <optgroup key={gIdx} label={group.group}>
                                  {group.items.map((item, iIdx) => (
                                    <option key={iIdx} value={item}>
                                      {item}
                                    </option>
                                  ))}
                                </optgroup>
                              ))}
                              <option value="other">Other Institution (Enter manually)</option>
                            </select>
                          </div>

                          {/* Passing Year - input */}
                          <div className="md:col-span-2">
                            <label className="mb-1 block text-xs font-semibold text-slate-500">Passing Year</label>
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
                                title="Delete"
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
                              placeholder="Enter full name of your medical college or university..."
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
                      &larr; Previous Step
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bmdcNumber) {
                          setError('BMDC registration number is required.');
                          return;
                        }
                        setError(null);
                        setStep(3);
                      }}
                      className="btn-primary w-full sm:w-auto"
                    >
                      Next Step &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PACKAGE SELECTION & PAYMENT */}
              {step === 3 && (
                <div className="animate-fade">
                  <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">3. Select Subscription Package</h5>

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
                              {isFree ? 'Free' : `৳ ${pkg.price}`}
                              <small className="text-base font-normal text-slate-500">/{isFree ? 'lifetime' : 'month'}</small>
                            </div>

                            <p className="mb-3 text-sm text-slate-500">{pkg.description}</p>

                            <ul className="mb-0 list-none text-sm text-slate-600">
                              {pkg.slug === 'starter' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Public profile listing</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Chamber address display</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>Online booking</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>Prescription creator</li>
                                </>
                              )}
                              {pkg.slug === 'standard' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Everything in Starter</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Online serial booking</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Shared serial queue</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Chamber & patient directory</li>
                                  <li className="text-slate-400 line-through"><i className="bi bi-x mr-1 text-red-600"></i>Digital prescription</li>
                                </>
                              )}
                              {pkg.slug === 'premium' && (
                                <>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Everything in Standard</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Digital prescription creator</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Printable A4 prescriptions</li>
                                  <li><i className="bi bi-check mr-1 text-emerald-600"></i>Live queue calling controller</li>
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
                            Select Subscription Duration &amp; Discounts
                          </h6>
                          <small className="text-slate-500">Save more with 3, 6, or 12 month plans</small>
                        </div>
                        {durationMonths > 1 && (
                          <span className="badge-red rounded-full px-2.5 py-1 font-semibold">
                            <i className="bi bi-tag-fill mr-1"></i>
                            {durationMonths === 3
                              ? `${selectedPkgObj?.discount_3_months ?? 5}% discount applied`
                              : durationMonths === 6
                                ? `${selectedPkgObj?.discount_6_months ?? 10}% discount applied`
                                : `${selectedPkgObj?.discount_12_months ?? 20}% discount applied`}
                          </span>
                        )}
                      </div>

                      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                        {[
                          { m: 1, label: '1 Month', badge: null, desc: 'Monthly billing' },
                          { m: 3, label: '3 Months', badge: `${selectedPkgObj?.discount_3_months ?? 5}% OFF`, desc: 'Quarterly plan' },
                          { m: 6, label: '6 Months', badge: `${selectedPkgObj?.discount_6_months ?? 10}% OFF`, desc: 'Half-yearly plan' },
                          { m: 12, label: '12 Months / 1 Year', badge: `${selectedPkgObj?.discount_12_months ?? 20}% OFF`, desc: 'Best value' },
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
                          <h6 className="mb-0 font-bold text-slate-900">Payment Instructions (MFS Payment)</h6>
                        </div>

                        <div className="mb-3 rounded-xl border border-emerald-200 bg-white p-4">
                          <div className="flex flex-wrap items-center gap-3 text-center sm:text-left">
                            <div className="min-w-[120px] flex-1">
                              <small className="block text-slate-500">Selected Duration</small>
                              <strong className="text-slate-900">{durationMonths === 1 ? '1 Month' : durationMonths === 3 ? '3 Months' : durationMonths === 6 ? '6 Months' : '12 Months / 1 Year'}</strong>
                            </div>
                            {dPercent > 0 && (
                              <div className="min-w-[120px] flex-1">
                                <small className="block text-slate-500">Base Price & Discount</small>
                                <span className="mr-1 text-slate-500 line-through">৳ {bTotal}</span>
                                <span className="badge-green">{dPercent}% OFF</span>
                              </div>
                            )}
                            <div className="min-w-[120px] flex-1 sm:text-right">
                              <small className="block text-slate-500">Total Payable</small>
                              <strong className="text-xl font-bold text-emerald-600">৳ {fPrice}</strong>
                            </div>
                          </div>
                        </div>

                        <p className="mb-3 text-sm text-slate-500">
                          Send Money / Payment of <strong>৳ {fPrice}</strong> to any number below:
                          <br />
                          <strong className="text-slate-900">bKash (Merchant): 01700-112233</strong> | <strong className="text-slate-900">Nagad: 01800-445566</strong>
                        </p>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div>
                            <label className="label-tl">Payment Method</label>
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
                            <label className="label-tl">Sender Phone *</label>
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
                            <label className="label-tl">Transaction ID (TrxID) *</label>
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
                      &larr; Previous Step
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary btn-lg w-full sm:w-auto"
                    >
                      {submitting ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="spinner h-4 w-4" role="status"></span>
                          Submitting registration...
                        </span>
                      ) : (
                        'Complete Registration'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="mt-5 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{' '}
              <Link href="/doctor-login" className="font-bold text-brand">
                Doctor Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
