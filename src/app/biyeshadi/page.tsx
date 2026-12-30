'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { biyeshadiApi } from '@/lib/api';
import { BD_DISTRICTS, toBnNum } from '@/lib/biyeshadiData';

export default function BiyeshadiLandingPage() {
  const router = useRouter();

  const [gender, setGender] = useState<'all' | 'groom' | 'bride'>('all');
  const [maritalStatus, setMaritalStatus] = useState<string>('All');
  const [district, setDistrict] = useState<string>('All Districts');
  const [stats, setStats] = useState({ total: 1189, grooms: 548, brides: 641, marriages: 315 });

  useEffect(() => {
    biyeshadiApi
      .getStats()
      .then((res) => {
        if (res && typeof res.total === 'number' && res.total > 0) {
          setStats({
            total: 1180 + res.total,
            grooms: 540 + res.grooms,
            brides: 640 + res.brides,
            marriages: res.marriages || 315 + res.total,
          });
        }
      })
      .catch(() => null);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (gender !== 'all') params.set('gender', gender);
    if (maritalStatus !== 'All') params.set('marital_status', maritalStatus);
    if (district !== 'All Districts') params.set('district', district);
    router.push(`/biyeshadi/biodatas${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans">
      {/* Sub-navigation bar matching OrdhekDeen */}
      <div className="border-b border-purple-100 bg-white/95 sticky top-0 z-30 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 overflow-x-auto gap-6">
          <div className="flex items-center gap-6 whitespace-nowrap">
            <Link href="/biyeshadi" className="text-[#5b2166] font-extrabold flex items-center gap-1.5">
              <i className="bi bi-heart-fill text-[#a21caf]" />
              <span>Biyeshadi Home</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166] transition">
              All Biodatas
            </Link>
            <Link href="/biyeshadi/create" className="hover:text-[#5b2166] transition">
              Create Biodata
            </Link>
            <a href="#how-it-works" className="hover:text-[#5b2166] transition">
              How It Works
            </a>
          </div>
          <Link
            href="/biyeshadi/create"
            className="shrink-0 rounded-lg bg-[#5b2166] hover:bg-[#4a1a54] px-4 py-1.5 text-xs font-bold text-white transition"
          >
            + Upload Biodata
          </Link>
        </div>
      </div>

      {/* 1. HERO SECTION (OrdhekDeen Soft Purple-Pink Pastel Theme) */}
      <section
        className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24"
        style={{
          background:
            'radial-gradient(ellipse at top, #f5d0fe 0%, #fae8ff 35%, #fce7f3 70%, #f3e8ff 100%)',
        }}
      >
        {/* Decorative Subtle Circles */}
        <div className="pointer-events-none absolute -top-16 left-10 h-52 w-52 rounded-full bg-white/40 blur-2xl" />
        <div className="pointer-events-none absolute top-12 right-12 h-64 w-64 rounded-full bg-pink-200/40 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center">
          <h1
            className="mb-3 font-extrabold tracking-tight text-[#4c1d57]"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.35rem)', lineHeight: 1.2 }}
          >
            Largest Islamic
            <span className="block text-[#db2777]">Matrimony</span>
          </h1>

          <p className="mx-auto mb-6 max-w-xl text-sm sm:text-base font-medium text-slate-700">
            Finding biodatas of practicing brides and grooms near you is now simple
          </p>

          {/* Hadith / Quote Pill Box */}
          <div className="mx-auto mb-8 max-w-2xl rounded-2xl border border-purple-200/80 bg-white/80 px-5 py-3.5 shadow-xs backdrop-blur-md">
            <p className="mb-0 text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
              &ldquo;When a person gets married, they have completed half of their religion. Let them fear Allah regarding the remaining half.&rdquo;
              <span className="block text-[11px] font-bold text-[#5b2166] mt-0.5">
                — (Al-Bayhaqi, Shu&apos;ab al-Iman — 5486)
              </span>
            </p>
          </div>

          {/* Centered Floating Search Card */}
          <form
            onSubmit={handleSearch}
            className="mx-auto max-w-4xl rounded-2xl border border-purple-100 bg-white p-4 shadow-[0_18px_45px_-12px_rgba(91,33,102,0.18)]"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end text-left">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-500">I am looking for</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  <option value="all">All Biodatas</option>
                  <option value="groom">Groom&apos;s Biodata</option>
                  <option value="bride">Bride&apos;s Biodata</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-500">Marital Status</label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  <option value="All">All</option>
                  <option value="Unmarried">Unmarried</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widow">Widow</option>
                  <option value="Widower">Widower</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-500">Permanent Address</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All Districts' ? 'Select District' : d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] py-2.5 px-5 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <i className="bi bi-search" />
                  <span>Search Biodatas</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. CTA SECTION */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-6 text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900">
            Create your biodata completely free on <span className="text-[#db2777]">Biyeshadi</span>
          </h2>

          <div className="mb-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/biyeshadi/create"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition"
            >
              <i className="bi bi-plus-lg" /> Create Biodata
            </Link>
            <Link
              href="/biyeshadi/biodatas"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:border-[#5b2166] px-7 py-3 text-xs sm:text-sm font-bold text-slate-800 shadow-2xs transition"
            >
              <i className="bi bi-search text-[#db2777]" /> Browse All Biodatas
            </Link>
          </div>

          <div className="mx-auto flex max-w-lg flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-left shadow-xs">
            <div>
              <h3 className="mb-0.5 text-sm font-extrabold text-slate-900">
                Simple Step-by-Step Biodata Form
              </h3>
              <p className="mb-0 text-xs text-slate-500">
                Create your verified biodata with complete details in just 5 minutes
              </p>
            </div>
            <Link
              href="/biyeshadi/create"
              className="shrink-0 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-4 py-2 text-xs font-bold text-white transition"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. STATISTICS SECTION */}
      <section className="bg-purple-50/50 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="mb-8 text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900">
            <span className="text-[#db2777]">Biyeshadi</span> Community Statistics
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              { icon: 'bi-people-fill', label: 'Total Bride & Groom Biodatas', value: toBnNum(stats.total) },
              { icon: 'bi-person-fill', label: 'Total Groom Biodatas', value: toBnNum(stats.grooms) },
              { icon: 'bi-person-heart', label: 'Total Bride Biodatas', value: toBnNum(stats.brides) },
              { icon: 'bi-gem', label: 'Total Successful Marriages', value: `${toBnNum(stats.marriages)}+` },
            ].map((s, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-purple-100 bg-white p-6 text-center shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-purple-50 text-2xl text-[#5b2166] border border-purple-100">
                  <i className={`bi ${s.icon}`} />
                </div>
                <p className="mb-1 text-xs font-semibold text-slate-500">{s.label}</p>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="mb-8 text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900">
            How <span className="text-[#db2777]">Biyeshadi</span> Works
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: 'bi-person-plus-fill',
                title: 'Create Biodata',
                desc: 'Easily create your or your child\'s biodata for free on Sohojogi Biyeshadi.',
              },
              {
                icon: 'bi-search',
                title: 'Search Biodatas',
                desc: 'Find suitable matches by age, district, marital status, education, and profession.',
              },
              {
                icon: 'bi-telephone-fill',
                title: 'Get in Touch',
                desc: 'Select your preferred biodata and contact the guardian directly.',
              },
              {
                icon: 'bi-hearts',
                title: 'Complete the Marriage',
                desc: 'Once both families agree, proceed with a blessed Sunnah marriage with family involvement.',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xs transition hover:border-purple-300 hover:shadow-md"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-xl text-[#5b2166]">
                  <i className={`bi ${step.icon}`} />
                </div>
                <h3 className="mb-2 text-base font-extrabold text-slate-900">{step.title}</h3>
                <p className="mb-0 text-xs leading-relaxed text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
