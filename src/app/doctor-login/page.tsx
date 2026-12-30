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
        setError('This account is not a doctor account. Please log in through the general user portal.');
        return;
      }

      router.push('/doctor/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      let msg = err.response?.data?.message;
      if (msg === 'Invalid credentials provided.') {
        msg = 'Invalid email/phone or password.';
      } else if (msg === 'Your account is currently inactive or suspended.') {
        msg = 'Your account is currently inactive or suspended.';
      } else if (err.response?.data?.errors?.login?.[0]) {
        msg = err.response.data.errors.login[0];
      } else if (!msg) {
        msg = 'Login failed. Please check your email/phone and password.';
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
            <span className="badge-green">Doctor Portal</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Doctor Login</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your chambers and digital prescription portal</p>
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
              <label className="label-tl">Email or Mobile Number</label>
              <input
                type="text"
                className="input-tl"
                placeholder="doctor@example.com or 017xxxxxxxx"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                required
              />
            </div>

            <div className="mb-5">
              <div className="mb-1 flex items-center justify-between">
                <label className="label-tl mb-0">Password</label>
                <a href="#" className="text-sm text-brand">Forgot password?</a>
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
                  Logging in...
                </span>
              ) : (
                'Sign In to Portal'
              )}
            </button>
          </form>

          <div className="my-6 border-t border-slate-200" />

          <div className="text-center">
            <p className="mb-0 text-sm text-slate-500">
              Don&apos;t have a portal account yet?{' '}
              <Link href="/doctor-register" className="font-bold text-brand">
                Register as a Doctor
              </Link>
            </p>
          </div>
        </div>

        {/* Support helpline */}
        <div className="mt-5 text-center">
          <span className="text-sm text-slate-500">Support hotline: </span>
          <strong className="text-sm text-slate-900">09610-010616</strong>
        </div>
      </div>
    </div>
  );
}
