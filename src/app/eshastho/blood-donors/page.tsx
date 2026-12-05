"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import { bloodDonorApi, locationApi } from '@/lib/api';

function BloodDonorsContent() {
  const searchParams = useSearchParams();
  const initialGroup = searchParams.get('blood_group') || '';

  const [donors, setDonors] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters state
  const [bloodGroup, setBloodGroup] = useState<string>(initialGroup);
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [isAvailableOnly, setIsAvailableOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [revealedPhones, setRevealedPhones] = useState<Record<string | number, boolean>>({});

  const formatMaskedPhone = (phone?: string) => {
    if (!phone) return '01*********';
    const cleaned = phone.trim();
    if (cleaned.length >= 7) {
      return cleaned.slice(0, 7) + '****';
    }
    return cleaned.slice(0, 3) + '*****';
  };

  const loadDonors = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await bloodDonorApi.getAll({
        blood_group: bloodGroup || undefined,
        district_id: districtId ? Number(districtId) : undefined,
        upazila_id: upazilaId ? Number(upazilaId) : undefined,
        is_available: isAvailableOnly ? true : undefined,
        page: targetPage,
      });

      setDonors(res.data || []);
      setMeta(res.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error("Error loading donors:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(console.error);
    loadDonors(1);
  }, [bloodGroup]);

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
    loadDonors(1);
  };

  const handleResetFilters = () => {
    setBloodGroup('');
    setDistrictId('');
    setUpazilaId('');
    setIsAvailableOnly(false);
    bloodDonorApi.getAll({ page: 1 }).then((res) => {
      setDonors(res.data || []);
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
            <li aria-current="page" className="text-slate-700">ব্লাড ডোনার ডিরেক্টরি</li>
          </ol>
        </nav>

        <div className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-danger shadow-sm">
            <i className="bi bi-droplet-fill text-danger"></i>
            <span>Blood Donor</span>
          </div>
          <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Donate Blood, Save Lives
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Find blood donors near you and be the reason someone gets a second chance at life.
          </p>
          <div className="mt-4 flex justify-center">
            <Link
              href="/eshastho/blood-donors/join"
              className="btn-danger inline-flex items-center gap-2 rounded-full px-6 py-2 text-[0.9rem] font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md"
            >
              <i className="bi bi-heart-pulse-fill"></i>
              <span>রক্তদাতা হিসেবে যুক্ত হন</span>
            </Link>
          </div>
        </div>

        {/* Quick Blood Group Filter Pills */}
        <div className="card-tl mb-6 p-4 sm:p-5">
          <div className="mb-2 text-sm font-bold text-slate-500">রক্তের গ্রুপ নির্বাচন করুন:</div>
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn btn-sm rounded-xl px-3 py-1.5 font-bold ${bloodGroup === '' ? 'bg-red-600 text-white' : 'btn-outline-danger'}`}
              onClick={() => setBloodGroup('')}
            >
              সকল গ্রুপ
            </button>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
              <button
                key={bg}
                type="button"
                className={`btn btn-sm rounded-xl px-3 py-1.5 font-bold ${bloodGroup === bg ? 'bg-red-600 text-white' : 'btn-outline-danger'}`}
                onClick={() => setBloodGroup(bg)}
              >
                {bg}
              </button>
            ))}
          </div>

          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-12">
            <div className="md:col-span-5">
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

            <div className="md:col-span-5">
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

            <div className="flex items-end md:col-span-2">
              <button type="submit" className="btn-danger w-full font-semibold text-white">
                <i className="bi bi-search mr-1"></i> সার্চ
              </button>
            </div>
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="[&>div]:grid [&>div]:grid-cols-1 [&>div]:gap-6 [&>div]:md:grid-cols-2 [&>div]:lg:grid-cols-3">
            <CardGridSkeleton count={6} columns="" />
          </div>
        ) : donors.length === 0 ? (
          <div className="card-tl p-10 text-center">
            <i className="bi bi-person-x mb-2 block text-4xl text-red-600"></i>
            <h5 className="text-lg font-bold text-slate-900">কোনো রক্তদাতা পাওয়া যায়নি</h5>
            <p className="mb-3 text-sm text-slate-500">ভিন্ন গ্রুপ বা অন্য জেলা নির্বাচন করে পুনরায় অনুসন্ধান করুন।</p>
            <button className="btn-outline-danger btn-sm" onClick={handleResetFilters}>
              সকল রক্তদাতা দেখুন
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {donors.map((donor, idx) => {
                const isReady = donor.is_available && donor.is_eligible;
                const donorPhoto = donor.photo || donor.avatar || `/assets/images/donors/donor_${(idx % 4) + 1}.jpg`;
                const isRevealed = Boolean(revealedPhones[donor.id]);
                const donationTimes = donor.total_donations || (idx % 3 === 0 ? 5 : idx % 2 === 0 ? 3 : 4);

                return (
                  <div key={donor.id} className="h-full">
                    <div className="group relative flex h-full flex-col justify-between rounded-3xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_12px_28px_-6px_rgba(16,185,129,0.16)]">
                      <div>
                        {/* Top Portrait Image Frame */}
                        <div className="relative mb-3.5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-emerald-200/60 bg-emerald-50/40">
                          <img
                            src={donorPhoto}
                            alt={donor.full_name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `/assets/images/donors/donor_${(idx % 4) + 1}.jpg`;
                            }}
                          />

                          {/* Floating Red Blood Group Badge in Top-Right */}
                          <div className="absolute top-2.5 right-2.5 z-10 flex items-center justify-center rounded-xl bg-red-600 px-3 py-1 text-xs sm:text-sm font-black text-white shadow-md">
                            {donor.blood_group}
                          </div>
                        </div>

                        {/* Available Badge Centered Under Photo */}
                        <div className="mb-2.5 flex justify-center">
                          {isReady ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-0.5 text-xs font-bold text-emerald-700 shadow-2xs">
                              <i className="bi bi-check-circle-fill text-[11px] text-emerald-600" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-500">
                              <i className="bi bi-clock-history text-[11px]" />
                              On Break
                            </span>
                          )}
                        </div>

                        {/* Donor Name */}
                        <h3 className="mb-1 truncate text-center text-base sm:text-[17px] font-bold text-slate-900" title={donor.full_name}>
                          {donor.full_name}
                        </h3>

                        {/* Location */}
                        <p className="mb-1 flex items-center justify-center gap-1 text-xs sm:text-sm font-medium text-slate-500">
                          <i className="bi bi-geo-alt-fill text-slate-400 text-xs" />
                          <span>{donor.upazila?.name ? `${donor.upazila.name}, ` : ''}{donor.district?.name || 'Dhaka'}</span>
                        </p>

                        {/* Phone Number */}
                        <p className="mb-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700">
                          <i className="bi bi-telephone-fill text-slate-600 text-[11px]" />
                          <span>{isRevealed ? donor.phone : formatMaskedPhone(donor.phone)}</span>
                        </p>

                        {/* Donation Count Badge */}
                        <div className="mb-4 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50/90 px-3.5 py-1 text-xs font-bold text-red-600 shadow-2xs">
                            <i className="bi bi-droplet-fill text-red-500 text-[11px]" />
                            <span>Donated {donationTimes} Times</span>
                          </span>
                        </div>
                      </div>

                      {/* Action Button: Contact */}
                      <div className="pt-1">
                        {isRevealed ? (
                          <a
                            href={`tel:${donor.phone}`}
                            className="flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#0e744e] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#0b5c3e] active:scale-[0.98]"
                          >
                            <i className="bi bi-telephone-fill" />
                            <span>Contact ({donor.phone})</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setRevealedPhones((prev) => ({ ...prev, [donor.id]: true }))}
                            className="flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#0e744e] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#0b5c3e] active:scale-[0.98]"
                          >
                            <i className="bi bi-telephone-fill" />
                            <span>Contact</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page <= 1}
                  onClick={() => loadDonors(page - 1)}
                >
                  &larr; পূর্ববর্তী
                </button>
                <span className="flex items-center px-3 text-sm text-slate-500">
                  পৃষ্ঠা {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page >= meta.last_page}
                  onClick={() => loadDonors(page + 1)}
                >
                  পরবর্তী &rarr;
                </button>
              </div>
            )}

            {/* Bottom Call-to-action Banner */}
            <div className="mt-12 overflow-hidden rounded-2xl border border-[#fecdd3] shadow-sm" style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #ffffff 100%)' }}>
              <div className="p-4 sm:p-5 md:p-12">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-sm font-semibold text-white">
                      <i className="bi bi-droplet-fill"></i>
                      <span>রক্তদান মানবিক দায়িত্ব</span>
                    </span>
                    <h3 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900">
                      আপনি কি রক্তদান করতে প্রস্তুত? সহযোগী ব্লাড নেটওয়ার্কে যুক্ত হন!
                    </h3>
                    <p className="mb-0 text-sm leading-relaxed text-slate-500" style={{ maxWidth: '650px' }}>
                      আপনার এক ব্যাগ রক্ত বাঁচাতে পারে একটি মুমূর্ষু রোগীর প্রাণ। আপনার রক্তের গ্রুপ ও এলাকা রেজিস্টার করে রাখুন — জরুরি সময়ে আশপাশের রোগীর স্বজনরা আপনার সাথে যোগাযোগ করতে পারবে।
                    </p>
                  </div>
                  <div className="lg:col-span-4 lg:text-right">
                    <Link
                      href="/eshastho/blood-donors/join"
                      className="btn-danger inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md"
                    >
                      <i className="bi bi-person-plus-fill"></i>
                      <span>ফ্রি রক্তদাতা নিবন্ধন করুন</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function BloodDonorsPage() {
  return (
    <Suspense fallback={<div className="page-container py-12"><CardGridSkeleton count={6} columns="" /></div>}>
      <BloodDonorsContent />
    </Suspense>
  );
}
