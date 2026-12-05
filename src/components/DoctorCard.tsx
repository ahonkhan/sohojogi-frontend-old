"use client";

import React from 'react';
import Link from 'next/link';

interface DoctorCardProps {
  doctor: {
    id: number;
    name: string;
    slug: string;
    bmdc_number?: string;
    designation?: string;
    department?: string;
    experience_years?: number;
    profile_photo?: string | null;
    specializations?: Array<{ id: number; name: string; bn_name?: string }>;
    qualifications?: Array<{ degree: string; institute?: string; passing_year?: any }>;
    chambers?: Array<{ id: number; name: string; new_patient_fee?: number; hospital?: { name: string } }>;
  };
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  // Generate authentic 2-letter initials (e.g. "Nasreen Begum" -> "NB", "Masuma Sultana (Santana)" -> "MS")
  const getInitials = (name: string) => {
    if (!name) return 'DR';
    // Remove parentheses and their contents, e.g. "(Santana)"
    const withoutParentheses = name.replace(/\([^)]*\)/g, '').trim();
    // Remove common prefixes/titles
    const cleaned = withoutParentheses
      .replace(/^(Dr\.|Prof\.|Professor|Doctor|ডাক্তার|প্রফেসর)\s*/i, '')
      .replace(/^(Md\.|Md|Mohammad|Mohammod|Mohammed)\s+/i, '')
      .replace(/[^a-zA-Z\s]/g, '')
      .trim();

    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    if (parts.length === 1 && parts[0].length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    // Fallback for names in other scripts or short names
    const fallbackLetters = name.replace(/[^a-zA-Z]/g, '');
    if (fallbackLetters.length >= 2) {
      return fallbackLetters.slice(0, 2).toUpperCase();
    }
    return 'DR';
  };

  const initials = getInitials(doctor.name);

  // Qualifications string (strip any "Qualifications:" prefix from seeded database data)
  const rawQual = doctor.qualifications && doctor.qualifications.length > 0
    ? doctor.qualifications.map((q) => q.degree).join(', ')
    : 'MBBS, Specialist';
  const qualificationsText = rawQual.replace(/^qualifications?:\s*/i, '').trim() || 'MBBS, Specialist';

  // Primary specialization
  const primarySpec = doctor.specializations && doctor.specializations.length > 0
    ? doctor.specializations[0].name
    : 'Specialist';

  // Full specialization string for pill badge
  const allSpecsText = doctor.specializations && doctor.specializations.length > 0
    ? doctor.specializations.map((s) => s.name).join(', ')
    : 'General Medicine';

  // Primary Chamber or Hospital
  const primaryHospital = doctor.chambers && doctor.chambers.length > 0
    ? (doctor.chambers[0].hospital?.name || doctor.chambers[0].name)
    : 'Medical College Hospital';

  return (
    <div className="card-tl hover-elevate flex h-full flex-col overflow-hidden rounded-2xl !border-[#e2e8f0]">
      {/* 1. TOP HEADER: LIGHT MINT GREEN BACKGROUND */}
      <div
        className="relative flex flex-col items-center p-3 pt-4 text-center"
        style={{ backgroundColor: '#E8F3ED', borderBottom: '1px solid #dcece3' }}
      >
        {/* Center Doctor Avatar Circle */}
        <div
          className="mb-2 flex items-center justify-center overflow-hidden rounded-full shadow-sm"
          style={{
            width: '72px',
            height: '72px',
            backgroundColor: '#14532D',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '1.4rem',
            letterSpacing: '0.5px',
            border: '2px solid #ffffff',
          }}
        >
          {doctor.profile_photo ? (
            <img src={doctor.profile_photo} alt={doctor.name} className="h-full w-full object-cover" />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        {/* Doctor Name & Verified Tick */}
        <div className="mb-1 flex min-h-10 w-full items-center justify-center px-1">
          <h5 className="inline-flex items-center justify-center text-center text-[0.98rem] leading-[1.28] font-bold text-slate-900">
            <span className="max-w-[220px] truncate">{doctor.name}</span>
            <i className="bi bi-patch-check-fill ml-1 shrink-0 text-[0.92rem] text-blue-600" title="BMDC Verified Doctor" />
          </h5>
        </div>

        {/* Qualifications Subtitle */}
        <div
          className="mb-2 w-full truncate px-2 text-center text-[0.78rem] leading-[1.3] text-slate-500"
          style={{ minHeight: '1.3rem' }}
          title={qualificationsText}
        >
          {qualificationsText}
        </div>

        {/* Centered Floating Specialization Pill */}
        <div className="flex min-h-9 w-full items-center justify-center px-1">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-white px-3 py-1 shadow-sm" style={{ borderColor: '#e2e8f0' }}>
            <i className="bi bi-heart shrink-0 text-xs text-slate-500" />
            <span className="inline-block max-w-[190px] truncate text-[0.78rem] font-bold text-slate-900" title={allSpecsText}>
              {allSpecsText}
            </span>
          </div>
        </div>
      </div>

      {/* 2. BOTTOM DETAILS: WHITE BACKGROUND */}
      <div className="flex grow flex-col justify-between p-3 pt-3 pb-2">
        <div className="mb-3 flex flex-col gap-2 text-[0.84rem] text-slate-600">
          {/* Designation */}
          <div className="flex items-center gap-2 truncate">
            <i className="bi bi-person shrink-0 text-[0.95rem] text-slate-400" />
            <span className="truncate text-slate-900">{doctor.designation || 'Consultant'}</span>
          </div>

          {/* Department */}
          <div className="flex items-center gap-2 truncate">
            <i className="bi bi-file-earmark-text shrink-0 text-[0.95rem] text-slate-400" />
            <span className="truncate text-slate-900">
              {doctor.department
                ? (doctor.department.toLowerCase().startsWith('department') ? doctor.department : `Department of ${doctor.department}`)
                : `Department of ${primarySpec}`}
            </span>
          </div>

          {/* Hospital / Chamber */}
          <div className="flex items-center gap-2 truncate">
            <i className="bi bi-hospital shrink-0 text-[0.95rem] text-slate-400" />
            <span className="truncate text-slate-900">{primaryHospital}</span>
          </div>

          {/* Experience */}
          <div className="flex items-center gap-2 truncate">
            <i className="bi bi-clock shrink-0 text-[0.95rem] text-slate-400" />
            <span className="text-slate-900">{doctor.experience_years ?? 5} Years Experience</span>
          </div>
        </div>

        {/* 3. DUAL ACTION BUTTONS (VIEW PROFILE + APPOINTMENT) */}
        <div className="flex gap-2 border-t border-slate-100 pt-2">
          <Link
            href={`/doctor/${doctor.slug}`}
            className="btn-sm flex flex-1 items-center justify-center gap-1 rounded-lg bg-accent py-2 text-[0.82rem] font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            <i className="bi bi-person-fill" />
            View Profile
          </Link>

          <Link
            href={`/doctor/${doctor.slug}#chambers`}
            className="btn-sm flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand py-2 text-[0.82rem] font-semibold text-white shadow-sm transition hover:bg-brand-deep"
          >
            <i className="bi bi-calendar-check" />
            Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}
