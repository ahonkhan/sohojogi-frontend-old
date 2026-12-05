"use client";

import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({
  width = '100%',
  height = '16px',
  borderRadius = '6px',
  className = '',
  style = {},
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
    />
  );
}

/** Map legacy Bootstrap column strings (kept for caller compatibility) to grid-cols utilities. */
function colsToGrid(columns?: string): string {
  const out = new Set<string>(['grid-cols-1']);
  const add = (bp: string, span: number) => out.add(`${bp ? `${bp}:` : ''}grid-cols-${span}`);
  (columns ?? '').split(/\s+/).forEach((c) => {
    const m = c.match(/^(?:(sm|md|lg|xl)-)?col(?:-(\d+))?$/);
    if (!m) return;
    const bp = m[1] ?? '';
    const n = m[2] ? Number(m[2]) : 12;
    if (n >= 12) return;
    const span = Math.max(1, Math.round(12 / n));
    add(bp, Math.min(span, 6));
  });
  return Array.from(out).join(' ');
}

// Skeleton for DoctorCard matching the mint-green header & details
export function DoctorCardSkeleton() {
  return (
    <div className="card-tl h-full overflow-hidden">
      {/* Header */}
      <div
        className="relative flex flex-col items-center p-3 text-center"
        style={{ backgroundColor: '#F0F7F3', borderBottom: '1px solid #e2ece6' }}
      >
        <div className="mb-2 flex w-full items-center justify-between px-1">
          <Skeleton width="54px" height="20px" borderRadius="100px" />
          <Skeleton width="18px" height="18px" borderRadius="50%" />
        </div>

        {/* Avatar circle */}
        <div className="skeleton-circle mb-2" style={{ width: '68px', height: '68px', border: '2px solid #ffffff' }} />

        {/* Doctor name */}
        <div className="mb-1 flex min-h-10 w-full items-center justify-center">
          <Skeleton width="65%" height="18px" />
        </div>

        {/* Qualifications */}
        <div className="mb-2 flex min-h-5 w-full items-center justify-center">
          <Skeleton width="45%" height="13px" />
        </div>

        {/* Speciality pill */}
        <div className="flex min-h-9 w-full items-center justify-center">
          <Skeleton width="55%" height="26px" borderRadius="100px" />
        </div>
      </div>

      {/* Details Body */}
      <div className="flex flex-1 grow flex-col justify-between p-3 pt-3 pb-2">
        <div className="mb-3 flex flex-col gap-2.5">
          {[50, 70, 60, 40].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton width="16px" height="16px" borderRadius="4px" />
              <Skeleton width={`${w}%`} height="13px" />
            </div>
          ))}
        </div>

        {/* Dual buttons */}
        <div className="flex gap-2 border-t border-slate-100 pt-2">
          <Skeleton width="50%" height="34px" borderRadius="8px" />
          <Skeleton width="50%" height="34px" borderRadius="8px" />
        </div>
      </div>
    </div>
  );
}

// Grid of DoctorCardSkeletons
export function DoctorGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="mb-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <DoctorCardSkeleton key={idx} />
      ))}
    </div>
  );
}

// Table Skeleton with multiple rows and columns
export function TableSkeleton({
  rows = 5,
  cols = 5,
  showHeader = true,
}: {
  rows?: number;
  cols?: number;
  showHeader?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table className="table-tl">
        {showHeader && (
          <thead>
            <tr>
              {Array.from({ length: cols }).map((_, i) => (
                <th key={i} className="!px-3 !py-3">
                  <Skeleton width={`${60 + (i % 3) * 15}%`} height="15px" />
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c} className="!px-3 !py-3">
                  <Skeleton
                    width={c === 0 ? '40%' : `${50 + ((r + c) % 4) * 12}%`}
                    height="14px"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Generic Card Grid Skeleton (for hospitals, diagnostics, blood banks, etc.)
export function CardGridSkeleton({
  count = 6,
  columns = 'col-md-6 col-lg-4',
}: {
  count?: number;
  columns?: string;
}) {
  return (
    <div className={`mb-4 grid gap-6 ${colsToGrid(columns)}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div className="card-tl h-full overflow-hidden p-3" key={idx}>
          <div className="mb-3 flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="skeleton-circle shrink-0" style={{ width: '48px', height: '48px' }} />
            <div className="grow">
              <Skeleton width="75%" height="16px" className="mb-2" />
              <Skeleton width="45%" height="12px" />
            </div>
          </div>
          <div className="mb-3 flex flex-col gap-2">
            <Skeleton width="85%" height="13px" />
            <Skeleton width="60%" height="13px" />
            <Skeleton width="70%" height="13px" />
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2">
            <Skeleton width="30%" height="14px" />
            <Skeleton width="25%" height="30px" borderRadius="6px" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Dashboard Summary Stats Skeleton
export function DashboardStatsSkeleton() {
  return (
    <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div className="card-tl flex h-full items-center gap-3 p-4" key={idx}>
          <div className="skeleton-circle shrink-0" style={{ width: '46px', height: '46px' }} />
          <div className="grow">
            <Skeleton width="50%" height="12px" className="mb-2" />
            <Skeleton width="70%" height="22px" />
          </div>
        </div>
      ))}
    </div>
  );
}
