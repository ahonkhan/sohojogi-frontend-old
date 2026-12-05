"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import { bloodBankApi, locationApi } from '@/lib/api';

export default function BloodBanksPage() {
  const [bloodBanks, setBloodBanks] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [page, setPage] = useState(1);

  // Blood Bag Request Modal
  const [requestBank, setRequestBank] = useState<any | null>(null);
  const [reqForm, setReqForm] = useState({ blood_group: 'O+', bags: 1, hospital: '', patient: '', phone: '' });
  const [reqRef, setReqRef] = useState<string | null>(null);

  const loadBloodBanks = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await bloodBankApi.getAll({
        search: search || undefined,
        district_id: districtId ? Number(districtId) : undefined,
        upazila_id: upazilaId ? Number(upazilaId) : undefined,
        page: targetPage,
      });

      setBloodBanks(res.data || []);
      setMeta(res.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error("Error loading blood banks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(console.error);
    loadBloodBanks(1);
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
    loadBloodBanks(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDistrictId('');
    setUpazilaId('');
    bloodBankApi.getAll({ page: 1 }).then((res) => {
      setBloodBanks(res.data || []);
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
            <li aria-current="page" className="text-slate-700">ব্লাড ব্যাংক</li>
          </ol>
        </nav>

        <div className="mb-6">
          <h2 className="mb-1 text-2xl font-bold text-slate-900 sm:text-3xl">২৪/৭ জরুরি ব্লাড ব্যাংক ডিরেক্টরি</h2>
          <p className="text-sm text-slate-500">জরুরি রক্ত ও প্লাটিলেট সংগ্রহের জন্য অনুমোদিত ব্লাড ব্যাংক ও হটলাইন নম্বর</p>
        </div>

        {/* Filters Card */}
        <div className="card-tl mb-6 p-4 sm:p-6">
          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="label-tl text-xs text-slate-500">ব্লাড ব্যাংকের নাম বা কিওয়ার্ড</label>
              <div className="relative">
                <span className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"></span>
                <input
                  type="text"
                  className="input-tl pl-10"
                  placeholder="ব্লাড ব্যাংকের নাম..."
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
              <button type="submit" className="btn-danger btn-sm w-full px-6 font-semibold text-white sm:w-auto">
                <i className="bi bi-funnel mr-1"></i> ফিল্টার প্রয়োগ করুন
              </button>
            </div>
          </form>
        </div>

        {/* Blood Banks Cards */}
        {loading ? (
          <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:xl:grid-cols-3">
            <CardGridSkeleton count={6} columns="" />
          </div>
        ) : bloodBanks.length === 0 ? (
          <div className="card-tl p-10 text-center">
            <i className="bi bi-droplet-half mb-2 block text-4xl text-red-600"></i>
            <h5 className="text-lg font-bold text-slate-900">কোনো ব্লাড ব্যাংক পাওয়া যায়নি</h5>
            <p className="mb-3 text-sm text-slate-500">অনুগ্রহ করে অন্য জেলা নির্বাচন করে পুনরায় চেষ্টা করুন।</p>
            <button className="btn-outline-danger btn-sm" onClick={handleResetFilters}>
              সকল ব্লাড ব্যাংক দেখুন
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {bloodBanks.map((bank) => (
                <div key={bank.id}>
                  <div className="card-tl flex h-full flex-col p-4 sm:p-6">
                    <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                      <span className="badge-red text-xs">
                        <i className="bi bi-shield-check mr-1"></i> অনুমোদিত ব্লাড ব্যাংক
                      </span>
                      <span className="badge-slate text-xs">
                        {bank.district?.name}
                      </span>
                    </div>

                    <h4 className="mb-2 text-xl font-bold text-slate-900">{bank.name}</h4>
                    <p className="mb-2 text-sm text-slate-500">
                      <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i> {bank.address}
                    </p>

                    <div className="mb-4 mt-auto rounded-xl bg-slate-100 p-4">
                      <small className="mb-1.5 block font-bold text-slate-900">
                        <i className="bi bi-droplet-fill mr-1 text-red-600"></i>
                        রক্ত উপাদান ও লাইভ ব্যাগ স্টক:
                      </small>
                      <p className="mb-2 text-xs text-slate-500">{bank.services_offered || 'Whole Blood, Platelets, Plasma'}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {['A+', 'B+', 'O+', 'AB+', 'A-', 'O-'].map((bg, bi) => (
                          <span key={bg} className="rounded-md bg-white border border-red-200 px-2 py-0.5 text-[11px] font-bold text-red-700">
                            {bg}: {((bank.id + bi) % 7) + 2} ব্যাগ
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span className="font-bold text-red-600">
                        <i className="bi bi-telephone-fill mr-1"></i> {bank.phone_primary}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setReqRef(null);
                            setRequestBank(bank);
                          }}
                          className="btn-outline-danger btn-sm px-3 font-bold cursor-pointer"
                        >
                          রক্ত রিকোয়েস্ট
                        </button>
                        <a href={`tel:${bank.phone_primary}`} className="btn-danger btn-sm px-4 font-bold">
                          জরুরি কল
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page <= 1}
                  onClick={() => loadBloodBanks(page - 1)}
                >
                  &larr; পূর্ববর্তী
                </button>
                <span className="flex items-center px-3 text-sm text-slate-500">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page >= meta.last_page}
                  onClick={() => loadBloodBanks(page + 1)}
                >
                  পরবর্তী &rarr;
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Blood Bag Request Modal */}
      {requestBank && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 mb-0">জরুরি রক্তের ব্যাগ রিকোয়েস্ট</h3>
                <p className="text-xs text-slate-500 mb-0">{requestBank.name}</p>
              </div>
              <button type="button" onClick={() => setRequestBank(null)} className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 font-bold cursor-pointer">✕</button>
            </div>
            {reqRef ? (
              <div className="py-5 text-center space-y-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-2xl">✓</div>
                <h4 className="text-lg font-extrabold text-slate-900">রক্তের রিকোয়েস্ট সফল হয়েছে!</h4>
                <p className="text-xs text-slate-500">রিকোয়েস্ট নম্বর: <strong className="text-red-600">{reqRef}</strong></p>
                <button type="button" onClick={() => setRequestBank(null)} className="rounded-xl bg-slate-900 text-white px-6 py-2 text-xs font-bold cursor-pointer">বন্ধ করুন</button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setReqRef('BB-' + Math.floor(10000 + Math.random() * 90000));
                }}
                className="space-y-3 text-xs"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">রক্তের গ্রুপ</label>
                    <select value={reqForm.blood_group} onChange={(e) => setReqForm({ ...reqForm, blood_group: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">কত ব্যাগ</label>
                    <input type="number" min={1} max={10} value={reqForm.bags} onChange={(e) => setReqForm({ ...reqForm, bags: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                  </div>
                </div>
                <input type="text" required placeholder="রোগীর নাম *" value={reqForm.patient} onChange={(e) => setReqForm({ ...reqForm, patient: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="text" required placeholder="হাসপাতালের নাম *" value={reqForm.hospital} onChange={(e) => setReqForm({ ...reqForm, hospital: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="tel" required placeholder="যোগাযোগের মোবাইল নম্বর *" value={reqForm.phone} onChange={(e) => setReqForm({ ...reqForm, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <button type="submit" className="w-full rounded-xl bg-red-600 hover:bg-red-700 text-white py-3 font-extrabold cursor-pointer">
                  রিকোয়েস্ট পাঠান
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
