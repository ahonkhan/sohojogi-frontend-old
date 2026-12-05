"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import DoctorCard from '@/components/DoctorCard';
import { DoctorGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import { doctorApi, locationApi } from '@/lib/api';

function DoctorsContent() {
  const searchParams = useSearchParams();
  const hospitalParam = searchParams.get('hospital') || searchParams.get('hospital_id') || '';
  const diagnosticParam = searchParams.get('diagnostic') || searchParams.get('diagnostic_id') || '';

  const [doctors, setDoctors] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [specializationId, setSpecializationId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [gender, setGender] = useState('');
  const [page, setPage] = useState(1);

  const loadDoctors = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await doctorApi.getAll({
        search: search || undefined,
        specialization_id: specializationId ? Number(specializationId) : undefined,
        district_id: districtId ? Number(districtId) : undefined,
        upazila_id: upazilaId ? Number(upazilaId) : undefined,
        gender: gender || undefined,
        hospital: hospitalParam || undefined,
        diagnostic: diagnosticParam || undefined,
        page: targetPage,
      });

      setDoctors(res.data || []);
      setMeta(res.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error("Error loading doctors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch of specializations and districts
    Promise.all([
      doctorApi.getSpecializations(),
      locationApi.getDistricts(),
    ]).then(([specs, dists]) => {
      setSpecializations(specs || []);
      setDistricts(dists || []);
    }).catch(console.error);

    loadDoctors(1);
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
    loadDoctors(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSpecializationId('');
    setDistrictId('');
    setUpazilaId('');
    setGender('');
    doctorApi.getAll({ page: 1 }).then((res) => {
      setDoctors(res.data || []);
      setMeta(res.meta || null);
      setPage(1);
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5">
        {/* Page Header */}
        <div className="mb-6">
          <nav aria-label="breadcrumb" className="mb-2">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
              <li><Link href="/" className="text-slate-500 hover:text-brand">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/" className="text-slate-500 hover:text-brand">eSastho</Link></li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-slate-900" aria-current="page">ডাক্তার তালিকা</li>
            </ol>
          </nav>
          <h2 className="mb-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">বিশেষজ্ঞ ডাক্তার ডিরেক্টরি</h2>
          <p className="mb-0 text-sm text-slate-500">বিএমডিসি ভেরিফাইড অভিজ্ঞ ডাক্তারদের প্রোফাইল ও চেম্বারের সময়সূচী</p>
          {(hospitalParam || diagnosticParam) && (
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                <i className="bi bi-hospital"></i>
                <span>ফিল্টার: {hospitalParam ? 'হাসপাতাল ভিত্তিক চেম্বার' : 'ডায়াগনস্টিক সেন্টার চেম্বার'}</span>
              </span>
              <Link href="/doctor" className="text-xs font-semibold text-rose-600 hover:underline">
                ✕ ফিল্টার মুছুন
              </Link>
            </div>
          )}
        </div>

        {/* Filter Card */}
        <div className="card-tl mb-8 p-5 sm:p-7">
          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-bold text-slate-900">ডাক্তারের নাম বা কিওয়ার্ড</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-0 top-0 flex h-full w-10 items-center justify-center text-slate-400">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="input-tl pl-10"
                  placeholder="নাম বা উপাধি দিয়ে খুঁজুন..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label className="mb-1.5 block text-sm font-bold text-slate-900">বিশেষজ্ঞ বিভাগ</label>
              <SearchableSelect
                options={specializations.map((spec) => ({
                  value: spec.id,
                  label: spec.bn_name ? `${spec.bn_name} (${spec.name})` : spec.name,
                }))}
                value={specializationId}
                onChange={(val) => setSpecializationId(val)}
                placeholder="সকল স্পেশালিটি"
                searchPlaceholder="স্পেশালিটি খুঁজুন..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-bold text-slate-900">জেলা</label>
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

            <div className="md:col-span-3">
              <label className="mb-1.5 block text-sm font-bold text-slate-900">উপজেলা</label>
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

            <div className="flex flex-col justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end sm:col-span-2 md:col-span-12">
              <button
                type="button"
                className="btn-outline w-full sm:w-auto"
                onClick={handleResetFilters}
              >
                রিসেট
              </button>
              <button
                type="submit"
                className="btn-primary w-full sm:w-auto"
              >
                <i className="bi bi-funnel mr-1.5"></i> ফিল্টার প্রয়োগ করুন
              </button>
            </div>
          </form>
        </div>

        {/* Doctor Results Listing */}
        {loading ? (
          <DoctorGridSkeleton count={8} />
        ) : doctors.length === 0 ? (
          <div className="card-tl mx-auto max-w-[480px] px-6 py-12 text-center">
            <i className="bi bi-person-x mb-3 block text-5xl text-slate-500"></i>
            <h5 className="mb-2 text-lg font-bold text-slate-900">কোনো ডাক্তার পাওয়া যায়নি</h5>
            <p className="mx-auto mb-4 max-w-[400px] text-sm text-slate-500">
              অনুগ্রহ করে ভিন্ন জেলা বা স্পেশালিটি নির্বাচন করে পুনরায় চেষ্টা করুন।
            </p>
            <button
              className="btn-outline-success w-full sm:w-auto"
              onClick={handleResetFilters}
            >
              সকল ডাক্তার দেখুন
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {doctors.map((doctor) => (
                <div key={doctor.id}>
                  <DoctorCard doctor={doctor} />
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {meta && meta.last_page > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  className="btn-sm btn-outline-success"
                  disabled={page <= 1}
                  onClick={() => loadDoctors(page - 1)}
                >
                  &larr; পূর্ববর্তী
                </button>
                <span className="flex items-center px-3 text-sm font-semibold text-slate-500">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-sm btn-outline-success"
                  disabled={page >= meta.last_page}
                  onClick={() => loadDoctors(page + 1)}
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

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="page-container py-12 text-center"><div className="spinner text-emerald-600" role="status"></div></div>}>
      <DoctorsContent />
    </Suspense>
  );
}
