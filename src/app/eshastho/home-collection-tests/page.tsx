'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { homeCollectionApi } from '@/lib/api';
import {
  PromoPackage,
  MOST_BOOKED_TESTS,
  TRUSTED_LAB_PARTNERS,
  toTestSlug,
  useHomeCollectionCart,
} from '@/lib/homeCollectionData';
import HomeCollectionBookingDrawer from '@/components/eshastho/HomeCollectionBookingDrawer';
import {
  FiSearch,
  FiCheck,
  FiClock,
  FiPhone,
  FiShield,
  FiTruck,
  FiArrowRight,
  FiHome,
  FiStar,
  FiCheckCircle,
  FiMessageCircle,
} from 'react-icons/fi';
import { MdOutlineScience, MdBiotech } from 'react-icons/md';

const HOW_WE_WORK_STEPS = [
  { step: '1', title: 'Sample Collect', desc: 'Our experienced phlebotomists visit your doorstep and safely collect blood/urine samples in sterile tubes.', IconComponent: MdOutlineScience, color: 'bg-amber-50 text-amber-800 border-amber-200' },
  { step: '2', title: 'Sample Storage', desc: 'Samples are preserved in temperature-controlled cold-chain medical boxes ensuring test integrity.', IconComponent: FiTruck, color: 'bg-sky-50 text-sky-800 border-sky-200' },
  { step: '3', title: 'High-Tech Lab Facility', desc: 'Partnered with ISO & CAP accredited top-tier laboratories equipped with modern automated analyzers.', IconComponent: MdBiotech, color: 'bg-rose-50 text-rose-800 border-rose-200' },
  { step: '4', title: 'Accurate Digital Reports', desc: 'Verified digital lab reports sent straight to your phone via SMS, WhatsApp & account dashboard.', IconComponent: FiCheckCircle, color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
];

function HomeCollectionContent() {
  const {
    selectedTests,
    removeSelectedTest,
    clearCart,
    selectedLabName,
    setSelectedLabName,
    toggleSelectTest,
  } = useHomeCollectionCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);
  const [promoPackages, setPromoPackages] = useState<PromoPackage[]>([]);

  const heroPackages = useMemo(() => {
    const featured = promoPackages.filter((p) => p.is_featured_hero);
    return featured.length > 0 ? featured : promoPackages;
  }, [promoPackages]);

  useEffect(() => {
    if (heroPackages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentBannerIdx((prev) => (prev + 1) % heroPackages.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPackages.length]);

  useEffect(() => {
    homeCollectionApi
      .getPromoPackages()
      .then((res) => {
        if (Array.isArray(res)) setPromoPackages(res);
      })
      .catch(() => null);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-28">
      {/* 1. TOP SUB-HEADER NAVIGATION BAR */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-13 overflow-x-auto no-scrollbar gap-6 text-xs sm:text-sm font-semibold text-slate-600">
            <Link href="/" className="hover:text-emerald-700 whitespace-nowrap flex items-center gap-1.5 transition">
              <FiHome className="text-emerald-600" />
              <span>Home</span>
            </Link>
            <a href="#most-booked" className="hover:text-emerald-700 whitespace-nowrap transition">
              Most Booked Tests
            </a>
            <a href="#lab-partners" className="hover:text-emerald-700 whitespace-nowrap transition">
              Lab Partners
            </a>
            {promoPackages.length > 0 && (
              <a href="#affordable-packages" className="hover:text-emerald-700 whitespace-nowrap transition">
                Health Packages
              </a>
            )}
            <Link
              href="/eshastho/home-collection-tests/tests"
              className="text-emerald-700 font-bold whitespace-nowrap flex items-center gap-1"
            >
              <FiSearch />
              <span>Search All Tests</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. PROMOTIONAL HERO BANNER CAROUSEL (DYNAMIC FROM DB) */}
      {heroPackages.length > 0 ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="relative rounded-3xl bg-linear-to-r from-emerald-800 via-teal-800 to-emerald-950 p-6 sm:p-8 md:p-10 text-white shadow-xl overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
              {(() => {
                const activePkg = heroPackages[currentBannerIdx % heroPackages.length];
                const activeSubtitle =
                  activePkg.subtitle || (activePkg.tests_included ? activePkg.tests_included.join(' + ') : '');
                return (
                  <div className="max-w-xl text-left">
                    {activePkg.badge && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-emerald-200 backdrop-blur-md mb-3 border border-white/20">
                        <FiShield /> {activePkg.badge}
                      </span>
                    )}

                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mb-2">
                      {activePkg.title}
                    </h1>

                    {activeSubtitle && (
                      <p className="text-emerald-100 text-xs sm:text-sm font-medium mb-4 leading-relaxed">
                        {activeSubtitle}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mb-6">
                      <span className="text-3xl font-black text-amber-300">৳{activePkg.rate}</span>
                      {activePkg.original_rate && (
                        <span className="text-base text-emerald-200 line-through">৳{activePkg.original_rate}</span>
                      )}
                      {activePkg.discount_percent ? (
                        <span className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-black text-white shadow-2xs">
                          {activePkg.discount_percent}% OFF
                        </span>
                      ) : null}
                      {activePkg.report_delivery_time && (
                        <span className="text-xs text-emerald-100 flex items-center gap-1">
                          <FiClock className="w-3.5 h-3.5" />
                          <span>{activePkg.report_delivery_time}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          toggleSelectTest({
                            id: 50000 + activePkg.id,
                            name: activePkg.title,
                            rate: Number(activePkg.rate),
                            specimen: 'Blood & Urine',
                            short_description: activeSubtitle || 'Health Package',
                            report_delivery_time: activePkg.report_delivery_time || 'Same Day',
                          });
                        }}
                        className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition transform active:scale-95 cursor-pointer"
                      >
                        প্যাকেজ বুক করুন ৳{activePkg.rate}
                      </button>

                      <Link
                        href="/eshastho/home-collection-tests/tests"
                        className="rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 text-xs sm:text-sm font-bold backdrop-blur-xs transition"
                      >
                        সকল টেস্ট দেখুন
                      </Link>
                    </div>
                  </div>
                );
              })()}

              <div className="w-full lg:w-auto grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
                {heroPackages.map((pkg, idx) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setCurrentBannerIdx(idx)}
                    className={`rounded-2xl p-2.5 sm:p-3 text-left transition-all border cursor-pointer ${
                      currentBannerIdx % heroPackages.length === idx
                        ? 'bg-white/20 border-amber-300 scale-105 shadow-md'
                        : 'bg-white/5 border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <p className="text-[11px] sm:text-xs font-bold text-white truncate mb-0.5">{pkg.title}</p>
                    <p className="text-xs sm:text-sm font-black text-amber-300 mb-0">৳{pkg.rate}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="relative rounded-3xl bg-linear-to-r from-emerald-800 via-teal-800 to-emerald-950 p-6 sm:p-8 md:p-10 text-white shadow-xl overflow-hidden">
            <div className="max-w-2xl text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-emerald-200 backdrop-blur-md mb-3 border border-white/20">
                <FiShield /> সহজোগী হোম স্যাম্পল কালেকশন
              </span>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mb-2">
                ঘরে বসেই দিন প্যাথলজি টেস্টের স্যাম্পল
              </h1>
              <p className="text-emerald-100 text-xs sm:text-sm font-medium mb-6 leading-relaxed">
                বিশেষজ্ঞ ফ্লেবোটোমিস্ট আপনার বাড়ি বা অফিসে এসে নমুনা সংগ্রহ করবেন। নিরাপদ ও নির্ভুল ডিজিটাল রিপোর্ট পাবেন অনলাইনে।
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/eshastho/home-collection-tests/tests"
                  className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition"
                >
                  সকল টেস্ট ব্রাউজ করুন
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. "YOU CAN ORDER VIA" CHANNELS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-2xs">
          <div className="text-center mb-3">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              — YOU CAN ORDER VIA —
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
            <a
              href="https://wa.me/8801822333444?text=Hello%20Sohojogi,%20I%20want%20to%20book%20a%20home%20sample%20collection"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 p-3 text-emerald-800 transition shadow-2xs"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xs">
                <FiMessageCircle className="text-sm" />
              </div>
              <div className="text-left">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">WhatsApp এ বুক করুন</span>
                <span className="block text-xs sm:text-sm font-black text-emerald-900">+880 1822 333 444</span>
              </div>
            </a>

            <a
              href="tel:16454"
              className="flex items-center justify-center gap-2.5 rounded-xl border border-sky-200 bg-sky-50/60 hover:bg-sky-100/70 p-3 text-sky-800 transition shadow-2xs"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-white shadow-2xs">
                <FiPhone className="text-sm" />
              </div>
              <div className="text-left">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">সরাসরি কল দিয়ে অর্ডার</span>
                <span className="block text-xs sm:text-sm font-black text-sky-900">16454 / 09610010615</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 4. MOST BOOKED TESTS FROM HOME */}
      <section id="most-booked" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Most Booked Tests from Home
            </h2>
            <p className="text-xs text-slate-500 mb-0">
              বাসায় বসে নিয়মিত নমুনা সংগ্রহ ও নির্ভরযোগ্য ল্যাব রিপোর্ট সেবা
            </p>
          </div>
          <Link
            href="/eshastho/home-collection-tests/tests"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
          >
            <span>See All</span>
            <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOST_BOOKED_TESTS.slice(0, 4).map((test) => {
            const isSelected = selectedTests.some((t) => t.id === test.id);
            const testSlug = toTestSlug(test);
            return (
              <div
                key={test.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all text-left"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Link
                      href={`/eshastho/home-collection-tests/tests/${testSlug}`}
                      className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-2xs"
                    >
                      <MdOutlineScience className="w-5 h-5" />
                    </Link>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Includes {test.includes_count || 1} test
                    </span>
                  </div>

                  <Link
                    href={`/eshastho/home-collection-tests/tests/${testSlug}`}
                    className="text-sm font-extrabold text-slate-900 leading-snug mb-1.5 group-hover:text-emerald-700 transition block"
                  >
                    {test.name}
                  </Link>

                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-3">
                    <span className="text-emerald-600 font-semibold">✓ {test.partner_labs_count || 7}+ Trusted Labs Available</span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-lg font-black text-slate-900">৳{test.rate}</span>
                    {test.original_rate && (
                      <span className="text-xs text-slate-400 line-through">৳{test.original_rate}</span>
                    )}
                    {test.discount_percent && (
                      <span className="rounded-md bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-black text-rose-700">
                        {test.discount_percent}% OFF
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2.5">
                    <span className="flex items-center gap-1">
                      <FiClock className="text-slate-400" />
                      <span>{test.report_delivery_time}</span>
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-amber-600">
                      <FiStar className="fill-amber-400 text-amber-400" />
                      <span>{test.booked_times}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSelectTest(test)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-[#00796B] hover:bg-[#00695c] text-white shadow-2xs'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <FiCheck className="text-sm" />
                        <span>Added to Booking</span>
                      </>
                    ) : (
                      <span>Book Test</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. BROWSE TESTS BY TRUSTED LAB PARTNERS */}
      <section id="lab-partners" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Browse Tests by Trusted Lab Partners
            </h2>
            <p className="text-xs text-slate-500 mb-0">
              দেশের শীর্ষস্থানীয় ও আন্তর্জাতিক মানসম্মত ডায়াগনস্টিক ল্যাবসমূহ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {TRUSTED_LAB_PARTNERS.map((lab) => (
            <Link
              key={lab.slug}
              href={`/eshastho/home-collection-tests/tests?lab=${encodeURIComponent(lab.slug)}`}
              onClick={() => setSelectedLabName(lab.name)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:shadow-md hover:border-emerald-300 transition text-left group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-xl text-white font-extrabold text-xs shadow-2xs ${lab.color}`}>
                    {lab.initial}
                  </div>
                  <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
                    ★ {lab.rating}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition line-clamp-2 leading-snug mb-1">
                  {lab.name}
                </h4>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-emerald-700">
                <span>See all tests</span>
                <FiArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. AFFORDABLE HEALTH PACKAGES (DYNAMIC FROM DB) */}
      {promoPackages.length > 0 && (
        <section id="affordable-packages" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Affordable Health Packages
              </h2>
              <p className="text-xs text-slate-500 mb-0">
                প্যাকেজে এক সাথে সব প্রয়োজনীয় টেস্ট ও বিশেষ সাশ্রয়
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {promoPackages.map((pkg) => {
              const pkgCartId = 50000 + pkg.id;
              const isSelected = selectedTests.some((t) => t.id === pkgCartId);
              const testsCount =
                pkg.tests_included && Array.isArray(pkg.tests_included) ? pkg.tests_included.length : 1;
              const description =
                pkg.subtitle ||
                (pkg.tests_included && Array.isArray(pkg.tests_included)
                  ? pkg.tests_included.join(', ')
                  : 'Comprehensive Diagnostic Package');
              return (
                <div
                  key={pkg.id}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-md hover:border-emerald-300 transition text-left"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        Includes {testsCount} test{testsCount > 1 ? 's' : ''}
                      </span>
                      {pkg.discount_percent ? (
                        <span className="text-[10px] text-rose-600 font-black">
                          {pkg.discount_percent}% OFF
                        </span>
                      ) : null}
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 leading-snug mb-1 group-hover:text-emerald-700 transition">
                      {pkg.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 line-clamp-2 mb-3">{description}</p>

                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-lg font-black text-slate-900">৳{pkg.rate}</span>
                      {pkg.original_rate && (
                        <span className="text-xs text-slate-400 line-through">৳{pkg.original_rate}</span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2.5">
                      <span className="flex items-center gap-1">
                        <FiClock className="w-3 h-3 text-slate-400" />
                        <span>{pkg.report_delivery_time || 'Report in 12-24 hours'}</span>
                      </span>
                      {pkg.booked_count && (
                        <span className="text-amber-600 font-bold">★ {pkg.booked_count}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleSelectTest({
                          id: pkgCartId,
                          name: pkg.title,
                          rate: Number(pkg.rate),
                          specimen: 'Blood & Urine',
                          short_description: description,
                          report_delivery_time: pkg.report_delivery_time || 'Same Day',
                        })
                      }
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-[#00796B] hover:bg-[#00695c] text-white shadow-2xs'
                      }`}
                    >
                      {isSelected ? '✓ Added' : 'Book Package'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7. HOW WE WORK 4-STEP PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-1">How We Work</h2>
          <p className="text-xs text-slate-500 mb-0">
            নিরাপদ নমুনা সংগ্রহ থেকে শুরু করে ডিজিটাল রিপোর্ট ডেলিভারি পর্যন্ত ৪টি সহজ ধাপ
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_WE_WORK_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-md transition text-center relative"
            >
              <div className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border shadow-2xs ${item.color}`}>
                <item.IconComponent className="w-7 h-7" />
              </div>
              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-black text-slate-600 mb-1.5">
                STEP {item.step}
              </span>
              <h4 className="text-sm font-black text-slate-900 mb-1.5">{item.title}</h4>
              <p className="text-xs text-slate-500 leading-relaxed mb-0">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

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

export default function HomeCollectionTestsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-16 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <HomeCollectionContent />
    </React.Suspense>
  );
}
