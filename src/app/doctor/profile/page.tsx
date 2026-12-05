"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Skeleton } from '@/components/common/Skeleton';
import { doctorAuthApi, doctorApi } from '@/lib/api';
import { 
  STANDARD_DESIGNATIONS, 
  STANDARD_DEPARTMENTS, 
  STANDARD_INSTITUTIONS 
} from '@/lib/doctorConstants';

export default function DoctorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [specializations, setSpecializations] = useState<any[]>([]);

  // Form Fields
  const [name, setName] = useState('');
  const [gender, setGender] = useState('male');
  const [experienceYears, setExperienceYears] = useState('5');
  const [designation, setDesignation] = useState('Consultant');
  const [customDesignation, setCustomDesignation] = useState('');
  const [department, setDepartment] = useState('Cardiology');
  const [customDepartment, setCustomDepartment] = useState('');
  const [specialitySelect, setSpecialitySelect] = useState<string>('');
  const [customSpecialization, setCustomSpecialization] = useState('');
  const [showCustomSpecialization, setShowCustomSpecialization] = useState(false);
  const [bio, setBio] = useState('');
  const [selectedSpecializations, setSelectedSpecializations] = useState<number[]>([]);
  const [qualifications, setQualifications] = useState<Array<{ degree: string; institute: string; customInstitute?: string; passing_year: string }>>([]);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [doc, specs] = await Promise.all([
        doctorAuthApi.getProfile(),
        doctorApi.getSpecializations(),
      ]);

      setProfile(doc);
      setSpecializations(specs || []);

      if (doc) {
        setName(doc.user?.name || '');
        setGender(doc.gender || 'male');
        setExperienceYears(String(doc.experience_years || 0));
        setDesignation(doc.designation || 'Consultant');
        setDepartment(doc.department || 'Cardiology');
        setBio(doc.bio || '');
        setSelectedSpecializations(doc.specializations?.map((s: any) => s.id) || []);
        setQualifications(
          doc.qualifications && doc.qualifications.length > 0
            ? doc.qualifications.map((q: any) => ({
                degree: q.degree,
                institute: q.institute || q.institution,
                customInstitute: '',
                passing_year: q.passing_year || '',
              }))
            : [{ degree: 'MBBS', institute: 'Dhaka Medical College (DMC)', customInstitute: '', passing_year: '' }]
        );
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSaving(true);

    try {
      const finalDesignation = designation === 'other' ? (customDesignation || 'Medical Specialist') : designation;
      const finalDepartment = department === 'other' ? (customDepartment || '') : department;

      await doctorAuthApi.updateProfile({
        name,
        gender,
        experience_years: Number(experienceYears),
        designation: finalDesignation,
        department: finalDepartment,
        custom_specialization: customSpecialization.trim() || undefined,
        bio,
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
      });

      setMessage('প্রোফাইল তথ্য সফলভাবে আপডেট করা হয়েছে!');
      setTimeout(() => setMessage(null), 3000);
      loadData();
    } catch (err: any) {
      console.error('Update profile error:', err);
      setError(err.response?.data?.message || 'প্রোফাইল আপডেট ব্যর্থ হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="space-y-4">
        <div className="card-tl mb-6 p-6">
          <Skeleton width="40%" height="26px" className="mb-2" />
          <Skeleton width="60%" height="14px" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-tl p-6">
            <Skeleton width="50%" height="20px" className="mb-6" />
            <div className="flex flex-col gap-4">
              <Skeleton height="38px" borderRadius="8px" />
              <Skeleton height="38px" borderRadius="8px" />
              <Skeleton height="38px" borderRadius="8px" />
              <Skeleton height="38px" borderRadius="8px" />
            </div>
          </div>
          <div className="card-tl p-6">
            <Skeleton width="50%" height="20px" className="mb-6" />
            <div className="flex flex-col gap-4">
              <Skeleton height="38px" borderRadius="8px" />
              <Skeleton height="38px" borderRadius="8px" />
              <Skeleton height="60px" borderRadius="8px" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card-tl mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900">ডাক্তার প্রোফাইল সেটিংস</h1>
          <p className="mb-0 text-sm text-slate-500">পাবলিক ডিরেক্টরিতে প্রদর্শিত আপনার পরিচিতি, ডিগ্রি ও বিশেষায়িত বিভাগসমূহ</p>
        </div>

        <Link
          href={`/doctor/${profile.slug}`}
          target="_blank"
          className="btn-sm btn-outline-success rounded-full px-3 font-semibold"
        >
          <i className="bi bi-box-arrow-up-right"></i>
          <span>পাবলিক ভিউ দেখুন</span>
        </Link>
      </div>

      {message && (
        <div className="alert-success mb-4 flex items-center gap-2 px-3 py-2 text-sm">
          <i className="bi bi-check-circle-fill"></i>
          <div>{message}</div>
        </div>
      )}

      {error && (
        <div className="alert-danger mb-4 px-3 py-2 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* BASIC INFORMATION */}
          <div>
            <div className="card-tl h-full p-6">
              <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">মৌলিক পরিচিতি</h5>

              <div className="mb-4">
                <label className="label-tl">পুরো নাম *</label>
                <input
                  type="text"
                  className="input-tl"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                <div>
                  <label className="label-tl">ইমেইল (লগইন আইডি)</label>
                  <input
                    type="text"
                    className="input-tl bg-slate-100"
                    value={profile.user?.email || ''}
                    disabled
                  />
                  <div className="mt-1 text-sm text-slate-500">ইমেইল পরিবর্তন করতে সাপোর্টে যোগাযোগ করুন</div>
                </div>

                <div>
                  <label className="label-tl">মোবাইল নম্বর</label>
                  <input
                    type="text"
                    className="input-tl bg-slate-100"
                    value={profile.user?.phone || ''}
                    disabled
                  />
                </div>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                <div>
                  <label className="label-tl">BMDC নম্বর (অপরিবর্তনযোগ্য)</label>
                  <input
                    type="text"
                    className="input-tl bg-slate-100 font-mono font-bold"
                    value={profile.bmdc_number}
                    disabled
                  />
                </div>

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
              </div>

              <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-2">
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
                  <label className="label-tl">পদবী / পদমর্যাদা (Designation) *</label>
                  <select
                    className="select-tl"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                  >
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
                      placeholder="আপনার পদবী লিখুন..."
                      value={customDesignation}
                      onChange={(e) => setCustomDesignation(e.target.value)}
                    />
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label className="label-tl">বিভাগ (Department) *</label>
                <select
                  className="select-tl"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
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
                    placeholder="আপনার বিভাগের নাম লিখুন..."
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                  />
                )}
              </div>

              <div className="mb-0">
                <label className="label-tl">সংক্ষিপ্ত পরিচিতি (Bio)</label>
                <textarea
                  className="input-tl"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                ></textarea>
              </div>
            </div>
          </div>

          {/* SPECIALIZATIONS & DEGREES */}
          <div>
            <div className="card-tl h-full p-6">
              <h5 className="mb-4 border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">বিশেষজ্ঞ বিভাগ ও ডিগ্রি</h5>

              {/* Specializations (Select + Custom Input + Selected Pills) */}
              <div className="mb-6">
                <div className="mb-1 flex items-center justify-between">
                  <label className="label-tl mb-0">বিশেষজ্ঞ বিভাগ (Speciality):</label>
                  <button
                    type="button"
                    onClick={() => setShowCustomSpecialization(!showCustomSpecialization)}
                    className="cursor-pointer text-sm font-semibold text-emerald-600 hover:underline"
                  >
                    <i className="bi bi-plus-circle mr-1"></i>
                    {showCustomSpecialization ? 'কাস্টম ইনপুট বন্ধ করুন' : '+ নতুন স্পেশালিটি'}
                  </button>
                </div>

                <select
                  className="select-tl mb-2"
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
                  <option value="">-- বিভাগ সিলেক্ট করুন --</option>
                  {specializations
                    .filter((spec) => spec && spec.name && spec.name.trim().length > 0)
                    .map((spec) => (
                      <option key={spec.id} value={spec.id}>
                        {spec.name} {spec.bn_name ? `(${spec.bn_name})` : ''}
                      </option>
                    ))}
                  <option value="other">✍️ তালিকার বাইরে নতুন স্পেশালিটি (Not in list)</option>
                </select>

                {showCustomSpecialization && (
                  <div className="mb-2 rounded-xl border border-slate-200 bg-slate-100 p-4">
                    <label className="label-tl mb-1">
                      <i className="bi bi-pencil-square mr-1 text-emerald-600"></i>
                      তালিকার বাইরে আপনার বিশেষজ্ঞ বিষয়ের নাম:
                    </label>
                    <input
                      type="text"
                      className="input-tl py-2 text-[0.85rem] bg-white"
                      placeholder="যেমন: Pediatric Cardiology, Interventional Radiology..."
                      value={customSpecialization}
                      onChange={(e) => setCustomSpecialization(e.target.value)}
                    />
                  </div>
                )}

                {/* Selected Speciality Pills */}
                {(selectedSpecializations.length > 0 || customSpecialization.trim()) && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 p-2.5">
                    <span className="mr-1 text-[0.78rem] font-semibold text-slate-500">
                      নির্বাচিত:
                    </span>
                    {selectedSpecializations.map((specId) => {
                      const found = specializations.find((s) => s.id === specId);
                      const label = found ? (found.name || found.bn_name) : `Speciality #${specId}`;
                      return (
                        <span
                          key={specId}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[0.8rem] font-semibold text-white"
                        >
                          <i className="bi bi-check-circle-fill text-[0.75rem]"></i>
                          {label}
                          <button
                            type="button"
                            onClick={() => toggleSpecialization(specId)}
                            className="ml-1 cursor-pointer text-[0.85rem] leading-none text-white/80 hover:text-white"
                            aria-label="Remove"
                          >
                            &times;
                          </button>
                        </span>
                      );
                    })}

                    {customSpecialization.trim() && (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-brand-soft px-3 py-1.5 text-[0.8rem] font-semibold text-brand"
                      >
                        <i className="bi bi-plus-circle-fill text-[0.75rem] text-emerald-600"></i>
                        {customSpecialization.trim()} (নতুন)
                        <button
                          type="button"
                          onClick={() => setCustomSpecialization('')}
                          className="ml-1 cursor-pointer text-[0.85rem] leading-none text-brand/70 hover:text-brand"
                          aria-label="Remove"
                        >
                          &times;
                        </button>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Qualifications Repeater with Select Institution */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="label-tl mb-0">ডিগ্রি ও শিক্ষা প্রতিষ্ঠান:</label>
                  <button
                    type="button"
                    onClick={() => setQualifications([...qualifications, { degree: '', institute: 'Dhaka Medical College (DMC)', customInstitute: '', passing_year: '' }])}
                    className="btn-sm btn-outline-success rounded-full px-2.5 py-0.5"
                  >
                    + ডিগ্রি যোগ করুন
                  </button>
                </div>

                {qualifications.map((q, idx) => (
                  <div key={idx} className="mb-2 rounded-xl border border-slate-200 bg-slate-100 p-2">
                    <div className="grid grid-cols-2 items-center gap-2 md:grid-cols-12">
                      <div className="col-span-2 md:col-span-4">
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem]"
                          placeholder="ডিগ্রি (যেমন: MBBS)"
                          value={q.degree}
                          onChange={(e) => handleQualificationChange(idx, 'degree', e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-span-2 md:col-span-5">
                        <select
                          className="select-tl py-2 text-[0.85rem]"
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
                          <option value="other">✍️ অন্যান্য (নিজে লিখুন)</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem]"
                          placeholder="পাসের সাল"
                          value={q.passing_year}
                          onChange={(e) => handleQualificationChange(idx, 'passing_year', e.target.value)}
                        />
                      </div>
                      <div className="col-span-2 flex items-center justify-end md:col-span-1">
                        {qualifications.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveQualification(idx)}
                            className="cursor-pointer p-0 text-red-600 hover:text-red-700"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>
                    </div>
                    {q.institute === 'other' && (
                      <div className="mt-2 border-t border-slate-200 pt-2">
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem] bg-white"
                          placeholder="মেডিকেল কলেজের পূর্ণ নাম লিখুন..."
                          value={q.customInstitute || ''}
                          onChange={(e) => handleQualificationChange(idx, 'customInstitute', e.target.value)}
                          required
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SUBMIT */}
        <div className="card-tl p-4 text-right">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full px-8 sm:w-auto"
          >
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'প্রোফাইল পরিবর্তন সংরক্ষণ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
