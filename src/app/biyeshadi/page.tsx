'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { biyeshadiApi } from '@/lib/api';
import { BD_DISTRICTS, toBnNum } from '@/lib/biyeshadiData';

export default function BiyeshadiLandingPage() {
  const router = useRouter();

  const [gender, setGender] = useState<'all' | 'groom' | 'bride'>('all');
  const [maritalStatus, setMaritalStatus] = useState<string>('সকল');
  const [district, setDistrict] = useState<string>('সকল জেলা');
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
    if (maritalStatus !== 'সকল') params.set('marital_status', maritalStatus);
    if (district !== 'সকল জেলা') params.set('district', district);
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
              <span>বিয়েশাদী হোম</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166] transition">
              সকল বায়োডাটা
            </Link>
            <Link href="/biyeshadi/create" className="hover:text-[#5b2166] transition">
              বায়োডাটা তৈরি করুন
            </Link>
            <a href="#how-it-works" className="hover:text-[#5b2166] transition">
              কিভাবে কাজ করে
            </a>
          </div>
          <Link
            href="/biyeshadi/create"
            className="shrink-0 rounded-lg bg-[#5b2166] hover:bg-[#4a1a54] px-4 py-1.5 text-xs font-bold text-white transition"
          >
            + বায়োডাটা আপলোড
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
            বৃহত্তম ইসলামিক
            <span className="block text-[#db2777]">ম্যাট্রিমনি</span>
          </h1>

          <p className="mx-auto mb-6 max-w-xl text-sm sm:text-base font-medium text-slate-700">
            আপনার নিকটবর্তী এলাকায় দ্বীনদার পাত্র-পাত্রীর বায়োডাটা খোঁজা এখন খুবই সহজ
          </p>

          {/* Hadith / Quote Pill Box */}
          <div className="mx-auto mb-8 max-w-2xl rounded-2xl border border-purple-200/80 bg-white/80 px-5 py-3.5 shadow-xs backdrop-blur-md">
            <p className="mb-0 text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
              “যে ব্যক্তি বিয়ে করল সে তার অর্ধেক দ্বীন পূর্ণ করে ফেলল। বাকি অর্ধেকের জন্য সে আল্লাহকে ভয় করুক।”
              <span className="block text-[11px] font-bold text-[#5b2166] mt-0.5">
                — (বায়হাকী, শুআবুল ঈমান — ৫৪৮৬)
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
                <label className="mb-1 block text-[11px] font-bold text-slate-500">আমি খুঁজছি</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  <option value="all">সকল বায়োডাটা</option>
                  <option value="groom">পাত্রের বায়োডাটা</option>
                  <option value="bride">পাত্রীর বায়োডাটা</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-500">বৈবাহিক অবস্থা</label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  <option value="সকল">সকল</option>
                  <option value="অবিবাহিত">অবিবাহিত</option>
                  <option value="বিবাহিত">বিবাহিত</option>
                  <option value="ডিভোর্সড">ডিভোর্সড</option>
                  <option value="বিধবা">বিধবা</option>
                  <option value="বিপত্নীক">বিপত্নীক</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-bold text-slate-500">স্থায়ী ঠিকানা</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#5b2166]"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d === 'সকল জেলা' ? 'জেলা নির্বাচন করুন' : d}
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
                  <span>বায়োডাটা খুঁজুন</span>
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
            <span className="text-[#db2777]">বিয়েশাদীতে</span> সম্পূর্ণ বিনামূল্যে বায়োডাটা তৈরি করা যায়
          </h2>

          <div className="mb-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/biyeshadi/create"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition"
            >
              <i className="bi bi-plus-lg" /> বায়োডাটা তৈরি করুন
            </Link>
            <Link
              href="/biyeshadi/biodatas"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:border-[#5b2166] px-7 py-3 text-xs sm:text-sm font-bold text-slate-800 shadow-2xs transition"
            >
              <i className="bi bi-search text-[#db2777]" /> সকল বায়োডাটা দেখুন
            </Link>
          </div>

          <div className="mx-auto flex max-w-lg flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-left shadow-xs">
            <div>
              <h3 className="mb-0.5 text-sm font-extrabold text-slate-900">
                ধাপে ধাপে সহজ বায়োডাটা ফর্ম
              </h3>
              <p className="mb-0 text-xs text-slate-500">
                মাত্র ৫ মিনিটে সম্পূর্ণ তথ্য দিয়ে আপনার ভেরিফায়েড বায়োডাটা তৈরি করুন
              </p>
            </div>
            <Link
              href="/biyeshadi/create"
              className="shrink-0 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] px-4 py-2 text-xs font-bold text-white transition"
            >
              শুরু করুন →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. STATISTICS SECTION */}
      <section className="bg-purple-50/50 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="mb-8 text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900">
            <span className="text-[#db2777]">বিয়েশাদী</span> সেবা গ্রহীতার পরিসংখ্যান
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              { icon: 'bi-people-fill', label: 'সর্বমোট পাত্র-পাত্রীর বায়োডাটা', value: toBnNum(stats.total) },
              { icon: 'bi-person-fill', label: 'সর্বমোট পাত্রের বায়োডাটা', value: toBnNum(stats.grooms) },
              { icon: 'bi-person-heart', label: 'সর্বমোট পাত্রীর বায়োডাটা', value: toBnNum(stats.brides) },
              { icon: 'bi-gem', label: 'সর্বমোট সফল বিবাহ', value: `${toBnNum(stats.marriages)}+` },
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
            <span className="text-[#db2777]">বিয়েশাদী</span> যেভাবে কাজ করে
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: 'bi-person-plus-fill',
                title: 'বায়োডাটা তৈরি করুন',
                desc: 'খুব সহজেই বিনামূল্যে সহযোগী বিয়েশাদীতে আপনার বা সন্তানের বায়োডাটা তৈরি করতে পারবেন।',
              },
              {
                icon: 'bi-search',
                title: 'বায়োডাটা খুঁজুন',
                desc: 'বয়স, জেলা, বৈবাহিক অবস্থা, শিক্ষাগত যোগ্যতা ও পেশা অনুযায়ী পছন্দের বায়োডাটা খুঁজুন।',
              },
              {
                icon: 'bi-telephone-fill',
                title: 'যোগাযোগ করুন',
                desc: 'আপনার পছন্দের বায়োডাটা নির্বাচন করে সরাসরি অভিভাবকের সাথে যোগাযোগ করতে পারবেন।',
              },
              {
                icon: 'bi-hearts',
                title: 'বিবাহ সম্পন্ন করুন',
                desc: 'বায়োডাটা ও কথাবার্তা পছন্দ হলে নিজ দায়িত্বে পরিবারের মাধ্যমে সুন্নতি বিবাহ সম্পন্ন করুন।',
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
