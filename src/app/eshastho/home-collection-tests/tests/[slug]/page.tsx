'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { homeCollectionApi } from '@/lib/api';
import {
  DiagnosticTest,
  MOST_BOOKED_TESTS,
  TRUSTED_LAB_PARTNERS,
  toTestSlug,
  useHomeCollectionCart,
} from '@/lib/homeCollectionData';
import HomeCollectionBookingDrawer from '@/components/eshastho/HomeCollectionBookingDrawer';
import {
  FiCheck,
  FiClock,
  FiDroplet,
  FiHome,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiShield,
  FiTruck,
  FiCheckCircle,
  FiInfo,
} from 'react-icons/fi';
import { MdOutlineScience, MdBiotech } from 'react-icons/md';

const TEST_FAQS = [
  {
    q: 'হোম স্যাম্পল কালেকশন কীভাবে কাজ করে?',
    a: 'অর্ডার নিশ্চিত করার পর আমাদের প্রশিক্ষিত ও ভ্যাকসিনেটেড ফ্লেবোটোমিস্ট নির্ধারিত সময়ে আপনার বাসা বা অফিসে গিয়ে জীবাণুমুক্ত ভায়ালে নমুনা সংগ্রহ করবেন।',
  },
  {
    q: 'রিপোর্ট কতক্ষণের মধ্যে ও কীভাবে পাওয়া যাবে?',
    a: 'ল্যাবে পরীক্ষা সম্পন্ন হওয়ার পর নির্ধারিত সময়ের মধ্যেই আপনার অ্যাকাউন্ট ড্যাশবোর্ড এবং হোয়াটসঅ্যাপ/এসএমএস-এর মাধ্যমে ডিজিটাল রিপোর্ট (PDF) পাঠানো হবে।',
  },
  {
    q: 'পরীক্ষার আগে কি খালি পেটে থাকতে হবে?',
    a: 'টেস্টের ধরন অনুযায়ী প্রস্তুতি ভিন্ন হয়। ফাস্টিং লিপিড বা FBS-এর ক্ষেত্রে ১০-১২ ঘণ্টা খালি পেটে থাকতে হয়, তবে CBC-এর মতো সাধারণ রক্ত পরীক্ষায় খালি পেটে থাকার প্রয়োজন নেই।',
  },
  {
    q: 'ল্যাব পার্টনার পরিবর্তন করলে কি দাম পরিবর্তন হয়?',
    a: 'হ্যাঁ, প্রতিটি ডায়াগনস্টিক সেন্টারের নিজস্ব রেট রয়েছে। নিচের "Compare Lab Prices" তালিকা থেকে আপনার পছন্দের ল্যাব ও মূল্য বেছে নিতে পারবেন।',
  },
];

function SingleTestDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const {
    selectedTests,
    removeSelectedTest,
    clearCart,
    selectedLabName,
    setSelectedLabName,
    toggleSelectTest,
  } = useHomeCollectionCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [test, setTest] = useState<DiagnosticTest | null>(null);
  const [loading, setLoading] = useState(true);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    async function loadTestDetail() {
      try {
        setLoading(true);
        const res = await homeCollectionApi.getTestBySlug(slug).catch(() => null);
        if (res) {
          setTest({
            ...res,
            rate: Number(res.rate) || 350,
            original_rate: Math.round((Number(res.rate) || 350) * 1.3),
            discount_percent: 25,
          });
          return;
        }
        // Fallback to curated list if slug matches
        const fallback = MOST_BOOKED_TESTS.find(
          (t) => t.slug === slug || String(t.id) === slug
        );
        if (fallback) {
          setTest({
            ...fallback,
            prices: TRUSTED_LAB_PARTNERS.slice(0, 5).map((lab, idx) => ({
              id: idx + 1,
              center_id: idx + 1,
              center_name: lab.name,
              center_slug: lab.slug,
              price: fallback.rate + idx * 50,
              original_price: (fallback.original_rate || fallback.rate + 150) + idx * 50,
              home_collection_charge: 100,
            })),
            related_tests: MOST_BOOKED_TESTS.filter((t) => t.id !== fallback.id).slice(0, 4),
          });
        }
      } finally {
        setLoading(false);
      }
    }
    loadTestDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-3">টেস্টের বিস্তারিত তথ্য লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-20 px-4 text-center">
        <MdOutlineScience className="mx-auto text-5xl text-slate-300 mb-3" />
        <h1 className="text-xl font-black text-slate-900 mb-2">টেস্টটি খুঁজে পাওয়া যায়নি</h1>
        <p className="text-xs text-slate-500 mb-5">দুঃখিত, এই নামে কোনো ডায়াগনস্টিক টেস্ট পাওয়া যায়নি।</p>
        <Link
          href="/eshastho/home-collection-tests/tests"
          className="inline-flex items-center gap-2 rounded-xl bg-[#00796B] text-white px-5 py-2.5 text-xs font-bold hover:bg-[#00695c]"
        >
          সকল টেস্ট দেখুন
        </Link>
      </div>
    );
  }

  const isSelected = selectedTests.some((t) => t.id === test.id);
  const labPrices = test.prices && test.prices.length > 0
    ? test.prices
    : [
        {
          id: 0,
          center_name: 'Sohojogi Best Lab',
          price: test.rate,
          original_price: test.original_rate || Math.round(test.rate * 1.3),
          home_collection_charge: 100,
        },
      ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-28">
      {/* Sub-header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-13 overflow-x-auto no-scrollbar gap-6 text-xs sm:text-sm font-semibold text-slate-600">
            <Link href="/eshastho/home-collection-tests" className="hover:text-emerald-700 whitespace-nowrap flex items-center gap-1.5 transition">
              <FiHome className="text-emerald-600" />
              <span>Lab Home</span>
            </Link>
            <Link href="/eshastho/home-collection-tests/tests" className="hover:text-emerald-700 whitespace-nowrap transition">
              All Tests
            </Link>
            <a href="#compare-labs" className="hover:text-emerald-700 whitespace-nowrap transition">
              Compare Lab Prices
            </a>
            <a href="#overview" className="hover:text-emerald-700 whitespace-nowrap transition">
              Overview & Preparation
            </a>
            <a href="#faq" className="hover:text-emerald-700 whitespace-nowrap transition">
              FAQ
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <FiChevronRight className="w-3.5 h-3.5" />
          <Link href="/eshastho/home-collection-tests" className="hover:text-emerald-700">Lab Test</Link>
          <FiChevronRight className="w-3.5 h-3.5" />
          <Link href="/eshastho/home-collection-tests/tests" className="hover:text-emerald-700">Tests</Link>
          <FiChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-slate-800">{test.name}</span>
        </nav>

        {/* Test Header Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700">
                <MdOutlineScience className="w-9 h-9" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {test.category_name && (
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {test.category_name}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                    <FiDroplet className="w-3 h-3" /> {test.specimen}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    <FiClock className="w-3 h-3" /> {test.report_delivery_time || '12-24 Hours'}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 mb-2">
                  {test.name}
                </h1>

                {test.short_description && (
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed mb-0">
                    {test.short_description}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:text-right shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
              <div className="flex lg:justify-end items-baseline gap-2.5 mb-2">
                <span className="text-2xl sm:text-3xl font-black text-slate-900">
                  ৳{Number(test.rate).toLocaleString()}
                </span>
                {test.original_rate && (
                  <span className="text-sm text-slate-400 line-through">
                    ৳{Number(test.original_rate).toLocaleString()}
                  </span>
                )}
                {test.discount_percent && (
                  <span className="rounded-md bg-rose-500 px-2 py-0.5 text-[11px] font-black text-white">
                    {test.discount_percent}% OFF
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                ✓ Home Sample Collection Available
              </p>
              <button
                type="button"
                onClick={() => toggleSelectTest(test)}
                className={`w-full sm:w-auto rounded-xl px-7 py-3 text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                  isSelected
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#00796B] hover:bg-[#00695c] text-white'
                }`}
              >
                {isSelected ? (
                  <>
                    <FiCheck className="text-base" />
                    <span>Added to Booking</span>
                  </>
                ) : (
                  <span>Book Test Now</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Compare Lab Prices */}
        <section id="compare-labs" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-4">
            <h2 className="text-lg font-black text-slate-900 mb-1">
              Compare Lab Prices ({labPrices.length} Labs)
            </h2>
            <p className="text-xs text-slate-500 mb-0">
              আপনার পছন্দের ডায়াগনস্টিক সেন্টার ও মূল্য নির্বাচন করে সরাসরি বুক করুন
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {labPrices.map((lp, idx) => (
              <div
                key={lp.id ?? idx}
                className="flex items-center justify-between rounded-2xl border border-slate-200/90 p-4 hover:border-emerald-400 transition bg-slate-50/40"
              >
                <div className="min-w-0 pr-3">
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate mb-0.5">
                    {lp.center_name}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate mb-1.5">
                    {lp.address || 'Dhaka, Bangladesh'}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-black text-emerald-800">
                      ৳{Number(lp.price).toLocaleString()}
                    </span>
                    {lp.original_price && lp.original_price > lp.price && (
                      <span className="text-[11px] text-slate-400 line-through">
                        ৳{Number(lp.original_price).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLabName(lp.center_name);
                    if (!selectedTests.some((t) => t.id === test.id)) {
                      toggleSelectTest({ ...test, rate: Number(lp.price) });
                    }
                    setIsCheckoutOpen(true);
                  }}
                  className="shrink-0 rounded-xl bg-[#00796B] hover:bg-[#00695c] text-white px-3.5 py-2 text-xs font-bold cursor-pointer transition"
                >
                  Select & Book
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Overview & Preparation */}
        <section id="overview" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
              <FiInfo className="text-emerald-700" />
              <span>Test Overview</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              {test.short_description ||
                `${test.name} একটি গুরুত্বপূর্ণ ডায়াগনস্টিক ল্যাব টেস্ট যা শরীরের স্বাস্থ্য অবস্থা নির্ণয় ও চিকিৎসকদের সঠিক সিদ্ধান্ত নিতে সহায়তা করে।`}
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-slate-400 block mb-0.5">Sample Type</span>
                <span className="font-bold text-slate-900">{test.specimen}</span>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-slate-400 block mb-0.5">Report Delivery</span>
                <span className="font-bold text-slate-900">{test.report_delivery_time || '12-24 Hours'}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base sm:text-lg font-black text-slate-900 mb-3 flex items-center gap-2">
              <FiShield className="text-emerald-700" />
              <span>Preparation Instructions</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 pl-0 list-none mb-0">
              {(test.preparation_instructions && test.preparation_instructions.length > 0
                ? test.preparation_instructions
                : ['No special fasting or preparation required unless advised by your physician.']
              ).map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <FiCheckCircle className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How Our Test Process Works */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-lg font-black text-slate-900 mb-5 text-center">
            How our test process works!
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '1', title: 'Sample Collect', desc: 'সার্টিফাইড ফ্লেবোটোমিস্ট বাসা থেকে নিরাপদে নমুনা সংগ্রহ করেন।', Icon: MdOutlineScience, color: 'bg-amber-50 text-amber-800 border-amber-200' },
              { step: '2', title: 'Sample Storage', desc: 'কোল্ড-চেইন বক্সে নিরাপদ তাপমাত্রায় নমুনা সংরক্ষণ করা হয়।', Icon: FiTruck, color: 'bg-sky-50 text-sky-800 border-sky-200' },
              { step: '3', title: 'High-Tech Lab Facility', desc: 'আধুনিক অটোমেটেড অ্যানালাইজারে নির্ভরযোগ্য পরীক্ষা সম্পন্ন হয়।', Icon: MdBiotech, color: 'bg-rose-50 text-rose-800 border-rose-200' },
              { step: '4', title: 'Accurate Digital Reports', desc: 'ভেরিফায়েড ডিজিটাল রিপোর্ট অনলাইনে ও হোয়াটসঅ্যাপে পান।', Icon: FiCheckCircle, color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 text-center">
                <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${s.color}`}>
                  <s.Icon className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-1">{s.title}</h3>
                <p className="text-[11px] text-slate-500 mb-0 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recommended / Related Tests */}
        {test.related_tests && test.related_tests.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-900 mb-0">Recommended for You</h2>
              <Link href="/eshastho/home-collection-tests/tests" className="text-xs font-bold text-emerald-700 hover:underline">
                See All Tests →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {test.related_tests.map((rt) => {
                const rtSelected = selectedTests.some((t) => t.id === rt.id);
                return (
                  <div key={rt.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/eshastho/home-collection-tests/tests/${toTestSlug(rt)}`}
                        className="text-sm font-extrabold text-slate-900 hover:text-emerald-700 block mb-1"
                      >
                        {rt.name}
                      </Link>
                      <p className="text-[11px] text-slate-500 mb-2">{rt.specimen}</p>
                      <span className="text-base font-black text-slate-900 block mb-3">
                        ৳{Number(rt.rate).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSelectTest(rt)}
                      className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                        rtSelected ? 'bg-emerald-700 text-white' : 'bg-[#00796B] hover:bg-[#00695c] text-white'
                      }`}
                    >
                      {rtSelected ? '✓ Added' : 'Book Test'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-lg font-black text-slate-900 mb-4">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {TEST_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="rounded-2xl border border-slate-200/80 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <FiChevronUp className="shrink-0" /> : <FiChevronDown className="shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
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

export default function SingleTestDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <SingleTestDetailContent params={params} />
    </React.Suspense>
  );
}
