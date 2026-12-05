"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { userAuthApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

export default function UserRegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    password_confirmation: '',
    agreeTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    const cleanPhone = formData.phone.trim().replace(/^(?:\+88|88)/, '');
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setError('অনুগ্রহ করে সঠিক ১১ ডিজিটের বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 01712345678)।');
      return;
    }

    if (formData.password.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setError('পাসওয়ার্ড দুটি মিলছে না। অনুগ্রহ করে যাচাই করুন।');
      return;
    }

    if (!formData.agreeTerms) {
      setError('সহযোগীর সেবা ব্যবহারের শর্তাবলীতে সম্মতি প্রদান করুন।');
      return;
    }

    setLoading(true);

    try {
      const res = await userAuthApi.register({
        name: formData.name.trim(),
        phone: cleanPhone,
        email: formData.email.trim() || undefined,
        password: formData.password,
      });

      const user = res.data?.user;
      if (user) {
        setUser(user);
      }

      router.push('/dashboard');
    } catch (err: any) {
      console.error('Registration error:', err);
      const errors = err.response?.data?.errors;
      let msg = err.response?.data?.message || 'রেজিস্ট্রেশন সম্পন্ন করা সম্ভব হয়নি।';
      if (errors) {
        const firstErrorKey = Object.keys(errors)[0];
        if (firstErrorKey && errors[firstErrorKey]?.[0]) {
          msg = errors[firstErrorKey][0];
        }
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        {/* Header / Logo */}
        <div className="mb-6 text-center">
          <Link href="/" className="mb-2 inline-flex flex-col items-center">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="mb-2 h-12 w-auto rounded-xl object-contain shadow-sm"
            />
            <span className="badge-green">নতুন নাগরিক নিবন্ধন</span>
          </Link>
          <h1 className="mt-2 mb-1 text-2xl font-bold text-slate-900">অ্যাকাউন্ট তৈরি করুন</h1>
          <p className="mb-0 text-sm text-slate-500">
            সহযোগীর ডিজিটাল নাগরিক নেটওয়ার্কে বিনামূল্যে আপনার অ্যাকাউন্ট খুলুন
          </p>
        </div>

        {/* Registration Card */}
        <div className="card-tl border-0 bg-white p-5 sm:p-7">
          {error && (
            <div className="alert-danger mb-4 flex items-center gap-2">
              <span className="material-symbols-rounded text-[20px] text-red-600">error</span>
              <div className="font-medium">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="mb-4">
              <label className="label-tl">
                আপনার পূর্ণ নাম <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
                  <span className="material-symbols-rounded text-[18px]">badge</span>
                </span>
                <input
                  type="text"
                  name="name"
                  className="input-tl pl-10"
                  placeholder="আপনার নাম লিখুন"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Mobile Phone */}
            <div className="mb-4">
              <label className="label-tl">
                মোবাইল নম্বর <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
                  <span className="material-symbols-rounded text-[18px]">phone_iphone</span>
                </span>
                <input
                  type="tel"
                  name="phone"
                  className="input-tl pl-10"
                  placeholder="017xxxxxxxx"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mt-1 text-xs text-slate-500">
                এই নম্বরে অ্যাপয়েন্টমেন্ট কনফার্মেশন ও ওটিপি পাঠানো হবে
              </div>
            </div>

            {/* Optional Email */}
            <div className="mb-4">
              <label className="label-tl">
                ইমেইল ঠিকানা <span className="font-normal text-slate-500">(ঐচ্ছিক)</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
                  <span className="material-symbols-rounded text-[18px]">mail</span>
                </span>
                <input
                  type="email"
                  name="email"
                  className="input-tl pl-10"
                  placeholder="example@mail.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-tl">
                  পাসওয়ার্ড <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="input-tl pr-11"
                    placeholder="কমপক্ষে ৬ অক্ষর"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className="absolute right-0 top-0 flex h-full w-11 items-center justify-center text-slate-400 transition hover:text-slate-600"
                  >
                    <span className="material-symbols-rounded text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="label-tl">
                  পাসওয়ার্ড নিশ্চিত করুন <span className="text-red-600">*</span>
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password_confirmation"
                  className="input-tl"
                  placeholder="পুনরায় লিখুন"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="mb-6 flex items-start gap-2">
              <input
                className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
                type="checkbox"
                id="agreeTerms"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
              />
              <label className="text-sm text-slate-500" htmlFor="agreeTerms">
                আমি সহযোগীর{' '}
                <Link href="/terms" className="font-medium text-brand">
                  শর্তাবলী
                </Link>{' '}
                ও{' '}
                <Link href="/privacy" className="font-medium text-brand">
                  গোপনীয়তা নীতি
                </Link>{' '}
                মেনে নিচ্ছি
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-lg w-full"
            >
              {loading ? (
                <>
                  <span className="spinner h-5 w-5" role="status" aria-hidden="true" />
                  <span>অ্যাকাউন্ট তৈরি হচ্ছে...</span>
                </>
              ) : (
                <>
                  <span>রেজিস্ট্রেশন সম্পন্ন করুন</span>
                  <span className="material-symbols-rounded text-[20px]">check_circle</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-4 text-center">
            <p className="mb-0 text-sm text-slate-500">
              ইতিমধ্যে অ্যাকাউন্ট আছে?{' '}
              <Link href="/auth/login" className="font-bold text-brand">
                লগইন করুন
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-brand">
            <span className="material-symbols-rounded text-[16px]">arrow_back</span>
            মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
