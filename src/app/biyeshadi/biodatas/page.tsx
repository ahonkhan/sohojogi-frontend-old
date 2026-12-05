'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { biyeshadiApi } from '@/lib/api';
import {
  MatrimonyBiodata,
  FALLBACK_BIODATAS,
  BD_DISTRICTS,
  toBnNum,
  useBiyeshadiInteractions,
} from '@/lib/biyeshadiData';

type TabKey = 'all' | 'shortlist' | 'ignored' | 'sent' | 'received';

function BiodataListingContent() {
  const searchParams = useSearchParams();
  const initGender = searchParams.get('gender') || '';
  const initMarital = searchParams.get('marital_status') || '';
  const initDistrict = searchParams.get('district') || 'সকল জেলা';

  const { shortlist, ignored, sentProposals, toggleShortlist } = useBiyeshadiInteractions();

  const [biodatas, setBiodatas] = useState<MatrimonyBiodata[]>(FALLBACK_BIODATAS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('all');

  // Sidebar Filter State
  const [codeSearch, setCodeSearch] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>(initGender);
  const [selectedMaritalStatuses, setSelectedMaritalStatuses] = useState<string[]>(
    initMarital ? [initMarital] : []
  );
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(60);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(initDistrict);
  const [selectedMedium, setSelectedMedium] = useState<string>('সকল');

  useEffect(() => {
    async function loadBiodatas() {
      try {
        setLoading(true);
        const res = await biyeshadiApi.getBiodatas().catch(() => null);
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          const existingCodes = new Set(res.data.map((b: MatrimonyBiodata) => b.biodata_code));
          setBiodatas([
            ...res.data,
            ...FALLBACK_BIODATAS.filter((fb) => !existingCodes.has(fb.biodata_code)),
          ]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadBiodatas();
  }, []);

  const toggleMaritalCheckbox = (status: string) => {
    setSelectedMaritalStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const clearAllFilters = () => {
    setCodeSearch('');
    setSelectedGender('');
    setSelectedMaritalStatuses([]);
    setMinAge(18);
    setMaxAge(60);
    setSelectedDistrict('সকল জেলা');
    setSelectedMedium('সকল');
  };

  const filteredBiodatas = useMemo(() => {
    return biodatas.filter((b) => {
      if (activeTab === 'shortlist' && !shortlist.includes(b.biodata_code)) return false;
      if (activeTab === 'ignored' && !ignored.includes(b.biodata_code)) return false;
      if (activeTab === 'sent' && !sentProposals.includes(b.biodata_code)) return false;
      if (activeTab === 'received') return false;
      if (activeTab === 'all' && ignored.includes(b.biodata_code)) return false;

      if (codeSearch.trim()) {
        const q = codeSearch.trim().toLowerCase();
        if (
          !b.biodata_code.toLowerCase().includes(q) &&
          !b.profession.toLowerCase().includes(q) &&
          !b.permanent_district.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      if (selectedGender && b.gender !== selectedGender) return false;

      if (selectedMaritalStatuses.length > 0 && !selectedMaritalStatuses.includes(b.marital_status)) {
        return false;
      }

      if (b.age < minAge || b.age > maxAge) return false;

      if (selectedDistrict && selectedDistrict !== 'সকল জেলা') {
        if (
          b.permanent_district !== selectedDistrict &&
          b.present_district !== selectedDistrict
        ) {
          return false;
        }
      }

      if (selectedMedium && selectedMedium !== 'সকল' && b.education_medium !== selectedMedium) {
        return false;
      }

      return true;
    });
  }, [
    biodatas,
    activeTab,
    shortlist,
    ignored,
    sentProposals,
    codeSearch,
    selectedGender,
    selectedMaritalStatuses,
    minAge,
    maxAge,
    selectedDistrict,
    selectedMedium,
  ]);

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-slate-800 font-sans pb-16">
      {/* Sub-navigation bar */}
      <div className="border-b border-purple-100 bg-white sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600 overflow-x-auto gap-6">
          <div className="flex items-center gap-6 whitespace-nowrap">
            <Link href="/biyeshadi" className="hover:text-[#5b2166] flex items-center gap-1.5 transition">
              <i className="bi bi-heart-fill text-[#a21caf]" />
              <span>বিয়েশাদী হোম</span>
            </Link>
            <Link href="/biyeshadi/biodatas" className="text-[#5b2166] font-extrabold">
              সকল বায়োডাটা
            </Link>
            <Link href="/biyeshadi/create" className="hover:text-[#5b2166] transition">
              বায়োডাটা তৈরি করুন
            </Link>
          </div>
          <Link
            href="/biyeshadi/create"
            className="shrink-0 rounded-lg bg-[#5b2166] hover:bg-[#4a1a54] px-4 py-1.5 text-xs font-bold text-white transition"
          >
            + বায়োডাটা আপলোড
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT SIDEBAR: ফিল্টার সমূহ */}
          <aside className="w-full lg:w-72 shrink-0 rounded-2xl border border-purple-100 bg-white p-4 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold text-[#5b2166] mb-0 flex items-center gap-2">
                <i className="bi bi-sliders" />
                <span>ফিল্টার সমূহ</span>
              </h2>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
              >
                রিসেট করুন
              </button>
            </div>

            {/* প্রাথমিক */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mb-0">
                <i className="bi bi-layers text-[#5b2166]" /> প্রাথমিক
              </h3>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  নির্দিষ্ট বায়োডাটা নং দিয়ে খুঁজুন
                </label>
                <input
                  type="text"
                  placeholder="যেমন: SHJ-M-32430"
                  value={codeSearch}
                  onChange={(e) => setCodeSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#5b2166]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  আমি খুঁজছি
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="bio_gender"
                      checked={selectedGender === 'groom'}
                      onChange={() => setSelectedGender('groom')}
                      className="accent-[#5b2166]"
                    />
                    <span>পাত্রের বায়োডাটা</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="bio_gender"
                      checked={selectedGender === 'bride'}
                      onChange={() => setSelectedGender('bride')}
                      className="accent-[#5b2166]"
                    />
                    <span>পাত্রীর বায়োডাটা</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  বৈবাহিক অবস্থা
                </label>
                <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-700">
                  {['অবিবাহিত', 'বিবাহিত', 'ডিভোর্সড', 'বিধবা', 'বিপত্নীক'].map((st) => (
                    <label key={st} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedMaritalStatuses.includes(st)}
                        onChange={() => toggleMaritalCheckbox(st)}
                        className="accent-[#5b2166] rounded"
                      />
                      <span>{st}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                  বয়স ({toBnNum(minAge)} - {toBnNum(maxAge)} বছর)
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={minAge}
                    onChange={(e) => setMinAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    {[18, 20, 22, 24, 26, 28, 30, 35, 40].map((a) => (
                      <option key={a} value={a}>{toBnNum(a)} বছর</option>
                    ))}
                  </select>
                  <span className="text-[11px] text-slate-400">থেকে</span>
                  <select
                    value={maxAge}
                    onChange={(e) => setMaxAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                  >
                    {[25, 30, 35, 40, 45, 50, 60].map((a) => (
                      <option key={a} value={a}>{toBnNum(a)}{a === 60 ? '+' : ''} বছর</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* ঠিকানা */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mb-0">
                <i className="bi bi-geo-alt-fill text-[#5b2166]" /> ঠিকানা
              </h3>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#5b2166]"
              >
                {BD_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* শিক্ষাগত মাধ্যম */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 mb-0">
                <i className="bi bi-mortarboard-fill text-[#5b2166]" /> শিক্ষাগত মাধ্যম
              </h3>
              <select
                value={selectedMedium}
                onChange={(e) => setSelectedMedium(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#5b2166]"
              >
                <option value="সকল">সকল মাধ্যম</option>
                <option value="জেনারেল">জেনারেল</option>
                <option value="কওমি">কওমি</option>
                <option value="আলিয়া">আলিয়া</option>
              </select>
            </div>
          </aside>

          {/* RIGHT MAIN AREA */}
          <div className="flex-1 w-full space-y-4">
            {/* Top Tabs Matching Screenshot 2 */}
            <div className="rounded-2xl border border-purple-100 bg-white px-4 pt-3 shadow-xs">
              <div className="flex items-center gap-6 overflow-x-auto text-xs sm:text-sm font-bold border-b border-slate-100 pb-2.5">
                {[
                  { key: 'all', label: 'সকল' },
                  { key: 'shortlist', label: `পছন্দের তালিকা (${toBnNum(shortlist.length)})` },
                  { key: 'ignored', label: `অপছন্দের তালিকা (${toBnNum(ignored.length)})` },
                  { key: 'sent', label: `প্রস্তাব পাঠিয়েছি (${toBnNum(sentProposals.length)})` },
                  { key: 'received', label: 'প্রস্তাব পেয়েছি' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key as TabKey)}
                    className={`whitespace-nowrap pb-1 border-b-2 transition cursor-pointer ${
                      activeTab === t.key
                        ? 'border-[#5b2166] text-[#5b2166]'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="py-2.5 text-xs font-semibold text-slate-600 flex items-center gap-2">
                <i className="bi bi-people-fill text-[#5b2166]" />
                <span>
                  সর্বমোট <strong className="text-[#db2777]">{toBnNum(filteredBiodatas.length)}</strong> টি বায়োডাটা পাওয়া গেছে
                </span>
              </div>
            </div>

            {/* 3-Column Biodata Grid */}
            {loading ? (
              <div className="rounded-2xl border border-purple-100 bg-white p-12 text-center text-xs text-slate-500">
                বায়োডাটা লোড হচ্ছে...
              </div>
            ) : filteredBiodatas.length === 0 ? (
              <div className="rounded-2xl border border-purple-100 bg-white p-12 text-center">
                <p className="text-sm font-bold text-slate-700 mb-1">কোনো বায়োডাটা পাওয়া যায়নি</p>
                <p className="text-xs text-slate-400 mb-4">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন অথবা নতুন বায়োডাটা তৈরি করুন।</p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-xl bg-[#5b2166] text-white px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  ফিল্টার রিসেট করুন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredBiodatas.map((bio) => {
                  const isFav = shortlist.includes(bio.biodata_code);
                  return (
                    <div
                      key={bio.biodata_code}
                      className="rounded-2xl border border-purple-100 bg-white p-4 shadow-2xs hover:shadow-md hover:border-purple-300 transition flex flex-col justify-between"
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Left Avatar & Code Pill */}
                        <div className="flex flex-col items-center shrink-0">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-purple-200 bg-purple-50 text-[#5b2166]">
                            <i className={`bi ${bio.gender === 'groom' ? 'bi-person-fill' : 'bi-person-standing-dress'} text-3xl`} />
                          </div>
                          <span className="mt-2 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-0.5 text-[10px] font-extrabold text-[#5b2166]">
                            {bio.biodata_code}
                          </span>
                        </div>

                        {/* Right Info Lines */}
                        <div className="flex-1 min-w-0 text-xs text-slate-600 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                              <i className="bi bi-calendar3 text-slate-400" />
                              {toBnNum(bio.age)} বছর
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleShortlist(bio.biodata_code)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              title={isFav ? 'পছন্দের তালিকা থেকে সরান' : 'পছন্দের তালিকায় যোগ করুন'}
                            >
                              <i className={`bi ${isFav ? 'bi-heart-fill text-rose-600' : 'bi-heart'}`} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5 truncate">
                            <i className="bi bi-rulers text-slate-400" />
                            <span>{bio.height}</span>
                          </div>

                          <div className="flex items-center gap-1.5 truncate">
                            <i className="bi bi-geo-alt text-slate-400" />
                            <span className="truncate">
                              {bio.permanent_upazila ? `${bio.permanent_upazila}, ` : ''}
                              {bio.permanent_district}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 truncate">
                            <i className="bi bi-briefcase text-slate-400" />
                            <span className="truncate">{bio.profession}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Row: Marital Status + বায়োডাটা → Button */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                          <i className="bi bi-person-check text-[#5b2166]" />
                          {bio.marital_status}
                        </span>

                        <Link
                          href={`/biyeshadi/biodatas/${encodeURIComponent(bio.biodata_code)}`}
                          className="rounded-lg bg-[#5b2166] hover:bg-[#4a1a54] px-3.5 py-1.5 text-[11px] font-bold text-white transition flex items-center gap-1"
                        >
                          <span>বায়োডাটা</span>
                          <i className="bi bi-arrow-right" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BiodatasListingPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f7fc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-[#5b2166] border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <BiodataListingContent />
    </React.Suspense>
  );
}
