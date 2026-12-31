"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { forgotPasswordApi } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await forgotPasswordApi.sendResetLink(phoneOrEmail.trim());
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Unable to send reset link. Please enter a valid email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="mb-2 inline-flex flex-col items-center">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="mb-2 h-12 w-auto rounded-xl object-contain shadow-sm"
            />
          </Link>
          <h1 className="mt-2 mb-1 text-2xl font-bold text-slate-900">Password Recovery</h1>
          <p className="mb-0 text-sm text-slate-500">
            Reset your password using your registered mobile number or email
          </p>
        </div>

        <div className="card-tl border-0 bg-white p-5 sm:p-7">
          {submitted ? (
            <div className="py-3 text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <span className="material-symbols-rounded text-[32px]">mark_email_read</span>
              </div>
              <h5 className="mb-2 text-lg font-bold text-slate-900">Verification Link/OTP Sent</h5>
              <p className="mb-5 text-sm text-slate-500">
                Password reset instructions have been sent to <strong>{phoneOrEmail}</strong>.
              </p>
              <Link
                href="/auth/login"
                className="btn-primary rounded-full px-5"
              >
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label className="label-tl">
                  Mobile Number or Email <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
                    <span className="material-symbols-rounded text-[18px]">phone_iphone</span>
                  </span>
                  <input
                    type="text"
                    className="input-tl pl-10"
                    placeholder="017xxxxxxxx or user@example.com"
                    value={phoneOrEmail}
                    onChange={(e) => setPhoneOrEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary btn-lg w-full"
              >
                {loading ? (
                  <>
                    <span className="spinner h-5 w-5" role="status" aria-hidden="true" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>Send Reset Instructions</span>
                    <span className="material-symbols-rounded text-[20px]">send</span>
                  </>
                )}
              </button>

              <div className="mt-5 border-t border-slate-200 pt-4 text-center">
                <Link href="/auth/login" className="text-sm font-semibold text-slate-500 transition hover:text-brand">
                  ← Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
