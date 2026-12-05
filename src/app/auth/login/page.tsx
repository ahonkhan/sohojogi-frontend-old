"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { userAuthApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setUser = useAuthStore((s) => s.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const trimmedLogin = login.trim();
      const res = await userAuthApi.login({ login: trimmedLogin, password });
      
      const user = res.data?.user;
      if (user) {
        setUser(user);
      }

      // Check user role: If doctor, send to doctor portal, else to citizen dashboard or redirectUrl
      if (user?.user_type === 'doctor' || user?.roles?.includes('doctor')) {
        router.push('/doctor/dashboard');
      } else {
        router.push(redirectUrl);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? 'মোবাইল নম্বর/ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।'
          : 'লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-tl border-0 bg-white p-5 sm:p-7">
      {error && (
        <div className="alert-danger mb-4 flex items-center gap-2">
          <span className="material-symbols-rounded text-[20px] text-red-600">error</span>
          <div className="font-medium">{error}</div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="label-tl">
            মোবাইল নম্বর অথবা ইমেইল <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
              <span className="material-symbols-rounded text-[18px]">person</span>
            </span>
            <input
              type="text"
              className="input-tl pl-10"
              placeholder="017xxxxxxxx অথবা user@example.com"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="mt-1 text-xs text-slate-500">
            রেজিস্ট্রেশনের সময় ব্যবহৃত ১১ ডিজিটের মোবাইল নম্বর অথবা ইমেইল দিন
          </div>
        </div>

        <div className="mb-4">
          <label className="label-tl">
            পাসওয়ার্ড <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
              <span className="material-symbols-rounded text-[18px]">lock</span>
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              className="input-tl pl-10 pr-11"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              className="h-4 w-4 accent-emerald-600"
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label className="text-sm text-slate-500" htmlFor="rememberMe">
              আমাকে মনে রাখুন
            </label>
          </div>
          <Link
            href="/auth/forgot-password"
            className="text-sm font-semibold text-brand"
          >
            পাসওয়ার্ড ভুলে গেছেন?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary btn-lg w-full"
        >
          {loading ? (
            <>
              <span className="spinner h-5 w-5" role="status" aria-hidden="true" />
              <span>যাচাই করা হচ্ছে...</span>
            </>
          ) : (
            <>
              <span>লগইন করুন</span>
              <span className="material-symbols-rounded text-[20px]">arrow_forward</span>
            </>
          )}
        </button>
      </form>

      <div className="relative my-6">
        <div className="border-t border-slate-200" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-sm font-medium text-slate-500">
          অথবা
        </span>
      </div>

      <div className="text-center">
        <p className="mb-3 text-sm text-slate-500">
          নতুন ব্যবহারকারী?{' '}
          <Link href="/auth/register" className="font-bold text-brand">
            নতুন অ্যাকাউন্ট তৈরি করুন
          </Link>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl bg-slate-100 p-3 text-center ring-1 ring-slate-200 sm:justify-around">
          <Link
            href="/doctor-login"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition hover:text-brand"
          >
            <span className="material-symbols-rounded text-[18px] text-blue-600">stethoscope</span>
            ডাক্তার লগইন
          </Link>
          <span className="hidden text-slate-300 sm:inline">|</span>
          <Link
            href="/esheba/tutor/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition hover:text-brand"
          >
            <span className="material-symbols-rounded text-[18px] text-emerald-600">school</span>
            টিউটর লগইন
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function UserLoginPage() {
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
            <span className="badge-green">নাগরিক ও সেবাগ্রহীতা পোর্টাল</span>
          </Link>
          <h1 className="mt-2 mb-1 text-2xl font-bold text-slate-900">অ্যাকাউন্টে লগইন</h1>
          <p className="mb-0 text-sm text-slate-500">
            ডাক্তার অ্যাপয়েন্টমেন্ট, ল্যাব টেস্ট, সিসিটিভি ও হেলথ কার্ড সেবা সহজে ট্র্যাক করুন
          </p>
        </div>

        <Suspense fallback={<div className="py-12 text-center">লোড হচ্ছে...</div>}>
          <LoginForm />
        </Suspense>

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
