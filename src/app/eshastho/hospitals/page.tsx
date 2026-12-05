"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import { hospitalApi, locationApi } from '@/lib/api';

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [page, setPage] = useState(1);

  const loadHospitals = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await hospitalApi.getAll({
        search: search || undefined,
        district_id: districtId ? Number(districtId) : undefined,
        upazila_id: upazilaId ? Number(upazilaId) : undefined,
        page: targetPage,
      });

      setHospitals(res.data || []);
      setMeta(res.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error("Error loading hospitals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(console.error);
    loadHospitals(1);
  }, []);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');

    if (dId) {
      try {
        const upz = await locationApi.getUpazilas(Number(dId));
        setUpazilas(upz || []);
      } catch (err) {
        console.error("Error loading upazilas:", err);
      }
    } else {
      setUpazilas([]);
    }
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadHospitals(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDistrictId('');
    setUpazilaId('');
    hospitalApi.getAll({ page: 1 }).then((res) => {
      setHospitals(res.data || []);
      setMeta(res.meta || null);
      setPage(1);
    });
  };

  return (
    <div className="bg-slate-50 py-12">
      <div className="page-container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6">
          <ol className="flex flex-wrap list-none gap-1 p-0 text-sm text-slate-500">
            <li><Link href="/" className="text-slate-500 no-underline hover:text-brand">Home</Link><span className="mx-1">/</span></li>
            <li><Link href="/" className="text-slate-500 no-underline hover:text-brand">eSastho</Link><span className="mx-1">/</span></li>
            <li aria-current="page" className="text-slate-700">হাসপাতাল ডিরেক্টরি</li>
          </ol>
        </nav>

        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
            <i className="bi bi-hospital text-emerald-600"></i>
            <span>Hospital</span>
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-slate-900 sm:text-4xl">
            Find Hospitals Near You
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Explore hospitals and healthcare facilities to find the right medical care when you need it.
          </p>
        </div>

        {/* Filters */}
        <div className="card-tl mb-6 p-4 sm:p-6">
          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="label-tl text-xs text-slate-500">হাসপাতালের নাম বা ঠিকানা</label>
              <div className="relative">
                <span className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"></span>
                <input
                  type="text"
                  className="input-tl pl-10"
                  placeholder="হাসপাতালের নাম লিখুন..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="label-tl text-xs text-slate-500">জেলা</label>
              <SearchableSelect
                options={districts.map((d) => ({
                  value: d.id,
                  label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                }))}
                value={districtId}
                onChange={handleDistrictChange}
                placeholder="সকল জেলা"
                searchPlaceholder="জেলা সার্চ করুন..."
              />
            </div>

            <div className="md:col-span-4">
              <label className="label-tl text-xs text-slate-500">উপজেলা</label>
              <SearchableSelect
                options={upazilas.map((u) => ({
                  value: u.id,
                  label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                }))}
                value={upazilaId}
                onChange={(val) => setUpazilaId(val)}
                disabled={!districtId || upazilas.length === 0}
                placeholder="সকল উপজেলা"
                searchPlaceholder="উপজেলা সার্চ করুন..."
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4 md:col-span-12">
              <button type="button" className="btn-outline btn-sm w-full px-3 sm:w-auto" onClick={handleResetFilters}>
                রিসেট
              </button>
              <button type="submit" className="btn-primary btn-sm w-full px-6 font-semibold text-white sm:w-auto">
                <i className="bi bi-funnel mr-1"></i> ফিল্টার করুন
              </button>
            </div>
          </form>
        </div>

        {/* Hospital Cards */}
        {loading ? (
          <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:lg:grid-cols-3">
            <CardGridSkeleton count={6} columns="" />
          </div>
        ) : hospitals.length === 0 ? (
          <div className="card-tl p-10 text-center">
            <i className="bi bi-building-slash mb-2 block text-4xl text-slate-500"></i>
            <h5 className="text-lg font-bold text-slate-900">কোনো হাসপাতাল পাওয়া যায়নি</h5>
            <p className="mb-3 text-sm text-slate-500">অন্য জেলা বা কিওয়ার্ড দিয়ে পুনরায় অনুসন্ধান করুন।</p>
            <button className="btn-outline-success btn-sm" onClick={handleResetFilters}>
              সকল হাসপাতাল দেখুন
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {hospitals.map((hosp) => (
                <div key={hosp.id}>
                  <div className="card-tl hover-elevate h-full overflow-hidden border-[#e2e8f0] transition-all duration-200">
                    {/* Top Accent Gradient Border */}
                    <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #14532D 0%, #059669 100%)' }}></div>

                    <div className="flex flex-col p-4 sm:p-6">
                      {/* Top Header: Status & Timing */}
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="badge-red border border-red-200 text-[11px] font-semibold">
                            <span className="pulse-dot-danger mr-1"></span>২৪/৭ ইমার্জেন্সি
                          </span>
                        </div>
                        <span className="badge-slate border border-slate-200 font-medium text-[11px]">
                          <i className="bi bi-clock mr-1 text-emerald-600"></i> {hosp.opening_hours || '24 Hours Open'}
                        </span>
                      </div>

                      {/* Main Hospital Info: Icon + Name + Location */}
                      <div className="mb-3 flex items-start gap-3">
                        <div
                          className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)', fontSize: '1.5rem' }}
                        >
                          <i className="bi bi-hospital"></i>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="mb-1 truncate text-lg font-bold text-slate-900" title={hosp.name}>
                            <Link href={`/eshastho/hospitals/${hosp.slug}`} className="text-slate-900 no-underline hover:text-brand">
                              {hosp.name}
                            </Link>
                          </h4>
                          <p className="mb-1 truncate text-sm text-slate-500" style={{ lineHeight: 1.4 }}>
                            <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i> {hosp.address || (hosp.district?.name ? `${hosp.district.name}` : 'ঢাকা')}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="font-bold text-amber-500">
                              <i className="bi bi-star-fill mr-1"></i>4.9
                              <span className="ml-1 font-normal text-slate-500">(১১০+ রিভিউ)</span>
                            </span>
                            <span>•</span>
                            <span className="font-medium text-emerald-600">
                              <i className="bi bi-shield-check mr-1"></i>বিশেষায়িত সেবা
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Features / Benefits Micro Row */}
                      <div className="mb-3 grid grid-cols-2 gap-2">
                        <div>
                          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 p-2">
                            <i className="bi bi-person-badge-fill text-emerald-600" style={{ fontSize: '16px' }}></i>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900">
                                {hosp.chambers_count > 0 ? `${hosp.chambers_count} জন বিশেষজ্ঞ` : 'বিশেষজ্ঞ চিকিৎসক'}
                              </div>
                              <small className="block truncate text-[10px] text-slate-500">নিয়মিত কনসালটেশন</small>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 p-2">
                            <i className="bi bi-truck-front-fill text-red-600" style={{ fontSize: '16px' }}></i>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900">অ্যাম্বুলেন্স সুবিধা</div>
                              <small className="block truncate text-[10px] text-slate-500">জরুরী কল সার্ভিস</small>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Facilities pills (with robust fallback) */}
                      <div className="mb-3">
                        <small className="mb-1.5 block text-[11px] font-bold text-slate-500">উপলব্ধ প্রধান সুবিধাসমূহ:</small>
                        <div className="flex flex-wrap gap-1.5">
                          {(hosp.facilities && hosp.facilities.length > 0
                            ? hosp.facilities.slice(0, 5)
                            : ['২৪/৭ জরুরী বিভাগ', 'আইসিইউ ও সিসিইউ (ICU/CCU)', 'মডার্ন অপারেশন থিয়েটার', 'ডিজিটাল ল্যাব ও এক্স-রে', 'ক্যাবিনের সুব্যবস্থা']
                          ).map((f: string, idx: number) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2 py-1 text-[11px] font-medium text-slate-900 shadow-2xs"
                            >
                              <i className="bi bi-check2 mr-1 text-emerald-600"></i>{f}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Health Card Discount Banner */}
                      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg px-3.5 py-2" style={{ background: '#f0fdf4', border: '1px dashed #86efac' }}>
                        <div className="flex min-w-0 items-center gap-2">
                          <i className="bi bi-credit-card-2-front shrink-0 text-emerald-600"></i>
                          <span className="truncate text-[11.5px] font-semibold text-slate-900">সহযোগী হেলথ কার্ডে কেবিনেট ও সেবায় ছাড়</span>
                        </div>
                        <span className="shrink-0 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">১০-২৫% ছাড়</span>
                      </div>

                      {/* Action Footer */}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        {hosp.phone_primary ? (
                          <a
                            href={`tel:${hosp.phone_primary}`}
                            className="btn-outline btn-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold"
                            title="সরাসরি কল করুন"
                          >
                            <i className="bi bi-telephone-fill text-emerald-600"></i>
                            <span>{hosp.phone_primary}</span>
                          </a>
                        ) : (
                          <span className="text-sm text-slate-500">
                            <i className="bi bi-shield-check mr-1 text-emerald-600"></i>ভেরিফাইড প্রতিষ্ঠান
                          </span>
                        )}

                        <Link
                          href={`/eshastho/hospitals/${hosp.slug}#doctors`}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-2xs transition-all duration-200 hover:opacity-90"
                          style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)' }}
                        >
                          <span>ডাক্তারবৃন্দ ও অ্যাপয়েন্টমেন্ট</span>
                          <i className="bi bi-arrow-right"></i>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {meta && meta.last_page > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  className="btn-outline-success btn-sm"
                  disabled={page <= 1}
                  onClick={() => loadHospitals(page - 1)}
                >
                  &larr; পূর্ববর্তী
                </button>
                <span className="flex items-center px-3 text-sm text-slate-500">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-outline-success btn-sm"
                  disabled={page >= meta.last_page}
                  onClick={() => loadHospitals(page + 1)}
                >
                  পরবর্তী &rarr;
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
