"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { useRouter } from 'next/navigation';
import { caregiverApi, locationApi } from '@/lib/api';

export default function CaregiverJoinPage() {
  const router = useRouter();

  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [qualification, setQualification] = useState('');
  const [speciality, setSpeciality] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Working Hours & Schedule state
  const [availableShifts, setAvailableShifts] = useState<string[]>(['12_hours_day', '24_hours']);
  const [workStartTime, setWorkStartTime] = useState('08:00');
  const [workEndTime, setWorkEndTime] = useState('20:00');
  const [availableDays, setAvailableDays] = useState<string[]>([
    'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDistricts() {
      try {
        const d = await locationApi.getDistricts();
        setDistricts(d || []);
      } catch (err) {
        console.error('Error loading districts:', err);
      }
    }
    loadDistricts();
  }, []);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');

    if (dId) {
      try {
        const u = await locationApi.getUpazilas(Number(dId));
        setUpazilas(u || []);
      } catch (err) {
        console.error('Error loading upazilas:', err);
        setUpazilas([]);
      }
    } else {
      setUpazilas([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !email || !phone || !password || !qualification || !experienceYears || !districtId || !upazilaId) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('password', password);
      formData.append('qualification', qualification);
      if (speciality) formData.append('speciality', speciality);
      formData.append('experience_years', experienceYears);
      formData.append('district_id', districtId);
      formData.append('upazila_id', upazilaId);
      formData.append('work_start_time', workStartTime);
      formData.append('work_end_time', workEndTime);
      availableShifts.forEach((s) => formData.append('available_shifts[]', s));
      availableDays.forEach((d) => formData.append('available_days[]', d));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await caregiverApi.register(formData);
      setSuccess(true);
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || 'Failed to submit application. Please check your data and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center bg-slate-100 py-12">
        <div className="mx-auto w-full max-w-[650px] px-4 sm:px-5">
          <div className="rounded-2xl border-0 bg-white p-6 text-center shadow-sm sm:p-12">
            <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-[#ecfdf5] text-[#10b981]">
              <i className="bi bi-check-circle-fill text-4xl"></i>
            </div>
            <h3 className="mb-2 text-2xl font-bold text-slate-900">Application Submitted!</h3>
            <p className="mb-6 text-slate-500">
              Thank you, <strong>{name}</strong>! Your registration as a caregiver has been received. Our team will verify your credentials and activate your profile.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/eshastho/caregivers" className="btn-outline rounded-full px-6 py-2">
                View All Caregivers
              </Link>
              <Link href="/" className="btn-primary rounded-full px-6 py-2">
                Go to Homepage
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="mx-auto w-full max-w-[680px] px-4 sm:px-5">
        <div className="rounded-2xl border-0 bg-white p-4 shadow-sm sm:p-6 md:p-12">
          {/* Top Icon (Hands holding heart icon matching Screenshot 3) */}
          <div className="mb-3 text-center">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
              <span className="material-symbols-rounded text-[36px]">
                volunteer_activism
              </span>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="mb-6 text-center">
            <h2 className="mb-1 text-2xl font-bold tracking-[-0.5px] text-slate-900 sm:text-3xl">
              Register as a Caregiver
            </h2>
            <p className="mb-0 text-sm text-slate-500">
              Join our platform to offer nursing and caregiving services
            </p>
          </div>

          {error && (
            <div className="alert-danger mb-4 flex items-center gap-2 rounded-xl py-2.5 text-sm">
              <i className="bi bi-exclamation-circle-fill text-lg"></i>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Row 1: Full Name & Email Address */}
            <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Full Name *</label>
                <input
                  type="text"
                  className="input-tl py-2"
                  placeholder="e.g. Rebeka Sultana"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Email Address *</label>
                <input
                  type="email"
                  className="input-tl py-2"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Row 2: Phone Number & Password */}
            <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Phone Number *</label>
                <input
                  type="text"
                  className="input-tl py-2"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Password *</label>
                <input
                  type="password"
                  className="input-tl py-2"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Row 3: Qualification & Speciality (Optional) */}
            <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Qualification *</label>
                <input
                  type="text"
                  className="input-tl py-2"
                  placeholder="e.g. Diploma in Nursing"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Speciality (Optional)</label>
                <input
                  type="text"
                  className="input-tl py-2"
                  placeholder="e.g. Elderly Care"
                  value={speciality}
                  onChange={(e) => setSpeciality(e.target.value)}
                />
              </div>
            </div>

            {/* Row 4: Experience (Years) */}
            <div className="mb-3">
              <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Experience (Years) *</label>
              <input
                type="number"
                min="0"
                max="60"
                className="input-tl py-2"
                placeholder="e.g. 5"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                required
              />
            </div>

            {/* Row 5: District & Upazila */}
            <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">District *</label>
                <SearchableSelect
                  options={districts.map((d: any) => ({
                    value: d.id,
                    label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                  }))}
                  value={districtId}
                  onChange={handleDistrictChange}
                  placeholder="Select District"
                  searchPlaceholder="Search district..."
                />
              </div>
              <div>
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Upazila *</label>
                <SearchableSelect
                  options={upazilas.map((u: any) => ({
                    value: u.id,
                    label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                  }))}
                  value={upazilaId}
                  onChange={(val) => setUpazilaId(val)}
                  disabled={!districtId}
                  placeholder="Select Upazila"
                  searchPlaceholder="Search upazila..."
                />
              </div>
            </div>

            {/* Working Hours & Shift Selection */}
            <div className="mb-3 rounded-xl border border-slate-200 bg-slate-100 p-3.5">
              <h6 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <span className="material-symbols-rounded text-[18px] text-blue-600">schedule</span>
                কাজের সময়সূচী ও শিফট (Working Hours &amp; Shifts) *
              </h6>
              <div className="mb-2.5">
                <label className="mb-1 block text-sm font-semibold text-slate-500">কাজের শিফট নির্বাচন করুন:</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: '12_hours_day', label: '১২ ঘণ্টা (দিন: সকাল ৮টা - রাত ৮টা)' },
                    { id: '12_hours_night', label: '১২ ঘণ্টা (রাত: রাত ৮টা - সকাল ৮টা)' },
                    { id: '24_hours', label: '২৪ ঘণ্টা (ফুল ডে / লিভ-ইন)' },
                  ].map((s) => (
                    <label key={s.id} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${availableShifts.includes(s.id) ? 'border-transparent bg-brand text-white' : 'border-slate-200 bg-white text-slate-900'}`}>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={availableShifts.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setAvailableShifts([...availableShifts, s.id]);
                          } else {
                            setAvailableShifts(availableShifts.filter((x) => x !== s.id));
                          }
                        }}
                      />
                      <i className={`bi ${availableShifts.includes(s.id) ? 'bi-check-circle-fill' : 'bi-circle'} mr-1`}></i>
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-2 grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-500">কাজের শুরুর সময়</label>
                  <input
                    type="time"
                    className="input-tl py-1.5 text-xs"
                    value={workStartTime}
                    onChange={(e) => setWorkStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-500">কাজের শেষ সময়</label>
                  <input
                    type="time"
                    className="input-tl py-1.5 text-xs"
                    value={workEndTime}
                    onChange={(e) => setWorkEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-500">সাপ্তাহিক কর্মদিবস:</label>
                <div className="flex flex-wrap gap-1">
                  {['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                    <button
                      type="button"
                      key={day}
                      onClick={() => {
                        if (availableDays.includes(day)) {
                          setAvailableDays(availableDays.filter((d) => d !== day));
                        } else {
                          setAvailableDays([...availableDays, day]);
                        }
                      }}
                      className={`cursor-pointer rounded-lg px-2 py-0.5 text-xs font-semibold transition-all duration-200 ${availableDays.includes(day) ? 'border border-transparent bg-emerald-600 text-white' : 'border border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 6: Profile Photo (Optional) */}
            <div className="mb-4">
              <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Profile Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                className="input-tl py-2 file:mr-2 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setImageFile(e.target.files[0]);
                  }
                }}
              />
            </div>

            {/* Already registered link */}
            <div className="mb-4">
              <Link
                href="/eshastho/caregiver/login"
                className="text-sm font-semibold text-[#2563eb] no-underline"
              >
                Already registered? Login Here
              </Link>
            </div>

            {/* Submit Application Button (Solid Orange full-width matching Screenshot 3) */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-accent w-full rounded-xl py-3 text-base font-bold shadow-sm transition-all duration-200"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="spinner h-4 w-4" role="status"></span>
                  Submitting Application...
                </span>
              ) : (
                'Submit Application'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
