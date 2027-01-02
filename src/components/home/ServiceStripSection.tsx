"use client";

import React from 'react';
import Link from 'next/link';

export interface StripCard {
  id: string | number;
  image?: string | null;
  title: string;
  subtitle?: string;
  meta?: string[];
  price?: string;
  badge?: string;
}

interface ServiceStripSectionProps {
  id: string;
  icon: string;
  iconType?: 'material' | 'fa' | 'bi';
  title: string;
  subtitle?: string;
  seeAllUrl: string;
  seeAllLabel?: string;
  cards: StripCard[];
  bg?: 'white' | 'slate' | 'orange' | 'green';
  fallbackIcon?: string;
  centerHeader?: boolean;
}

export default function ServiceStripSection({
  id,
  icon,
  iconType = 'material',
  title,
  subtitle,
  seeAllUrl,
  seeAllLabel = 'See All',
  cards,
  bg = 'white',
  fallbackIcon = 'category',
  centerHeader = false,
}: ServiceStripSectionProps) {
  if (cards.length === 0) return null;

  const iconClass =
    iconType === 'fa' ? `fa-solid fa-${icon}` : iconType === 'bi' ? `bi bi-${icon}` : 'material-symbols-rounded';

  const bgClass =
    bg === 'orange'
      ? 'bg-[#F2F9F6]'
      : bg === 'green'
        ? 'bg-[#F2F9F6]'
        : bg === 'slate'
          ? 'bg-slate-50'
          : 'bg-white';

  return (
    <section className={`${bgClass} py-8 sm:py-10`} id={id}>
      <div className="page-container">
        {centerHeader ? (
          <div className="mb-6 text-center">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
              {iconType === 'material' ? (
                <span className="material-symbols-rounded text-sm">{icon}</span>
              ) : (
                <i className={iconClass} />
              )}
              <span>{id.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
            </div>
            <h3 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h3>
            {subtitle && (
              <p className="mx-auto mb-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>
            )}
            <div className="flex justify-center">
              <Link
                href={seeAllUrl}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-[0.85rem] font-bold text-emerald-700 no-underline transition hover:bg-emerald-100"
              >
                {seeAllLabel}
                <i className="bi bi-arrow-right text-xs" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-emerald-700"
                style={{ background: '#ecfdf5', border: '1px solid #d1fae5' }}
              >
                {iconType === 'material' ? (
                  <span className="material-symbols-rounded" style={{ fontSize: '22px' }}>{icon}</span>
                ) : (
                  <i className={iconClass} style={{ fontSize: '17px' }} />
                )}
              </span>
              <div>
                <h3 className="mb-0 text-xl font-bold tracking-tight text-slate-900 sm:text-[1.5rem]">{title}</h3>
                {subtitle && <p className="mb-0 text-[0.82rem] text-slate-500">{subtitle}</p>}
              </div>
            </div>
            <Link
              href={seeAllUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-[0.85rem] font-bold text-emerald-700 no-underline transition hover:bg-emerald-100"
            >
              {seeAllLabel}
              <i className="bi bi-arrow-right text-xs" />
            </Link>
          </div>
        )}

        <div
          className="flex snap-x gap-3.5 overflow-x-auto scroll-smooth pb-2"
          style={{ scrollbarWidth: 'none' }}
        >
          {cards.map((card) => (
            <Link
              key={card.id}
              href={seeAllUrl}
              className="w-[220px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm no-underline transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg sm:w-[240px]"
            >
              <div className="relative h-28 w-full overflow-hidden bg-emerald-50" style={{ backgroundColor: '#f0fdf4' }}>
                {card.image ? (
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="material-symbols-rounded" style={{ fontSize: '44px', color: '#10b981' }}>
                      {fallbackIcon}
                    </span>
                  </div>
                )}
                {card.badge && (
                  <span className="absolute top-2 left-2 rounded-full border border-emerald-200 bg-white/95 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700 shadow-sm">
                    {card.badge}
                  </span>
                )}
              </div>
              <div className="p-3">
                <h6 className="mb-1 line-clamp-2 text-[0.92rem] font-bold text-slate-900">{card.title}</h6>
                {card.subtitle && (
                  <p className="mb-1.5 line-clamp-1 text-[0.78rem] font-semibold text-emerald-700">{card.subtitle}</p>
                )}
                {card.meta?.map((m, i) => (
                  <div key={i} className="line-clamp-1 text-[0.75rem] leading-relaxed text-slate-500">
                    {m}
                  </div>
                ))}
                {card.price && (
                  <div className="mt-2 border-t border-slate-100 pt-2 text-[0.88rem] font-extrabold text-emerald-600">
                    {card.price}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
