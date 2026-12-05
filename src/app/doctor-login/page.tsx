"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doctorAuthApi } from '@/lib/api';

export default function DoctorLoginPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const loginVal = emailOrPhone.trim();
      const isEmail = loginVal.includes('@');
      const payload = {
        login: loginVal,
        ...(isEmail ? { email: loginVal } : { phone: loginVal }),
        password,
      };

      const res = await doctorAuthApi.login(payload);
      const user = res?.data?.user;
      const roles = Array.isArray(user?.roles) ? user.roles : [];
      const isDoctor = user?.user_type === 'doctor' || roles.includes('doctor');

      if (user && !isDoctor) {
        doctorAuthApi.logout();
        setError('এই অ্যাকাউন্টটি ডাক্তার অ্যাকাউন্ট নয়। সাধারণ ব্যবহারকারী পোর্টালে লগইন করুন।');
        return;
      }

      router.push('/doctor/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      let msg = err.response?.data?.message;
      if (msg === 'Invalid credentials provided.') {
        msg = 'ভুল ইমেইল/ফোন অথবা পাসওয়ার্ড প্রদান করা হয়েছে।';
      } else if (msg === 'Your account is currently inactive or suspended.') {
        msg = 'আপনার অ্যাকাউন্টটি নিষ্ক্রিয় বা স্থগিত অবস্থায় রয়েছে।';
      } else if (err.response?.data?.errors?.login?.[0]) {
        msg = err.response.data.errors.login[0];
      } else if (!msg) {
        msg = 'লগইন ব্যর্থ হয়েছে। আপনার ইমেইল/ফোন ও পাসওয়ার্ড চেক করুন।';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        {/* Logo / Header */}
        <div className="mb-6 text-center">
          <Link href="/" className="mb-3 inline-flex flex-col items-center">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="mb-2 h-[52px] w-auto rounded-xl object-contain shadow-sm"
            />
            <span className="badge-green">ডাক্তার পোর্টাল</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">ডাক্তার লগইন</h1>
          <p className="mt-1 text-sm text-slate-500">আপনার চেম্বার ও ডিজিটাল প্রেসক্রিপশন পোর্টাল পরিচালনা করুন</p>
        </div>

        {/* Login Card */}
        <div className="card-tl border-0 bg-white p-5 sm:p-7">
          {error && (
            <div className="alert-danger mb-4 flex items-center gap-2">
              <i className="bi bi-exclamation-triangle-fill shrink-0"></i>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="label-tl">ইমেইল অথবা মোবাইল নম্বর</label>
              <input
                type="text"
                className="input-tl"
                placeholder="doctor@example.com অথবা 017xxxxxxxx"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                required
              />
            </div>

            <div className="mb-5">
              <div className="mb-1 flex items-center justify-between">
                <label className="label-tl mb-0">পাসওয়ার্ড</label>
                <a href="#" className="text-sm text-brand">পাসওয়ার্ড ভুলে গেছেন?</a>
              </div>
              <input
                type="password"
                className="input-tl"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-lg w-full"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="spinner h-4 w-4" role="status"></span>
                  লগইন হচ্ছে...
                </span>
              ) : (
                'পোর্টাল প্রবেশ করুন'
              )}
            </button>
          </form>

          <div className="my-6 border-t border-slate-200" />

          <div className="text-center">
            <p className="mb-0 text-sm text-slate-500">
              এখনও পোর্টাল একাউন্ট নেই?{' '}
              <Link href="/doctor-register" className="font-bold text-brand">
                নতুন ডাক্তার নিবন্ধন করুন
              </Link>
            </p>
          </div>
        </div>

        {/* Support helpline */}
        <div className="mt-5 text-center">
          <span className="text-sm text-slate-500">সহায়তার জন্য হটলাইন: </span>
          <strong className="text-sm text-slate-900">০৯৬১০-০১০৬১৬</strong>
        </div>
      </div>
    </div>
  );
}
