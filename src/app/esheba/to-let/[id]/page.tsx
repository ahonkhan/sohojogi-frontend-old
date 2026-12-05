'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { eshebaApi } from '@/lib/api';
import {
  FiMapPin,
  FiPhone,
  FiCalendar,
  FiCheckCircle,
  FiChevronRight,
  FiMaximize,
  FiLayers,
  FiShield,
  FiShare2,
} from 'react-icons/fi';

function ToLetDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [property, setProperty] = useState<any | null>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visitDate, setVisitDate] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitScheduled, setVisitScheduled] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        const res = await eshebaApi.getToLetDetail(id).catch(() => null);
        if (res?.data) {
          setProperty(res.data);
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
        <div className="inline-block w-8 h-8 border-4 border-sky-700 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#f8fafc] py-20 px-4 text-center">
        <h1 className="text-xl font-black text-slate-900 mb-2">প্রোপার্টি খুঁজে পাওয়া যায়নি</h1>
        <Link href="/esheba/to-let" className="rounded-xl bg-sky-700 text-white px-5 py-2.5 text-xs font-bold">
          সব টু-লেট দেখুন
        </Link>
      </div>
    );
  }

  const coverImg =
    property.images?.[0] ||
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=900&q=80';

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      <div className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500">
          <Link href="/" className="hover:text-sky-700">হোম</Link>
          <FiChevronRight />
          <Link href="/esheba/to-let" className="hover:text-sky-700">টু-লেট</Link>
          <FiChevronRight />
          <span className="font-bold text-slate-900 truncate">{property.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT DETAIL COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
              <div className="relative h-64 sm:h-88 bg-slate-100">
                <img src={coverImg} alt={property.title} className="h-full w-full object-cover" />
                <span className="absolute top-4 left-4 rounded-full bg-sky-700 text-white px-3.5 py-1 text-xs font-bold shadow">
                  {property.type_label || 'ফ্ল্যাট'}
                </span>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 mb-1.5">{property.title}</h1>
                    <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mb-0">
                      <FiMapPin className="text-rose-500" />
                      <span>{property.location}</span>
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-2xl font-black text-sky-800 block">
                      ৳{Number(property.rent).toLocaleString()} / মাস
                    </span>
                    <span className="text-xs text-slate-500">অ্যাডভান্স: {property.advance || 'আলোচনা সাপেক্ষে'}</span>
                  </div>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl bg-slate-50 border border-slate-100 p-4 text-center text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">বেডরুম</span>
                    <strong className="text-slate-900 text-sm">{property.bedrooms || 2} টি</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">বাথরুম</span>
                    <strong className="text-slate-900 text-sm">{property.bathrooms || 2} টি</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">বারান্দা</span>
                    <strong className="text-slate-900 text-sm">{property.balconies || 1} টি</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">ফ্লোর</span>
                    <strong className="text-slate-900 text-sm">{property.floor || '২য় তলা'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">আয়তন</span>
                    <strong className="text-slate-900 text-sm">{property.size_sqft || 900} sqft</strong>
                  </div>
                </div>

                {/* Amenities */}
                {Array.isArray(property.features) && property.features.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-sm font-black text-slate-900 mb-3">সুবিধাসমূহ (Amenities)</h2>
                    <div className="flex flex-wrap gap-2">
                      {property.features.map((f: string, idx: number) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800"
                        >
                          <FiCheckCircle className="w-3.5 h-3.5" /> {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT STICKY CONTACT & SCHEDULE VISIT */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-16">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">বাড়িওয়ালা / যোগাযোগ</span>
                <h3 className="text-base font-black text-slate-900 mb-1">
                  {property.contact_person || 'বাড়িওয়ালা'}
                </h3>
                <a
                  href={`tel:${property.contact_phone}`}
                  className="inline-flex items-center gap-2 w-full justify-center rounded-xl bg-sky-700 hover:bg-sky-800 text-white py-2.5 text-xs sm:text-sm font-bold shadow-xs transition mt-2"
                >
                  <FiPhone /> কল করুন: {property.contact_phone}
                </a>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-black text-slate-900 mb-2.5 flex items-center gap-1.5">
                  <FiCalendar className="text-sky-700" />
                  <span>বাসা দেখার সময় বুক করুন (Schedule Visit)</span>
                </h4>

                {visitScheduled ? (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center text-xs text-emerald-800 font-bold">
                    ✓ আপনার ভিজিট রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে! বাড়িওয়ালা শীঘ্রই কল করবেন।
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setVisitScheduled(true);
                    }}
                    className="space-y-2.5 text-xs"
                  >
                    <input
                      type="text"
                      required
                      placeholder="আপনার নাম"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="মোবাইল নম্বর"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <input
                      type="date"
                      required
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 font-bold cursor-pointer"
                    >
                      ভিজিট শিডিউল করুন
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <section className="pt-4">
            <h2 className="text-lg font-black text-slate-900 mb-4">অনুরূপ আরও বাসা</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {similar.map((s) => (
                <Link
                  key={s.id}
                  href={`/esheba/to-let/${s.id}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-sky-300 transition block"
                >
                  <h3 className="text-sm font-extrabold text-slate-900 truncate mb-1">{s.title}</h3>
                  <p className="text-xs text-slate-500 mb-2">{s.location}</p>
                  <span className="text-sm font-black text-sky-800">৳{Number(s.rent).toLocaleString()} / মাস</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ToLetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-sky-700 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <ToLetDetailContent params={params} />
    </React.Suspense>
  );
}
