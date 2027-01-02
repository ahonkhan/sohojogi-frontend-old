"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { diagnosticApi, getFullImageUrl } from '@/lib/api';

interface B2BLab {
  id: number;
  name: string;
  slug: string;
  logo?: string | null;
  rating?: number | null;
  tests_count?: number;
  district?: { name?: string };
  upazila?: { name?: string };
}

const BADGE_COLORS = [
  'bg-[#0f6b4a]',
  'bg-[#1d4ed8]',
  'bg-[#e11d48]',
  'bg-[#d97706]',
  'bg-[#db2777]',
  'bg-[#4f46e5]',
  'bg-[#0d9488]',
  'bg-[#0284c7]',
  'bg-[#7c3aed]',
  'bg-[#334155]',
];

function getInitials(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'LB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function B2BLabPartnersSection() {
  const [labs, setLabs] = useState<B2BLab[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    diagnosticApi
      .getAll({ is_b2b: 1, per_page: 20 })
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        setLabs(rows);
      })
      .catch(() => {
        if (!active) return;
        setLabs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="bg-[#FFF7F0] py-10 sm:py-12" id="b2b-labs">
        <div className="page-container">
          <div className="mb-6">
            <div className="h-7 w-72 animate-pulse rounded-lg bg-slate-200/80" />
            <div className="mt-2 h-4 w-80 animate-pulse rounded bg-slate-200/60" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white p-4" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (labs.length === 0) {
    return null;
  }

  return (
    <section className="bg-[#FFF7F0] py-10 sm:py-12" id="b2b-labs">
      <div className="page-container">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[1.75rem]">
              Browse Tests by Trusted Lab Partners
            </h2>
            <p className="mt-1 mb-0 text-sm text-slate-500">
              Leading diagnostic labs meeting international standards
            </p>
          </div>
          <Link
            href="/eshastho/diagnostic-centers"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-bold text-[#0f6b4a] transition hover:text-[#0a4d35]"
          >
            <span>View all labs</span>
            <i className="bi bi-arrow-right text-xs" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {labs.map((lab, idx) => {
            const colorClass = BADGE_COLORS[idx % BADGE_COLORS.length];
            const initials = getInitials(lab.name);
            const logoUrl = lab.logo ? getFullImageUrl(lab.logo) : null;

            return (
              <Link
                key={lab.id}
                href={`/eshastho/diagnostic-centers/${lab.slug || lab.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    {logoUrl ? (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white">
                        <img src={logoUrl} alt={lab.name} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tracking-tight text-white shadow-sm ${colorClass}`}
                      >
                        {initials}
                      </div>
                    )}

                    {typeof lab.rating === 'number' && lab.rating > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                        <i className="bi bi-star-fill text-[10px]" />
                        <span>{lab.rating.toFixed(1)}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <i className="bi bi-patch-check-fill text-[9px]" />
                        <span>B2B</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 mb-0 line-clamp-2 min-h-[2.6rem] text-[0.95rem] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#0f6b4a]">
                    {lab.name}
                  </h3>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-bold text-[#0f6b4a]">See all tests</span>
                  <i className="bi bi-arrow-right text-sm text-[#0f6b4a] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
