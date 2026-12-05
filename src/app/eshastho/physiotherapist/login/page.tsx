"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function PhysiotherapistLoginPage() {
  const router = useRouter();

  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      setSubmitting(true);
      const res = await api.post('/auth/login', {
        login: phoneOrEmail,
        password,
      });

      if (res.data?.token) {
        localStorage.setItem('sohojogi_token', res.data.token);
      }
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid credentials. Please check and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center bg-slate-100 py-12">
      <div className="mx-auto w-full max-w-[480px] px-4 sm:px-5">
        <div className="rounded-2xl border-0 bg-white p-4 shadow-sm sm:p-6 md:p-12">
          <div className="mb-3 text-center">
            <div className="inline-flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
              <span className="material-symbols-rounded text-[32px]">
                directions_walk
              </span>
            </div>
          </div>

          <h3 className="mb-1 text-center text-2xl font-bold text-slate-900">ফিজিওথেরাপিস্ট লগইন</h3>
          <p className="mb-6 text-center text-sm text-slate-500">
            আপনার ফিজিওথেরাপিস্ট অ্যাকাউন্টে লগইন করুন
          </p>

          {error && (
            <div className="alert-danger mb-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm">
              <i className="bi bi-exclamation-circle-fill"></i>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">ফোন নম্বর বা ইমেইল</label>
              <input
                type="text"
                className="input-tl py-2"
                placeholder="01XXXXXXXXX বা email@example.com"
                value={phoneOrEmail}
                onChange={(e) => setPhoneOrEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <div className="flex justify-between">
                <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">পাসওয়ার্ড</label>
              </div>
              <input
                type="password"
                className="input-tl py-2"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-accent w-full rounded-xl py-2.5 font-bold text-white shadow-sm transition-all duration-200"
            >
              {submitting ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="mb-0 text-sm text-slate-500">
              নতুন ফিজিওথেরাপিস্ট?{' '}
              <Link href="/eshastho/physiotherapist/join" className="font-semibold text-blue-600 no-underline">
                রেজিস্ট্রেশন করুন
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
