"use client";

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Skeleton } from '@/components/common/Skeleton';
import { doctorAuthApi } from '@/lib/api';

const PORTAL_ROUTES = [
  '/doctor/dashboard',
  '/doctor/profile',
  '/doctor/verification',
  '/doctor/subscription',
  '/doctor/chambers',
  '/doctor/schedules',
  '/doctor/appointments',
  '/doctor/queue',
  '/doctor/patients',
  '/doctor/prescriptions',
  '/doctor/assistants',
  '/doctor/settings',
];

interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: string;
  minTier: 'starter' | 'standard' | 'premium';
}

const navItems: NavItem[] = [
  { href: '/doctor/dashboard', label: 'ড্যাশবোর্ড', icon: 'bi-grid-fill', minTier: 'starter' },
  { href: '/doctor/queue', label: 'লাইভ কিউ কনসোল', icon: 'bi-broadcast-pin', badge: 'Live', minTier: 'standard' },
  { href: '/doctor/appointments', label: 'অ্যাপয়েন্টমেন্ট', icon: 'bi-calendar2-check-fill', minTier: 'premium' },
  { href: '/doctor/prescriptions', label: 'ডিজিটাল প্রেসক্রিপশন', icon: 'bi-file-earmark-medical-fill', minTier: 'premium' },
  { href: '/doctor/chambers', label: 'চেম্বার ব্যবস্থাপনা', icon: 'bi-hospital-fill', minTier: 'standard' },
  { href: '/doctor/schedules', label: 'শিডিউল ও ছুটি', icon: 'bi-clock-fill', minTier: 'standard' },
  { href: '/doctor/patients', label: 'রোগী ডিরেক্টরি', icon: 'bi-people-fill', minTier: 'standard' },
  { href: '/doctor/assistants', label: 'চেম্বার স্টাফ / সহকারী', icon: 'bi-person-badge-fill', minTier: 'standard' },
  { href: '/doctor/subscription', label: 'সাবস্ক্রিপশন প্ল্যান', icon: 'bi-stars', minTier: 'starter' },
  { href: '/doctor/verification', label: 'বিএমডিসি ভেরিফিকেশন', icon: 'bi-shield-check', minTier: 'starter' },
  { href: '/doctor/profile', label: 'প্রোফাইল সেটিংস', icon: 'bi-gear-fill', minTier: 'starter' },
];

function DoctorPortalLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Check if current route is part of the Doctor Portal SaaS interface
  const isPortalRoute = PORTAL_ROUTES.some((route) => pathname?.startsWith(route));

  const [doctorProfile, setDoctorProfile] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(isPortalRoute);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isPortalRoute) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('sohojogi_token') : null;
    if (!token) {
      router.push('/doctor-login');
      return;
    }

    async function loadDoctor() {
      try {
        setLoadingUser(true);
        const doc = await doctorAuthApi.getProfile();
        setDoctorProfile(doc);
      } catch (err) {
        console.error('Failed to load doctor profile:', err);
        // Token expired or invalid
        doctorAuthApi.logout();
        router.push('/doctor-login');
      } finally {
        setLoadingUser(false);
      }
    }

    loadDoctor();
  }, [isPortalRoute, pathname, router]);

  // Body scroll lock for mobile sidebar
  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  // If this is a public directory route (/doctor or /doctor/[id]), render standard children
  if (!isPortalRoute) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await doctorAuthApi.logout();
    router.push('/doctor-login');
  };

  const activePackageName = doctorProfile?.selected_package?.name || doctorProfile?.active_subscription?.package?.name || 'Starter';
  const isVerified = doctorProfile?.verification_status === 'verified';

  // Package-wise entitlement calculation
  const activePackageSlug = (
    doctorProfile?.package_slug ||
    doctorProfile?.selected_package?.slug ||
    doctorProfile?.active_subscription?.package?.slug ||
    'starter'
  ).toLowerCase();

  const isPremium = activePackageSlug === 'premium';
  const isStandard = activePackageSlug === 'standard' || isPremium;

  // Check if current route is locked for doctor's package
  let isRouteLocked = false;
  let requiredTierName = '';

  if (pathname?.startsWith('/doctor/prescriptions') || pathname?.startsWith('/doctor/appointments')) {
    if (!isPremium) {
      isRouteLocked = true;
      requiredTierName = 'Premium (প্রিমিয়াম)';
    }
  } else if (
    pathname?.startsWith('/doctor/chambers') ||
    pathname?.startsWith('/doctor/schedules') ||
    pathname?.startsWith('/doctor/queue') ||
    pathname?.startsWith('/doctor/patients') ||
    pathname?.startsWith('/doctor/assistants')
  ) {
    if (!isStandard) {
      isRouteLocked = true;
      requiredTierName = 'Standard অথবা Premium';
    }
  }

  if (loadingUser) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-100 lg:flex-row">
        <aside className="hidden w-65 shrink-0 flex-col border-r border-slate-200 bg-white p-3 lg:flex">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Skeleton width="34px" height="34px" borderRadius="8px" />
            <Skeleton width="110px" height="22px" />
          </div>
          <div className="mb-4 flex flex-col gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} height="36px" borderRadius="8px" />
            ))}
          </div>
        </aside>
        <div className="grow p-4">
          <div className="mb-4 flex items-center justify-between">
            <Skeleton width="200px" height="28px" />
            <Skeleton width="120px" height="36px" borderRadius="8px" />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-tl p-4">
                <Skeleton width="50%" height="14px" className="mb-2" />
                <Skeleton width="70%" height="24px" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const sidebarInner = (
    <>
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-100 p-3">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/assets/images/logo.jpg"
            alt="Sohojogi"
            className="h-10 w-auto rounded-md object-contain shadow-2xs"
          />
          <span className="badge-green !py-0.5 text-[0.68rem]">ডাক্তার পোর্টাল</span>
        </Link>
        <button
          type="button"
          aria-label="বন্ধ করুন"
          onClick={() => setSidebarOpen(false)}
          className="icon-btn lg:hidden"
        >
          <i className="bi bi-x-lg" />
        </button>
      </div>

      {/* Doctor Summary */}
      <div className="border-b border-slate-100 bg-slate-50/60 p-3">
        <div className="mb-2 flex items-center gap-2">
          <div
            className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white shadow-sm"
            style={{ width: 42, height: 42 }}
          >
            {doctorProfile?.user?.name ? doctorProfile.user.name[0] : 'D'}
          </div>
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold text-slate-900" title={doctorProfile?.user?.name}>
              {doctorProfile?.user?.name || 'ডাক্তার'}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {doctorProfile?.bmdc_number || 'BMDC'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`badge ${
              activePackageSlug === 'premium'
                ? 'bg-amber-400 text-slate-900'
                : activePackageSlug === 'standard'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-500 text-white'
            }`}
            style={{ fontSize: '0.7rem' }}
          >
            {activePackageName}
          </span>
          {isVerified ? (
            <span className="badge bg-emerald-600 text-white" style={{ fontSize: '0.7rem' }}>
              <i className="bi bi-patch-check-fill" /> ভেরিফাইড
            </span>
          ) : (
            <span className="badge bg-slate-100 text-slate-500 ring-1 ring-slate-200 ring-inset" style={{ fontSize: '0.7rem' }}>
              পর্যালোচনায়
            </span>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="grow overflow-y-auto p-2">
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const isItemLocked =
              (item.minTier === 'standard' && !isStandard) ||
              (item.minTier === 'premium' && !isPremium);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    isActive
                      ? 'bg-brand font-semibold text-white shadow-sm'
                      : isItemLocked
                        ? 'text-slate-400 opacity-75'
                        : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <i className={`bi ${item.icon} shrink-0 ${isActive ? 'text-white' : isItemLocked ? 'text-slate-400' : 'text-emerald-600'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>

                  <span className="flex shrink-0 items-center gap-1">
                    {isItemLocked && (
                      <span className="badge-amber !px-1.5 !py-0.5 text-[0.62rem]">
                        <i className="bi bi-lock-fill" />
                        {item.minTier === 'premium' ? 'Premium' : 'Standard'}
                      </span>
                    )}
                    {item.badge && !isItemLocked && (
                      <span className="badge rounded-full bg-red-600 text-[0.65rem] text-white" style={{ fontSize: '0.65rem' }}>
                        {item.badge}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Bottom */}
      <div className="mt-auto border-t border-slate-100 bg-white p-3">
        <button type="button" onClick={handleLogout} className="btn-outline-danger w-full">
          <i className="bi bi-box-arrow-right" />
          <span>লগআউট</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed top-0 bottom-0 left-0 z-30 hidden w-65 flex-col border-r border-slate-200 bg-white lg:flex">
        {sidebarInner}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[800] lg:hidden">
          <div className="animate-fade absolute inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="animate-drawer absolute top-0 bottom-0 left-0 flex w-[min(280px,85vw)] flex-col bg-white shadow-2xl">
            {sidebarInner}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex min-h-screen w-full grow flex-col lg:ml-65">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="মেনু"
              className="icon-btn lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <i className="bi bi-list text-xl" />
            </button>
            <span className="hidden truncate text-sm text-slate-500 sm:block">
              সহযোগী হেলথকেয়ার / ডাক্তার পোর্টাল
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href={`/doctor/${doctorProfile?.slug || ''}`}
              target="_blank"
              className="btn-outline-success btn-sm hidden !rounded-full md:inline-flex"
            >
              <i className="bi bi-globe" />
              <span>পাবলিক প্রোফাইল</span>
            </Link>

            {isStandard ? (
              <Link
                href="/doctor/queue"
                className="btn-sm flex items-center gap-1.5 !rounded-full bg-brand px-3 text-white shadow-sm transition hover:bg-brand-deep"
              >
                <i className="bi bi-broadcast" />
                <span>লাইভ কিউ</span>
              </Link>
            ) : (
              <Link
                href="/doctor/subscription"
                className="btn-sm flex items-center gap-1.5 !rounded-full bg-amber-400 px-3 font-bold text-slate-900 shadow-sm transition hover:bg-amber-500"
              >
                <i className="bi bi-stars" />
                <span>প্যাকেজ আপগ্রেড</span>
              </Link>
            )}
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="mx-auto w-full max-w-[1400px] grow p-3 sm:p-4">
          {isRouteLocked ? (
            <div className="card-tl mx-auto my-4 max-w-[650px] border-0 p-6 text-center sm:p-10">
              <div className="mx-auto mb-3 flex h-18 w-18 items-center justify-center rounded-full bg-amber-50 text-amber-500 shadow-2xs" style={{ width: 72, height: 72 }}>
                <i className="bi bi-lock-fill text-4xl" />
              </div>
              <h4 className="mb-2 text-lg font-bold text-slate-900">ফিচারটি আনলক করতে প্যাকেজ আপগ্রেড করুন</h4>
              <p className="mb-4 text-sm leading-relaxed text-slate-500">
                আপনার বর্তমান প্যাকেজ <strong>{activePackageName}</strong>। এই ফিচারটি ব্যবহার করার জন্য
                <strong className="text-slate-900"> {requiredTierName}</strong> প্যাকেজ সক্রিয় থাকতে হবে।
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link href="/doctor/subscription" className="btn w-full !bg-amber-400 !px-4 !py-2.5 font-bold text-slate-900 shadow-sm hover:!bg-amber-500 sm:w-auto">
                  <i className="bi bi-stars" /> এখনই আপগ্রেড করুন
                </Link>
                <Link href="/doctor/dashboard" className="btn-outline w-full !px-4 !py-2.5 sm:w-auto">
                  ড্যাশবোর্ডে ফিরে যান
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

export default function DoctorPortalRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100">
          <div className="spinner text-emerald-600" role="status" />
        </div>
      }
    >
      <DoctorPortalLayoutInner>{children}</DoctorPortalLayoutInner>
    </Suspense>
  );
}
