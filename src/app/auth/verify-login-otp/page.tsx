"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function VerifyLoginOtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOtpChange = (val: string, index: number) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (val && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 4) {
      setError('অনুগ্রহ করে ৪ ডিজিটের ওটিপি কোড সম্পূর্ণ লিখুন।');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/dashboard');
    }, 600);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 sm:py-14">
      <div className="w-full max-w-md">
        <div className="card-tl border-0 bg-white p-6 text-center sm:p-8">
          <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <span className="material-symbols-rounded text-[32px]">lock_clock</span>
          </div>

          <h4 className="mb-1 text-xl font-bold text-slate-900">লগইন ওটিপি যাচাই</h4>
          <p className="mb-5 text-sm text-slate-500">
            আপনার মোবাইল নম্বরে পাঠানো ৪ ডিজিটের ওটিপি (OTP) কোডটি লিখুন
          </p>

          {error && (
            <div className="alert-danger mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleVerify}>
            <div className="mb-5 flex justify-center gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className="input-tl h-14 w-14 text-center text-2xl font-bold"
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, i)}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary btn-lg mb-3 w-full rounded-full"
            >
              {loading ? 'যাচাই করা হচ্ছে...' : 'ওটিপি যাচাই করুন'}
            </button>

            <p className="mb-0 text-sm text-slate-500">
              কোড পাননি?{' '}
              <button
                type="button"
                className="cursor-pointer bg-transparent p-0 align-baseline text-sm font-semibold text-brand"
              >
                পুনরায় কোড পাঠান
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
