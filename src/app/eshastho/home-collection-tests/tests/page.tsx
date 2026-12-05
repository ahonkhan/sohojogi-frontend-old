'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { homeCollectionApi } from '@/lib/api';
import {
  DiagnosticTest,
  MOST_BOOKED_TESTS,
  TRUSTED_LAB_PARTNERS,
  VITAL_ORGANS,
  toTestSlug,
  useHomeCollectionCart,
} from '@/lib/homeCollectionData';
import HomeCollectionBookingDrawer from '@/components/eshastho/HomeCollectionBookingDrawer';
import {
  FiSearch,
  FiCheck,
  FiClock,
  FiDroplet,
  FiHome,
  FiStar,
  FiChevronRight,
  FiFilter,
} from 'react-icons/fi';
import { MdOutlineScience } from 'react-icons/md';

function AllTestsCatalogContent() {
  const searchParams = useSearchParams();
  const initialLabParam = searchParams.get('lab') || '';
  const initialSearchParam = searchParams.get('search') || '';
  const initialOrganParam = searchParams.get('organ') || 'All';

  const {
    selectedTests,
    removeSelectedTest,
    clearCart,
    selectedLabName,
    setSelectedLabName,
    toggleSelectTest,
  } = useHomeCollectionCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [allTests, setAllTests] = useState<DiagnosticTest[]>(MOST_BOOKED_TESTS);
  const [loading, setLoading] = useState(true);

  // Filters
  const [testSearch, setTestSearch] = useState(initialSearchParam);
  const [selectedOrgan, setSelectedOrgan] = useState<string>(initialOrganParam);
  const [selectedPartner, setSelectedPartner] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [customMinPrice, setCustomMinPrice] = useState<string>('');
  const [customMaxPrice, setCustomMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popular');

  useEffect(() => {
    if (initialLabParam) {
      const matched = TRUSTED_LAB_PARTNERS.find(
        (l) => l.slug === initialLabParam || l.name.toLowerCase() === initialLabParam.toLowerCase()
      );
      if (matched) {
        setSelectedPartner(matched.name);
        setSelectedLabName(matched.name);
      }
    }
  }, [initialLabParam, setSelectedLabName]);

  useEffect(() => {
    async function loadTests() {
      try {
        setLoading(true);
        const testsRes = await homeCollectionApi.getTests().catch(() => null);
        if (testsRes && Array.isArray(testsRes) && testsRes.length > 0) {
          const merged = testsRes.map((t: any, idx: number) => ({
            ...t,
            rate: Number(t.rate) || 350,
            original_rate: Math.round((Number(t.rate) || 350) * 1.3),
            discount_percent: 25,
            report_delivery_time: t.report_delivery_time || 'Report in 12-24 hours',
            booked_times: (idx + 1) * 1240 + 850,
            includes_count: 1,
            partner_labs_count: Array.isArray(t.prices) && t.prices.length > 0 ? t.prices.length : 7,
          }));
          const existingIds = new Set(merged.map((m: any) => m.id));
          setAllTests([...merged, ...MOST_BOOKED_TESTS.filter((bt) => !existingIds.has(bt.id))]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadTests();
  }, []);

  const filteredTests = useMemo(() => {
    const list = allTests.filter((test) => {
      if (testSearch.trim()) {
        const q = testSearch.toLowerCase();
        const matchesName = test.name.toLowerCase().includes(q);
        const matchesSpecimen = test.specimen?.toLowerCase().includes(q);
        const matchesDesc = test.short_description?.toLowerCase().includes(q);
        const matchesCat = test.category_name?.toLowerCase().includes(q);
        if (!matchesName && !matchesSpecimen && !matchesDesc && !matchesCat) return false;
      }

      if (selectedOrgan !== 'All') {
        if (test.organ !== selectedOrgan && !test.name.toLowerCase().includes(selectedOrgan.toLowerCase())) {
          return false;
        }
      }

      const rate = Number(test.rate) || 0;
      if (priceRange === '0-500' && (rate < 0 || rate > 500)) return false;
      if (priceRange === '500-1500' && (rate < 500 || rate > 1500)) return false;
      if (priceRange === '1500-3000' && (rate < 1500 || rate > 3000)) return false;
      if (priceRange === '3000-plus' && rate < 3000) return false;

      if (customMinPrice && rate < Number(customMinPrice)) return false;
      if (customMaxPrice && rate > Number(customMaxPrice)) return false;

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.rate - b.rate);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.rate - a.rate);
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort((a, b) => (b.booked_times || 0) - (a.booked_times || 0));
  }, [allTests, testSearch, selectedOrgan, priceRange, customMinPrice, customMaxPrice, sortBy]);

  const handleClearFilters = () => {
    setTestSearch('');
    setSelectedOrgan('All');
    setSelectedPartner('All');
    setPriceRange('all');
    setCustomMinPrice('');
    setCustomMaxPrice('');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-28">
      {/* Top Sub-Header Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-13 overflow-x-auto no-scrollbar gap-6 text-xs sm:text-sm font-semibold text-slate-600">
            <Link href="/eshastho/home-collection-tests" className="hover:text-emerald-700 whitespace-nowrap flex items-center gap-1.5 transition">
              <FiHome className="text-emerald-600" />
              <span>Lab Home</span>
            </Link>
            <Link href="/eshastho/home-collection-tests#most-booked" className="hover:text-emerald-700 whitespace-nowrap transition">
              Most Booked Tests
            </Link>
            <Link href="/eshastho/home-collection-tests#lab-partners" className="hover:text-emerald-700 whitespace-nowrap transition">
              Trusted Lab Partners
            </Link>
            <Link href="/eshastho/home-collection-tests/tests" className="text-emerald-700 font-bold whitespace-nowrap flex items-center gap-1">
              <FiSearch />
              <span>All Tests</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <FiChevronRight className="w-3.5 h-3.5" />
          <Link href="/eshastho/home-collection-tests" className="hover:text-emerald-700">Lab Test</Link>
          <FiChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-slate-800">Tests</span>
          {selectedPartner !== 'All' && (
            <>
              <FiChevronRight className="w-3.5 h-3.5" />
              <span className="font-bold text-emerald-700">{selectedPartner}</span>
            </>
          )}
        </nav>

        {/* Search Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-3 sm:p-4 shadow-2xs mb-6">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <FiSearch className="absolute left-3.5 top-3 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder='Search "Lab", test name, specimen (e.g. CBC, Creatinine, Lipid)...'
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-emerald-500 focus:outline-none"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2-Column Layout: Left Filters + Right Tests */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* LEFT SIDEBAR: FILTERS */}
          <aside className="w-full lg:w-72 shrink-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 mb-0 flex items-center gap-1.5">
                <FiFilter className="text-emerald-700" />
                <span>Filters</span>
              </h3>
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
              >
                Clear All
              </button>
            </div>

            {/* Price Filter */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2.5">
                Price
              </h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                {[
                  { id: 'all', label: 'All Prices' },
                  { id: '0-500', label: '৳0 - ৳500' },
                  { id: '500-1500', label: '৳500 - ৳1500' },
                  { id: '1500-3000', label: '৳1500 - ৳3000' },
                  { id: '3000-plus', label: '৳3000+' },
                ].map((r) => (
                  <label key={r.id} className="flex items-center gap-2 cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="price_range"
                      checked={priceRange === r.id}
                      onChange={() => setPriceRange(r.id)}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className={priceRange === r.id ? 'font-bold text-slate-900' : ''}>{r.label}</span>
                  </label>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-1.5">
                <input
                  type="number"
                  placeholder="Min"
                  value={customMinPrice}
                  onChange={(e) => setCustomMinPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
                <span className="text-slate-400 text-xs">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={customMaxPrice}
                  onChange={(e) => setCustomMaxPrice(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Vital Organs Filter */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2.5">
                Vital Organs
              </h4>
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 text-xs text-slate-600">
                <label className="flex items-center justify-between cursor-pointer py-0.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="organ_filter"
                      checked={selectedOrgan === 'All'}
                      onChange={() => setSelectedOrgan('All')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>All Organs</span>
                  </div>
                  <span className="text-slate-400 text-[10.5px]">{allTests.length}</span>
                </label>
                {VITAL_ORGANS.map((organ) => (
                  <label key={organ.id} className="flex items-center justify-between cursor-pointer py-0.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="organ_filter"
                        checked={selectedOrgan === organ.id}
                        onChange={() => setSelectedOrgan(organ.id)}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="flex items-center gap-1.5">
                        <organ.IconComponent className={`text-sm ${organ.color}`} />
                        <span>{organ.name}</span>
                      </div>
                    </div>
                    <span className="text-slate-400 text-[10.5px]">{organ.count}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Lab Partners Filter */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-2.5">
                Lab Partners
              </h4>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 text-xs text-slate-600">
                <label className="flex items-center gap-2 cursor-pointer py-0.5">
                  <input
                    type="radio"
                    name="partner_filter"
                    checked={selectedPartner === 'All'}
                    onChange={() => {
                      setSelectedPartner('All');
                      setSelectedLabName('Sohojogi Best Lab');
                    }}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>All Lab Partners</span>
                </label>
                {TRUSTED_LAB_PARTNERS.map((lab) => (
                  <label key={lab.slug} className="flex items-center gap-2 cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="partner_filter"
                      checked={selectedPartner === lab.name}
                      onChange={() => {
                        setSelectedPartner(lab.name);
                        setSelectedLabName(lab.name);
                      }}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="truncate">{lab.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT CATALOG LIST */}
          <div className="flex-1 w-full space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-sm sm:text-base font-bold text-slate-700 mb-0">
                Showing <strong className="text-slate-900">{filteredTests.length}</strong> Pathology Tests
                {selectedPartner !== 'All' && (
                  <span className="text-emerald-700"> • {selectedPartner}</span>
                )}
              </h1>

              {selectedTests.length > 0 && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  ✓ {selectedTests.length} Tests Selected
                </span>
              )}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 text-sm">
                টেস্ট তালিকা লোড হচ্ছে...
              </div>
            ) : filteredTests.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <MdOutlineScience className="mx-auto text-4xl text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-600 mb-1">কোনো টেস্ট পাওয়া যায়নি</p>
                <p className="text-xs text-slate-400 mb-3">অনুগ্রহ করে ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTests.map((test) => {
                  const isSelected = selectedTests.some((t) => t.id === test.id);
                  const testSlug = toTestSlug(test);
                  return (
                    <div
                      key={test.id}
                      className={`group rounded-2xl border bg-white p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left ${
                        isSelected
                          ? 'border-emerald-500 ring-1 ring-emerald-500/20 bg-emerald-50/20 shadow-sm'
                          : 'border-slate-200/90 hover:border-emerald-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <Link
                          href={`/eshastho/home-collection-tests/tests/${testSlug}`}
                          className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 shadow-2xs group-hover:scale-105 transition"
                        >
                          <MdOutlineScience className="w-7 h-7" />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/eshastho/home-collection-tests/tests/${testSlug}`}
                            className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-emerald-700 transition mb-1 block truncate"
                          >
                            {test.name}
                          </Link>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mb-2">
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                              Includes {test.includes_count || 1} test
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <FiDroplet className="text-rose-500 w-3 h-3" />
                              {test.specimen}
                            </span>
                            <span>•</span>
                            <span className="text-emerald-700 font-semibold">
                              +{test.partner_labs_count || 7} Partner Labs
                            </span>
                          </div>

                          <div className="flex items-baseline gap-2.5 mb-2">
                            <span className="text-lg font-black text-slate-900">
                              ৳{Number(test.rate).toLocaleString()}
                            </span>
                            {test.original_rate && (
                              <span className="text-xs text-slate-400 line-through">
                                ৳{Number(test.original_rate).toLocaleString()}
                              </span>
                            )}
                            {test.discount_percent && (
                              <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-black text-rose-700">
                                {test.discount_percent}% OFF
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <FiClock className="text-slate-400" />
                              <span>{test.report_delivery_time || 'Report in 12-24 hours'}</span>
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-amber-600">
                              <FiStar className="fill-amber-400 text-amber-400" />
                              <span>Booked {test.booked_times || 1200} times</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSelectTest(test)}
                          className={`rounded-xl px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                            isSelected
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-[#00796B] hover:bg-[#00695c] text-white'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <FiCheck />
                              <span>✓ Added</span>
                            </>
                          ) : (
                            <span>Book Test</span>
                          )}
                        </button>
                        <Link
                          href={`/eshastho/home-collection-tests/tests/${testSlug}`}
                          className="text-[11px] font-bold text-emerald-700 hover:underline"
                        >
                          Compare Lab Prices →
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

      <HomeCollectionBookingDrawer
        selectedTests={selectedTests}
        removeSelectedTest={removeSelectedTest}
        clearCart={clearCart}
        selectedLabName={selectedLabName}
        setSelectedLabName={setSelectedLabName}
        isCheckoutOpen={isCheckoutOpen}
        setIsCheckoutOpen={setIsCheckoutOpen}
      />
    </div>
  );
}

export default function AllTestsCatalogPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-16 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <AllTestsCatalogContent />
    </React.Suspense>
  );
}
