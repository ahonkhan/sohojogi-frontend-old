"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import SearchableSelect from '@/components/common/SearchableSelect';
import ServicePageHero from '@/components/common/ServicePageHero';
import { bloodDonorApi, locationApi } from '@/lib/api';
import BloodDonorCard from '@/components/cards/BloodDonorCard';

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
    <div className="min-h-screen bg-[#F2F9F6]">
      <ServicePageHero
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'e-Health', href: '/eshastho' },
          { label: 'Blood Donor Directory' },
        ]}
        badgeIcon="bi-droplet-fill"
        badgeText="Volunteer Blood Donor Network"
        title="Donate Blood,"
        titleHighlight="Save a Life"
        subtitle="Find volunteer blood donors near you or register as a donor to help in emergencies."
        tone="blood"
        ctaHref="/eshastho/blood-donors/join"
        ctaLabel="Join as a Blood Donor"
        ctaIcon="bi-heart-pulse-fill"
      />

      <div className="page-container py-8 sm:py-10">

        {/* Quick Blood Group Filter Pills */}
        <div className="card-tl mb-6 p-4 sm:p-5">
          <div className="mb-2 text-sm font-bold text-slate-500">Select Blood Group:</div>
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn btn-sm rounded-xl px-3 py-1.5 font-bold ${bloodGroup === '' ? 'bg-red-600 text-white' : 'btn-outline-danger'}`}
              onClick={() => setBloodGroup('')}
            >
              All Groups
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
              <label className="label-tl text-xs text-slate-500">District</label>
              <SearchableSelect
                options={districts.map((d) => ({
                  value: d.id,
                  label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                }))}
                value={districtId}
                onChange={handleDistrictChange}
                placeholder="All Districts"
                searchPlaceholder="Search district..."
              />
            </div>

            <div className="md:col-span-5">
              <label className="label-tl text-xs text-slate-500">Upazila</label>
              <SearchableSelect
                options={upazilas.map((u) => ({
                  value: u.id,
                  label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                }))}
                value={upazilaId}
                onChange={(val) => setUpazilaId(val)}
                disabled={!districtId || upazilas.length === 0}
                placeholder="All Upazilas"
                searchPlaceholder="Search upazila..."
              />
            </div>

            <div className="flex items-end md:col-span-2">
              <button type="submit" className="btn-danger w-full font-semibold text-white">
                <i className="bi bi-search mr-1"></i> Search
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
            <h5 className="text-lg font-bold text-slate-900">No Blood Donors Found</h5>
            <p className="mb-3 text-sm text-slate-500">Try searching again with a different blood group or district.</p>
            <button className="btn-outline-danger btn-sm" onClick={handleResetFilters}>
              View All Donors
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {donors.map((donor, idx) => (
                <BloodDonorCard key={donor.id} donor={donor} index={idx} />
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page <= 1}
                  onClick={() => loadDonors(page - 1)}
                >
                  &larr; Previous
                </button>
                <span className="flex items-center px-3 text-sm text-slate-500">
                  Page {meta.current_page} / {meta.last_page}
                </span>
                <button
                  className="btn-outline-danger btn-sm"
                  disabled={page >= meta.last_page}
                  onClick={() => loadDonors(page + 1)}
                >
                  Next &rarr;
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
                      <span>Blood Donation Saves Lives</span>
                    </span>
                    <h3 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900">
                      Ready to donate blood? Join the Sohojogi Blood Network!
                    </h3>
                    <p className="mb-0 text-sm leading-relaxed text-slate-500" style={{ maxWidth: '650px' }}>
                      One bag of your blood can save a critical patient's life. Register your blood group and area so nearby families can reach you in an emergency.
                    </p>
                  </div>
                  <div className="lg:col-span-4 lg:text-right">
                    <Link
                      href="/eshastho/blood-donors/join"
                      className="btn-danger inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md"
                    >
                      <i className="bi bi-person-plus-fill"></i>
                      <span>Register as a Free Blood Donor</span>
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
