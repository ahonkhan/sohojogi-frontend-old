"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import { diagnosticApi, locationApi } from '@/lib/api';

export default function DiagnosticCentersPage() {
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [page, setPage] = useState(1);

  const loadDiagnostics = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await diagnosticApi.getAll({
        search: search || undefined,
        district_id: districtId ? Number(districtId) : undefined,
        upazila_id: upazilaId ? Number(upazilaId) : undefined,
        page: targetPage,
      });

      setDiagnostics(res.data || []);
      setMeta(res.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error("Error loading diagnostics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(console.error);
    loadDiagnostics(1);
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
    loadDiagnostics(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDistrictId('');
    setUpazilaId('');
    diagnosticApi.getAll({ page: 1 }).then((res) => {
      setDiagnostics(res.data || []);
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
            <li aria-current="page" className="text-slate-700">ডায়াগনস্টিক সেন্টার</li>
          </ol>
        </nav>

        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <i className="bi bi-microscope text-sky-600"></i>
            <span>Diagnostic Center</span>
          </div>
          <h1 className="mb-2 text-2xl font-extrabold text-slate-900 sm:text-4xl">
            Find Diagnostic Centers Near You
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Discover trusted diagnostic centers for laboratory tests, medical investigations and healthcare services.
          </p>
        </div>

        {/* Filters Card */}
        <div className="card-tl mb-6 p-4 sm:p-6">
          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="label-tl text-xs text-slate-500">সেন্টারের নাম বা ঠিকানা</label>
              <div className="relative">
                <span className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"></span>
                <input
                  type="text"
                  className="input-tl pl-10"
                  placeholder="ডায়াগনস্টিক সেন্টারের নাম..."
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
                <i className="bi bi-funnel mr-1"></i> ফিল্টার প্রয়োগ করুন
              </button>
            </div>
          </form>
        </div>

        {/* Diagnostic Results Listing */}
        {loading ? (
          <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:lg:grid-cols-3">
            <CardGridSkeleton count={6} columns="" />
          </div>
        ) : diagnostics.length === 0 ? (
          <div className="card-tl p-10 text-center">
            <i className="bi bi-hospital mb-2 block text-4xl text-slate-500"></i>
            <h5 className="text-lg font-bold text-slate-900">কোনো ডায়াগনস্টিক সেন্টার পাওয়া যায়নি</h5>
            <p className="mb-3 text-sm text-slate-500">অনুগ্রহ করে ভিন্ন জেলা নির্বাচন করে পুনরায় অনুসন্ধান করুন।</p>
            <button className="btn-outline-success btn-sm" onClick={handleResetFilters}>
              সকল সেন্টার দেখুন
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {diagnostics.map((diag) => (
                <div key={diag.id}>
                  <div className="card-tl hover-elevate h-full overflow-hidden border-[#e2e8f0] transition-all duration-200">
                    {/* Top Accent Gradient Border */}
                    <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #14532D 0%, #10b981 100%)' }}></div>

                    <div className="flex flex-col p-4 sm:p-6">
                      {/* Top Header: Status & Timing */}
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="badge-green border border-emerald-200 text-[11px] font-semibold">
                            <span className="pulse-dot mr-1"></span>খোলা আছে
                          </span>
                        </div>
                        <span className="badge-slate border border-slate-200 font-medium text-[11px]">
                          <i className="bi bi-clock mr-1 text-blue-600"></i> {diag.opening_hours || 'সকাল ৮:০০ - রাত ১০:০০'}
                        </span>
                      </div>

                      {/* Main Center Info: Icon + Name + Location */}
                      <div className="mb-3 flex items-start gap-3">
                        <div
                          className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', fontSize: '1.5rem' }}
                        >
                          <i className="bi bi-droplet-half"></i>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="mb-1 truncate text-lg font-bold text-slate-900" title={diag.name}>
                            <Link href={`/eshastho/diagnostic-centers/${diag.slug}`} className="text-slate-900 no-underline hover:text-brand">
                              {diag.name}
                            </Link>
                          </h4>
                          <p className="mb-1 truncate text-sm text-slate-500" style={{ lineHeight: 1.4 }}>
                            <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i> {diag.address || (diag.district?.name ? `${diag.district.name}` : 'ধানমন্ডি, ঢাকা')}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="font-bold text-amber-500">
                              <i className="bi bi-star-fill mr-1"></i>4.8
                              <span className="ml-1 font-normal text-slate-500">(৮৫+ রিভিউ)</span>
                            </span>
                            <span>•</span>
                            <span className="font-medium text-emerald-600">
                              <i className="bi bi-check-circle-fill mr-1"></i>ডিজিটাল ল্যাব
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
                                {diag.chambers_count > 0 ? `${diag.chambers_count} জন ডাক্তার` : 'বিশেষজ্ঞ চেম্বার'}
                              </div>
                              <small className="block truncate text-[10px] text-slate-500">নিয়মিত রোগী দেখেন</small>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 p-2">
                            <i className="bi bi-house-heart-fill text-red-600" style={{ fontSize: '16px' }}></i>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-900">হোম স্যাম্পল</div>
                              <small className="block truncate text-[10px] text-slate-500">বাসা থেকে রক্ত সংগ্রহ</small>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Services / Tests Pills (with robust fallback) */}
                      <div className="mb-3">
                        <small className="mb-1.5 block text-[11px] font-bold text-slate-500">উপলব্ধ প্রধান টেস্টসমূহ:</small>
                        <div className="flex flex-wrap gap-1.5">
                          {(diag.services && diag.services.length > 0
                            ? diag.services.slice(0, 5)
                            : ['ডিজিটাল এক্স-রে', '৪ডি আল্ট্রাসনোগ্রাম', 'ইসিজি (ECG)', 'ব্লাড ও হরমোন টেস্ট', 'ইউরিন কালচার']
                          ).map((s: string, idx: number) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2 py-1 text-[11px] font-medium text-slate-900 shadow-2xs"
                            >
                              <i className="bi bi-check2 mr-1 text-blue-600"></i>{s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Health Card Discount Banner */}
                      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg px-3.5 py-2" style={{ background: '#f0fdf4', border: '1px dashed #86efac' }}>
                        <div className="flex min-w-0 items-center gap-2">
                          <i className="bi bi-credit-card-2-front shrink-0 text-emerald-600"></i>
                          <span className="truncate text-[11.5px] font-semibold text-slate-900">সহযোগী হেলথ কার্ডে টেস্ট ফি-তে ছাড়</span>
                        </div>
                        <span className="shrink-0 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">১৫-৩০% ছাড়</span>
                      </div>

                      {/* Action Footer */}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        {diag.phone_primary ? (
                          <a
                            href={`tel:${diag.phone_primary}`}
                            className="btn-outline btn-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-semibold"
                            title="সরাসরি কল করুন"
                          >
                            <i className="bi bi-telephone-fill text-emerald-600"></i>
                            <span>{diag.phone_primary}</span>
                          </a>
                        ) : (
                          <span className="text-sm text-slate-500">
                            <i className="bi bi-shield-check mr-1 text-emerald-600"></i>অনলাইন বুকিং
                          </span>
                        )}

                        <Link
                          href={`/eshastho/diagnostic-centers/${diag.slug}#doctors`}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-2xs transition-all duration-200 hover:opacity-90"
                          style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)' }}
                        >
                          <span>ডাক্তারবৃন্দ ও চেম্বার</span>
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
                  onClick={() => loadDiagnostics(page - 1)}
                >
                  &larr; পূর্ববর্তী
                </button>
                <span className="flex items-center px-3 text-sm text-slate-500">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-outline-success btn-sm"
                  disabled={page >= meta.last_page}
                  onClick={() => loadDiagnostics(page + 1)}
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
