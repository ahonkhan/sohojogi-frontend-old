"use client";

import React from 'react';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ServicePageHeroProps {
  breadcrumbs: BreadcrumbItem[];
  badgeIcon?: string;
  badgeText: string;
  title: string;
  titleHighlight?: string;
  subtitle: string;
  tone?: 'brand' | 'blood' | 'accent';
  ctaHref?: string;
  ctaLabel?: string;
  ctaIcon?: string;
  children?: React.ReactNode;
}

export default function ServicePageHero({
  breadcrumbs,
  badgeIcon = 'bi-stars',
  badgeText,
  title,
  titleHighlight,
  subtitle,
  tone = 'brand',
  ctaHref,
  ctaLabel,
  ctaIcon = 'bi-plus-circle-fill',
  children,
}: ServicePageHeroProps) {
  const toneStyles = {
    brand: {
      badge: 'border-[#DCEBE4] bg-[#E7F4EF] text-[#0F6B4A]',
      highlight: 'text-[#0F6B4A]',
      cta: 'bg-[#0F6B4A] hover:bg-[#0B4F37] text-white',
    },
    blood: {
      badge: 'border-[#C81E32]/25 bg-[#FDF2F3] text-[#C81E32]',
      highlight: 'text-[#C81E32]',
      cta: 'bg-[#C81E32] hover:bg-[#A61829] text-white',
    },
    accent: {
      badge: 'border-[#F26D0D]/25 bg-[#FFF3EB] text-[#F26D0D]',
      highlight: 'text-[#F26D0D]',
      cta: 'bg-[#F26D0D] hover:bg-[#D95D07] text-white',
    },
  }[tone];

  return (
    <section className="relative overflow-hidden border-b border-[#DCEBE4] bg-gradient-to-b from-[#EBF7F1] via-[#F2F9F6] to-white py-8 sm:py-11">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#0F6B4A]/5 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-56 w-56 rounded-full bg-[#F26D0D]/5 blur-3xl" aria-hidden="true" />

      <div className="page-container relative z-10">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-bodytext">
            {breadcrumbs.map((bc, i) => (
              <React.Fragment key={i}>
                {i > 0 && <li aria-hidden="true" className="text-[#DCEBE4]">/</li>}
                <li>
                  {bc.href ? (
                    <Link href={bc.href} className="text-bodytext no-underline transition hover:text-[#0F6B4A]">
                      {bc.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-navy" aria-current="page">
                      {bc.label}
                    </span>
                  )}
                </li>
              </React.Fragment>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold shadow-2xs ${toneStyles.badge}`}>
              <i className={`bi ${badgeIcon}`} />
              <span>{badgeText}</span>
            </div>

            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl lg:text-4xl">
              {title}{' '}
              {titleHighlight && <span className={toneStyles.highlight}>{titleHighlight}</span>}
            </h1>

            <p className="mb-0 text-sm leading-relaxed text-bodytext sm:text-base">
              {subtitle}
            </p>
          </div>

          {ctaHref && ctaLabel && (
            <div className="shrink-0">
              <Link
                href={ctaHref}
                className={`btn rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-colors ${toneStyles.cta}`}
              >
                <i className={`bi ${ctaIcon}`} />
                <span>{ctaLabel}</span>
              </Link>
            </div>
          )}
        </div>

        {children && <div className="mt-5">{children}</div>}
      </div>
    </section>
  );
}
