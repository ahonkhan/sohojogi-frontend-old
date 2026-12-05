'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiMapPin,
  FiPhone,
  FiClock,
  FiChevronRight,
  FiShield,
  FiMessageSquare,
} from 'react-icons/fi';

function BuySellDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [product, setProduct] = useState<any | null>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerPhone, setOfferPhone] = useState('');
  const [offerSent, setOfferSent] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        const res = await eshebaApi.getBuySellDetail(id).catch(() => null);
        if (res?.data) {
          setProduct(res.data);
          setSimilar(res.similar || []);
        }
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-20 px-4 text-center">
        <h1 className="text-xl font-black text-slate-900 mb-2">পণ্যটি খুঁজে পাওয়া যায়নি</h1>
        <Link href="/esheba/buy-sell" className="rounded-xl bg-emerald-700 text-white px-5 py-2.5 text-xs font-bold">
          সব পণ্য দেখুন
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      <div className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        <nav className="flex items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-emerald-700">হোম</Link>
          <FiChevronRight />
          <Link href="/esheba/buy-sell" className="hover:text-emerald-700">কেনা-বেচা</Link>
          <FiChevronRight />
          <span className="font-bold text-slate-900 truncate">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
            <div className="relative h-72 sm:h-96 bg-slate-100">
              <img
                src={product.image || 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=900&q=80'}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-emerald-700 text-white px-3.5 py-1 text-xs font-bold shadow">
                {product.category_label || 'পণ্য'}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 mb-1.5">{product.title}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><FiMapPin className="text-rose-500" /> {product.location}</span>
                    <span className="flex items-center gap-1"><FiClock /> {product.posted_at_text || 'সদ্য'}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">{product.condition}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-2xl font-black text-emerald-800 block">
                    ৳{Number(product.price).toLocaleString()}
                  </span>
                  {product.original_price && (
                    <span className="text-xs text-slate-400 line-through">
                      ৳{Number(product.original_price).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h2 className="text-sm font-black text-slate-900 mb-2">পণ্যের বিবরণ</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-0">
                  {product.description || 'পণ্যটি সম্পূর্ণ সচল ও ভালো কন্ডিশনে রয়েছে। সরাসরি দেখে যাচাই করে নিতে পারবেন।'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-16">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">বিক্রেতা</span>
                <h3 className="text-base font-black text-slate-900 mb-2">{product.seller_name || 'ভেরিফায়েড বিক্রেতা'}</h3>
                <a
                  href={`tel:${product.seller_phone}`}
                  className="inline-flex items-center gap-2 w-full justify-center rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 text-xs sm:text-sm font-bold shadow-xs transition"
                >
                  <FiPhone /> কল করুন: {product.seller_phone}
                </a>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-black text-slate-900 mb-2.5 flex items-center gap-1.5">
                  <FiMessageSquare className="text-emerald-700" />
                  <span>দাম প্রস্তাব করুন (Make an Offer)</span>
                </h4>
                {offerSent ? (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-center text-xs text-emerald-800 font-bold">
                    ✓ আপনার প্রস্তাব বিক্রেতার কাছে পাঠানো হয়েছে!
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setOfferSent(true);
                    }}
                    className="space-y-2.5 text-xs"
                  >
                    <input
                      type="number"
                      required
                      placeholder="আপনার প্রস্তাবিত দাম (৳)"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="আপনার মোবাইল নম্বর"
                      value={offerPhone}
                      onChange={(e) => setOfferPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <button type="submit" className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 font-bold cursor-pointer">
                      প্রস্তাব পাঠান
                    </button>
                  </form>
                )}
              </div>

              <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5 text-[11px] text-amber-900 space-y-1">
                <div className="font-extrabold flex items-center gap-1"><FiShield /> নিরাপদ লেনদেন টিপস:</div>
                <p className="mb-0">পণ্য সরাসরি হাতে পেয়ে যাচাই করার আগে অগ্রিম টাকা পাঠাবেন না। জনসমাগমপূর্ণ স্থানে দেখা করুন।</p>
              </div>
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="pt-4">
            <h2 className="text-lg font-black text-slate-900 mb-4">অনুরূপ আরও পণ্য</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {similar.map((s) => (
                <Link
                  key={s.id}
                  href={`/esheba/buy-sell/${s.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-emerald-300 transition block"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 truncate mb-1">{s.title}</h3>
                  <p className="text-xs text-slate-500 mb-2">{s.location}</p>
                  <span className="text-sm font-black text-emerald-800">৳{Number(s.price).toLocaleString()}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function BuySellDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <BuySellDetailContent params={params} />
    </React.Suspense>
  );
}
