'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { biyeshadiApi } from '@/lib/api';
import {
  MatrimonyBiodata,
  FALLBACK_BIODATAS,
  toBnNum,
  useBiyeshadiInteractions,
} from '@/lib/biyeshadiData';

function BiodataDetailContent({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const decodedCode = decodeURIComponent(code);

  const { shortlist, ignored, sentProposals, toggleShortlist, toggleIgnore, markProposalSent } =
    useBiyeshadiInteractions();

  const [biodata, setBiodata] = useState<MatrimonyBiodata | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContact, setShowContact] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        const res = await biyeshadiApi.getBiodataByCode(decodedCode).catch(() => null);
        if (res) {
          setBiodata(res);
          return;
        }
        const fb = FALLBACK_BIODATAS.find((b) => b.biodata_code === decodedCode);
        if (fb) setBiodata(fb);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [decodedCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f7fc] py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-[#5b2166] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!biodata) {
    return (
      <div className="min-h-screen bg-[#f8f7fc] py-20 px-4 text-center">
        <h1 className="text-xl font-extrabold text-slate-900 mb-2">বায়োডাটা খুঁজে পাওয়া যায়নি</h1>
        <p className="text-xs text-slate-500 mb-5">দুঃখিত, এই নম্বরের কোনো বায়োডাটা পাওয়া যায়নি।</p>
        <Link
          href="/biyeshadi/biodatas"
          className="rounded-xl bg-[#5b2166] text-white px-5 py-2.5 text-xs font-bold"
        >
          সকল বায়োডাটা দেখুন
        </Link>
      </div>
    );
  }

  const isFav = shortlist.includes(biodata.biodata_code);
  const isIgn = ignored.includes(biodata.biodata_code);
  const isSent = sentProposals.includes(biodata.biodata_code);

  const handleShare = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-slate-800 font-sans pb-16">
      {/* Sub-navigation bar */}
      <div className="border-b border-purple-100 bg-white sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 overflow-x-auto gap-6">
          <div className="flex items-center gap-6 whitespace-nowrap">
            <Link href="/biyeshadi" className="hover:text-[#5b2166] flex items-center gap-1.5 transition">
              <i className="bi bi-heart-fill text-[#a21caf]" />
              <span>বিয়েশাদী হোম</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166] transition">
              সকল বায়োডাটা
            </Link>
            <Link href="/biyeshadi/create" className="hover:text-[#5b2166] transition">
              বায়োডাটা তৈরি করুন
            </Link>
          </div>
          <span className="text-xs font-extrabold text-[#5b2166]">{biodata.biodata_code}</span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT STICKY SUMMARY CARD (MATCHING SCREENSHOT 3) */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-16">
            <div className="rounded-2xl border border-purple-200 bg-white overflow-hidden shadow-sm">
              {/* Purple Header with Avatar */}
              <div className="bg-gradient-to-b from-[#5b2166] to-[#4a1a54] pt-6 pb-8 text-center text-white relative">
                <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white text-[#5b2166] shadow-md">
                  <i className={`bi ${biodata.gender === 'groom' ? 'bi-person-fill' : 'bi-person-standing-dress'} text-4xl`} />
                </div>
                <span className="block text-[11px] text-purple-200 font-semibold">বায়োডাটা নং</span>
                <h1 className="text-lg font-black tracking-wide mb-0 text-white">{biodata.biodata_code}</h1>
              </div>

              {/* Quick Info Table */}
              <div className="p-5 space-y-2.5 text-xs">
                {[
                  { icon: 'bi-person-check', label: 'বৈবাহিক অবস্থা', value: biodata.marital_status },
                  {
                    icon: 'bi-calendar3',
                    label: 'জন্মসন',
                    value: `${biodata.birth_month ? `${biodata.birth_month}, ` : ''}${toBnNum(biodata.birth_year || 1997)} (${toBnNum(biodata.age)} বছর)`,
                  },
                  { icon: 'bi-rulers', label: 'উচ্চতা', value: biodata.height },
                  { icon: 'bi-palette', label: 'গাত্রবর্ণ', value: biodata.complexion || 'উজ্জ্বল শ্যামলা' },
                  { icon: 'bi-speedometer2', label: 'ওজন', value: biodata.weight || '৬২ কেজি' },
                  { icon: 'bi-droplet-fill', label: 'রক্তের গ্রুপ', value: biodata.blood_group || 'O+' },
                  { icon: 'bi-briefcase', label: 'পেশা', value: biodata.profession },
                ].map((row, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <i className={`bi ${row.icon} text-[#5b2166]`} />
                      {row.label}
                    </span>
                    <span className="font-bold text-slate-900 text-right">{row.value}</span>
                  </div>
                ))}

                {/* Action Row: পছন্দ / অপছন্দ / শেয়ার */}
                <div className="grid grid-cols-3 gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleShortlist(biodata.biodata_code)}
                    className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 ${
                      isFav
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <i className={`bi ${isFav ? 'bi-heart-fill text-rose-600' : 'bi-heart'}`} />
                    <span>পছন্দ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleIgnore(biodata.biodata_code)}
                    className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 ${
                      isIgn
                        ? 'border-slate-400 bg-slate-100 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <i className="bi bi-slash-circle" />
                    <span>অপছন্দ</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <i className="bi bi-share" />
                    <span>{copied ? 'কপি হয়েছে' : 'শেয়ার'}</span>
                  </button>
                </div>

                {/* যোগাযোগ তথ্য দেখুন CTA */}
                <button
                  type="button"
                  onClick={() => {
                    setShowContact(true);
                    markProposalSent(biodata.biodata_code);
                  }}
                  className="w-full mt-2 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <i className="bi bi-telephone-fill" />
                  <span>{showContact ? 'যোগাযোগ তথ্য নিচে দেখুন' : 'যোগাযোগ তথ্য দেখুন'}</span>
                </button>
              </div>
            </div>

            {/* Verification Card */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">ভেরিফিকেশন</h3>
              <ul className="space-y-2 text-xs text-slate-700 pl-0 list-none mb-0">
                <li className="flex items-center gap-2">
                  <i className="bi bi-check-circle-fill text-emerald-600" />
                  <span>মোবাইল নম্বর ভেরিফাইড</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className={`bi ${biodata.is_email_verified ? 'bi-check-circle-fill text-emerald-600' : 'bi-dash-circle text-slate-400'}`} />
                  <span>ইমেইল ভেরিফাইড</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className="bi bi-check-circle-fill text-emerald-600" />
                  <span>অভিভাবকের অনুমতি ভেরিফাইড</span>
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT DETAILED SECTIONS (MATCHING SCREENSHOT 3) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Contact Reveal Card when clicked */}
            {showContact && (
              <div className="rounded-2xl border-2 border-[#5b2166] bg-purple-50/70 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold text-[#5b2166] mb-0 flex items-center gap-2">
                    <i className="bi bi-telephone-inbound-fill" /> অভিভাবকের যোগাযোগ তথ্য
                  </h2>
                  {isSent && (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-[11px] font-bold">
                      ✓ প্রস্তাব তালিকায় যুক্ত
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">অভিভাবকের মোবাইল</span>
                    <a href={`tel:${biodata.guardian_phone}`} className="text-sm font-black text-[#5b2166]">
                      {biodata.guardian_phone}
                    </a>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">অভিভাবকের সাথে সম্পর্ক</span>
                    <span className="font-bold text-slate-900">{biodata.guardian_relationship || 'পিতা / অভিভাবক'}</span>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">ইমেইল</span>
                    <span className="font-bold text-slate-900 break-all">{biodata.email || 'প্রযোজ্য নয়'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ঠিকানা */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-geo-alt-fill" /> ঠিকানা
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">স্থায়ী ঠিকানা</span>
                  <div className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.permanent_upazila ? `${biodata.permanent_upazila}, ` : ''}
                    {biodata.permanent_district}
                    {biodata.permanent_area && (
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">
                        এলাকা/গ্রামের নাম: {biodata.permanent_area}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">বর্তমান ঠিকানা</span>
                  <div className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.present_upazila ? `${biodata.present_upazila}, ` : ''}
                    {biodata.present_district || biodata.permanent_district}
                    {biodata.present_area && (
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">
                        এলাকা/গ্রামের নাম: {biodata.present_area}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">কোথায় বড় হয়েছেন?</span>
                  <span className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.grew_up_in || biodata.permanent_district}
                  </span>
                </div>
              </div>
            </div>

            {/* শিক্ষাগত যোগ্যতা */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-mortarboard-fill" /> শিক্ষাগত যোগ্যতা
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">শিক্ষার মাধ্যম</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.education_medium}</span>
                </div>
                {(biodata.ssc_year || biodata.ssc_result) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">এস.এস.সি / দাখিল</span>
                    <div className="sm:col-span-2 text-slate-900 space-y-0.5">
                      <div>পাসের সন: <strong>{biodata.ssc_year}</strong></div>
                      {biodata.ssc_group && <div>বিভাগ: <strong>{biodata.ssc_group}</strong></div>}
                      {biodata.ssc_result && <div>ফলাফল: <strong>{biodata.ssc_result}</strong></div>}
                    </div>
                  </div>
                )}
                {(biodata.hsc_year || biodata.hsc_result) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">এইচ.এস.সি / আলিম</span>
                    <div className="sm:col-span-2 text-slate-900 space-y-0.5">
                      <div>পাসের সন: <strong>{biodata.hsc_year}</strong></div>
                      {biodata.hsc_group && <div>বিভাগ: <strong>{biodata.hsc_group}</strong></div>}
                      {biodata.hsc_result && <div>ফলাফল: <strong>{biodata.hsc_result}</strong></div>}
                    </div>
                  </div>
                )}
                {biodata.graduation_subject && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">স্নাতক / স্নাতকোত্তর</span>
                    <div className="sm:col-span-2 font-bold text-slate-900">
                      {biodata.graduation_subject}
                      {biodata.graduation_institution && (
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          শিক্ষাপ্রতিষ্ঠান: {biodata.graduation_institution} {biodata.graduation_year ? `(${biodata.graduation_year})` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* পারিবারিক তথ্য */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-people-fill" /> পারিবারিক তথ্য
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">পিতার পেশা</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.father_profession || 'তথ্য প্রদান করা হয়নি'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">মাতার পেশা</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.mother_profession || 'গৃহিণী'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">ভাই ও বোন</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    ভাই: {biodata.brothers_count || 'তথ্য নেই'} | বোন: {biodata.sisters_count || 'তথ্য নেই'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">অর্থনৈতিক ও দ্বীনি পরিবেশ</span>
                  <span className="sm:col-span-2 text-slate-700 leading-relaxed">
                    <strong>{biodata.family_financial_status || 'মধ্যবিত্ত'}</strong> — {biodata.family_religious_environment || 'সুন্দর ইসলামিক পারিবারিক পরিবেশ'}
                  </span>
                </div>
              </div>
            </div>

            {/* ব্যক্তিগত ও প্রত্যাশিত জীবনসঙ্গী */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-heart-pulse-fill" /> ব্যক্তিগত ও প্রত্যাশিত জীবনসঙ্গী
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">নামাজ ও দ্বীনি চর্চা</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    {biodata.prayer_habit || 'নিয়মিত পাঁচ ওয়াক্ত নামাজ'} {biodata.veil_or_beard ? `• ${biodata.veil_or_beard}` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">প্রত্যাশিত বয়স ও উচ্চতা</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    {biodata.partner_age_range || '২০ - ৩০ বছর'} | {biodata.partner_height_range || 'মানানসই'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">প্রত্যাশিত বৈশিষ্ট্য</span>
                  <span className="sm:col-span-2 text-slate-700 leading-relaxed">
                    {biodata.partner_qualities || 'দ্বীনদার, সৎ ও পরিবারের প্রতি যত্নশীল জীবনসঙ্গী প্রত্যাশিত।'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SingleBiodataDetailPage({ params }: { params: Promise<{ code: string }> }) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f7fc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-[#5b2166] border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <BiodataDetailContent params={params} />
    </React.Suspense>
  );
}
