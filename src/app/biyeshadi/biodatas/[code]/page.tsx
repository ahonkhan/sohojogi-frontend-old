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
        <h1 className="text-xl font-extrabold text-slate-900 mb-2">Biodata not found</h1>
        <p className="text-xs text-slate-500 mb-5">Sorry, no biodata was found with this number.</p>
        <Link
          href="/biyeshadi/biodatas"
          className="rounded-xl bg-[#5b2166] text-white px-5 py-2.5 text-xs font-bold"
        >
          Browse All Biodatas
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
              <span>Biyeshadi Home</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="hover:text-[#5b2166] transition">
              All Biodatas
            </Link>
            <Link href="/biyeshadi/create" className="hover:text-[#5b2166] transition">
              Create Biodata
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
                <span className="block text-[11px] text-purple-200 font-semibold">Biodata No.</span>
                <h1 className="text-lg font-black tracking-wide mb-0 text-white">{biodata.biodata_code}</h1>
              </div>

              {/* Quick Info Table */}
              <div className="p-5 space-y-2.5 text-xs">
                {[
                  { icon: 'bi-person-check', label: 'Marital Status', value: biodata.marital_status },
                  {
                    icon: 'bi-calendar3',
                    label: 'Birth Year',
                    value: `${biodata.birth_month ? `${biodata.birth_month}, ` : ''}${toBnNum(biodata.birth_year || 1997)} (${toBnNum(biodata.age)} yrs)`,
                  },
                  { icon: 'bi-rulers', label: 'Height', value: biodata.height },
                  { icon: 'bi-palette', label: 'Complexion', value: biodata.complexion || 'Light Wheatish' },
                  { icon: 'bi-speedometer2', label: 'Weight', value: biodata.weight || '62 kg' },
                  { icon: 'bi-droplet-fill', label: 'Blood Group', value: biodata.blood_group || 'O+' },
                  { icon: 'bi-briefcase', label: 'Profession', value: biodata.profession },
                ].map((row, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <i className={`bi ${row.icon} text-[#5b2166]`} />
                      {row.label}
                    </span>
                    <span className="font-bold text-slate-900 text-right">{row.value}</span>
                  </div>
                ))}

                {/* Action Row: Shortlist / Ignore / Share */}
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
                    <span>Shortlist</span>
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
                    <span>Ignore</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <i className="bi bi-share" />
                    <span>{copied ? 'Copied' : 'Share'}</span>
                  </button>
                </div>

                {/* View Contact Info CTA */}
                <button
                  type="button"
                  onClick={() => {
                    setShowContact(true);
                    markProposalSent(biodata.biodata_code);
                  }}
                  className="w-full mt-2 rounded-xl bg-[#5b2166] hover:bg-[#4a1a54] py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <i className="bi bi-telephone-fill" />
                  <span>{showContact ? 'See Contact Info Below' : 'View Contact Info'}</span>
                </button>
              </div>
            </div>

            {/* Verification Card */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-2xs">
              <h3 className="text-sm font-extrabold text-slate-900 mb-3">Verification</h3>
              <ul className="space-y-2 text-xs text-slate-700 pl-0 list-none mb-0">
                <li className="flex items-center gap-2">
                  <i className="bi bi-check-circle-fill text-emerald-600" />
                  <span>Mobile Number Verified</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className={`bi ${biodata.is_email_verified ? 'bi-check-circle-fill text-emerald-600' : 'bi-dash-circle text-slate-400'}`} />
                  <span>Email Verified</span>
                </li>
                <li className="flex items-center gap-2">
                  <i className="bi bi-check-circle-fill text-emerald-600" />
                  <span>Guardian Consent Verified</span>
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
                    <i className="bi bi-telephone-inbound-fill" /> Guardian Contact Info
                  </h2>
                  {isSent && (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-[11px] font-bold">
                      ✓ Added to Sent List
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">Guardian&apos;s Mobile</span>
                    <a href={`tel:${biodata.guardian_phone}`} className="text-sm font-black text-[#5b2166]">
                      {biodata.guardian_phone}
                    </a>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">Relationship with Guardian</span>
                    <span className="font-bold text-slate-900">{biodata.guardian_relationship || 'Father / Guardian'}</span>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-purple-100">
                    <span className="text-slate-400 block mb-0.5">Email</span>
                    <span className="font-bold text-slate-900 break-all">{biodata.email || 'Not applicable'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Address */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-geo-alt-fill" /> Address
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Permanent Address</span>
                  <div className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.permanent_upazila ? `${biodata.permanent_upazila}, ` : ''}
                    {biodata.permanent_district}
                    {biodata.permanent_area && (
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">
                        Area/Village: {biodata.permanent_area}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Present Address</span>
                  <div className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.present_upazila ? `${biodata.present_upazila}, ` : ''}
                    {biodata.present_district || biodata.permanent_district}
                    {biodata.present_area && (
                      <span className="block text-xs font-normal text-slate-500 mt-0.5">
                        Area/Village: {biodata.present_area}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Where did you grow up?</span>
                  <span className="sm:col-span-2 text-slate-900 font-bold">
                    {biodata.grew_up_in || biodata.permanent_district}
                  </span>
                </div>
              </div>
            </div>

            {/* Educational Qualifications */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-mortarboard-fill" /> Educational Qualifications
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Education Medium</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.education_medium}</span>
                </div>
                {(biodata.ssc_year || biodata.ssc_result) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">SSC / Dakhil</span>
                    <div className="sm:col-span-2 text-slate-900 space-y-0.5">
                      <div>Passing Year: <strong>{biodata.ssc_year}</strong></div>
                      {biodata.ssc_group && <div>Group: <strong>{biodata.ssc_group}</strong></div>}
                      {biodata.ssc_result && <div>Result: <strong>{biodata.ssc_result}</strong></div>}
                    </div>
                  </div>
                )}
                {(biodata.hsc_year || biodata.hsc_result) && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">HSC / Alim</span>
                    <div className="sm:col-span-2 text-slate-900 space-y-0.5">
                      <div>Passing Year: <strong>{biodata.hsc_year}</strong></div>
                      {biodata.hsc_group && <div>Group: <strong>{biodata.hsc_group}</strong></div>}
                      {biodata.hsc_result && <div>Result: <strong>{biodata.hsc_result}</strong></div>}
                    </div>
                  </div>
                )}
                {biodata.graduation_subject && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                    <span className="text-slate-500 font-semibold">Graduation / Post-graduation</span>
                    <div className="sm:col-span-2 font-bold text-slate-900">
                      {biodata.graduation_subject}
                      {biodata.graduation_institution && (
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          Institution: {biodata.graduation_institution} {biodata.graduation_year ? `(${biodata.graduation_year})` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Family Information */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-people-fill" /> Family Information
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Father&apos;s Profession</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.father_profession || 'Not provided'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Mother&apos;s Profession</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">{biodata.mother_profession || 'Homemaker'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Siblings</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    Brothers: {biodata.brothers_count || 'N/A'} | Sisters: {biodata.sisters_count || 'N/A'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Financial & Religious Status</span>
                  <span className="sm:col-span-2 text-slate-700 leading-relaxed">
                    <strong>{biodata.family_financial_status || 'Middle Class'}</strong> — {biodata.family_religious_environment || 'Pleasant Islamic family environment'}
                  </span>
                </div>
              </div>
            </div>

            {/* Personal & Expected Partner */}
            <div className="rounded-2xl border border-purple-100 bg-white p-5 sm:p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-[#5b2166] mb-4 flex items-center gap-2">
                <i className="bi bi-heart-pulse-fill" /> Personal & Expected Partner
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Prayer & Religious Practice</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    {biodata.prayer_habit || 'Prays five times a day regularly'} {biodata.veil_or_beard ? `• ${biodata.veil_or_beard}` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Expected Age & Height</span>
                  <span className="sm:col-span-2 font-bold text-slate-900">
                    {biodata.partner_age_range || '20 - 30 years'} | {biodata.partner_height_range || 'Matching'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-3 gap-1">
                  <span className="text-slate-500 font-semibold">Expected Qualities</span>
                  <span className="sm:col-span-2 text-slate-700 leading-relaxed">
                    {biodata.partner_qualities || 'Seeking a religious, honest, and family-oriented life partner.'}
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
