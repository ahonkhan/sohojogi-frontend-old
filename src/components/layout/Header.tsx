"use client";
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import services from '@/data/services.json';
import { mapUrl, type ServiceCategory } from '@/lib/serviceRoutes';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';
import { useUIStore } from '@/store/uiStore';
import { isDoctorPortalRoute } from '@/lib/layoutUtils';

const categories = services as ServiceCategory[];

export default function Header() {
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  const user = useAuthStore((s) => s.user);
  const location = useLocationStore((s) => s.location);
  const openModal = useUIStore((s) => s.openModal);
  const dashboardHref =
    user?.user_type === 'doctor' || user?.user_type === 'staff' ? '/doctor/dashboard' : '/dashboard';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close all overlays on navigation
  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
  }, [pathname]);

  // Outside click for mega menu
  useEffect(() => {
    if (!megaOpen) return;
    const onDown = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [megaOpen]);

  // Body scroll lock for drawer
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  if (isDoctorPortalRoute(pathname)) return null;

  const isActive = (url: string) => pathname === mapUrl(url).split('?')[0];

  const locationLabel = location ? `${location.upazila_name}, ${location.district_name}` : 'লাকেশন';

  return (
    <>
      <nav
        className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow ${
          scrolled ? 'border-slate-200 shadow-[0_4px_16px_-8px_rgba(15,23,42,0.12)]' : 'border-slate-100'
        }`}
      >
        <div className="page-container flex h-15 flex-nowrap items-center justify-between gap-3 sm:h-17">
          {/* Brand */}
          <Link href="/" className="flex shrink-0 items-center py-0.5">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="h-10 w-auto rounded-md object-contain transition-all sm:h-12 lg:h-[50px]"
            />
          </Link>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => openModal('location')}
              className="btn-outline !py-1.5 !text-xs whitespace-nowrap"
            >
              <span className="material-symbols-rounded text-slate-500" style={{ fontSize: 17 }}>location_on</span>
              <span className="max-w-[130px] truncate font-semibold">{locationLabel}</span>
              <span className="material-symbols-rounded text-slate-400" style={{ fontSize: 16 }}>expand_more</span>
            </button>

            <div className="relative" ref={megaRef}>
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
                className={`btn !py-1.5 !text-xs whitespace-nowrap ${
                  megaOpen ? 'bg-brand-deep text-white' : 'btn-primary'
                }`}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 17 }}>grid_view</span>
                সব সার্ভিস
              </button>

              {megaOpen && (
                <div className="animate-modal absolute top-[calc(100%+10px)] right-0 z-50 max-h-[78vh] w-[min(920px,88vw)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
                  <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
                    {categories.map((cat) => (
                      <div key={cat.category} className="mb-4 break-inside-avoid rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-emerald-200 hover:bg-white hover:shadow-md">
                        <h6 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-900">
                          <i className={`${cat.icon ?? ''} text-brand`} aria-hidden />
                          {cat.category}
                        </h6>
                        <ul className="m-0 list-none p-0">
                          {cat.services.map((s) => (
                            <li key={s.name} className="mb-0.5">
                              <Link
                                href={mapUrl(s.url)}
                                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition hover:bg-emerald-50 hover:text-brand ${
                                  isActive(s.url) ? 'bg-emerald-50 font-bold text-brand' : 'text-slate-500'
                                }`}
                              >
                                <i className={`${s.icon ?? ''} fa-fw w-4 shrink-0 text-center opacity-60`} aria-hidden />
                                <span className="truncate">{s.name}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <Link href={dashboardHref} className="btn-primary !py-1.5 !text-xs whitespace-nowrap">
                  <span className="material-symbols-rounded" style={{ fontSize: 17 }}>dashboard</span>
                  ড্যাশবোর্ড
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await useAuthStore.getState().logout();
                    window.location.href = '/';
                  }}
                  title="লগআউট"
                  className="btn-outline-danger !h-8 !w-8 !p-0 rounded-lg"
                >
                  <span className="material-symbols-rounded" style={{ fontSize: 18 }}>logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openModal('login')} className="btn-outline !py-1.5 !text-xs whitespace-nowrap">
                  <span className="material-symbols-rounded" style={{ fontSize: 17 }}>person</span>
                  লগইন
                </button>
                <button type="button" onClick={() => openModal('join')} className="btn-accent !py-1.5 !text-xs whitespace-nowrap">
                  <span className="material-symbols-rounded" style={{ fontSize: 17 }}>person_add</span>
                  যুক্ত হোন
                </button>
              </div>
            )}
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => openModal('location')}
              className="btn-outline !px-2 !py-1.5 !text-xs max-w-[120px]"
            >
              <span className="material-symbols-rounded shrink-0 text-slate-500" style={{ fontSize: 16 }}>location_on</span>
              <span className="truncate font-semibold">{locationLabel}</span>
            </button>
            <button type="button" aria-label="মেনু" onClick={() => setDrawerOpen(true)} className="icon-btn">
              <span className="material-symbols-rounded" style={{ fontSize: 22 }}>menu</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[900] lg:hidden">
          <div className="animate-fade absolute inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <aside className="animate-drawer absolute top-0 right-0 flex h-full w-[min(340px,88vw)] flex-col bg-white shadow-2xl" style={{ animationName: 'drawer-in-rtl' }}>
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <img src="/assets/images/logo.jpg" alt="Sohojogi" className="h-11 w-auto object-contain" />
              <button type="button" aria-label="বন্ধ করুন" onClick={() => setDrawerOpen(false)} className="icon-btn">
                <span className="material-symbols-rounded" style={{ fontSize: 20 }}>close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {/* Auth */}
              {user ? (
                <div className="mb-4 flex gap-2">
                  <Link href={dashboardHref} className="btn-primary flex-1">
                    <span className="material-symbols-rounded" style={{ fontSize: 18 }}>dashboard</span>
                    ড্যাশবোর্ড
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await useAuthStore.getState().logout();
                      window.location.href = '/';
                    }}
                    className="btn-outline-danger"
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 18 }}>logout</span>
                  </button>
                </div>
              ) : (
                <div className="mb-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setDrawerOpen(false); openModal('login'); }}
                    className="btn-outline flex-1"
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 18 }}>person</span>
                    লগইন
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDrawerOpen(false); openModal('join'); }}
                    className="btn-accent flex-1"
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 18 }}>person_add</span>
                    যুক্ত হোন
                  </button>
                </div>
              )}

              {/* Services accordion */}
              <p className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">সব সার্ভিস</p>
              <div className="space-y-2">
                {categories.map((cat) => {
                  const isOpen = openCat === cat.category;
                  return (
                    <div key={cat.category} className="overflow-hidden rounded-xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setOpenCat(isOpen ? null : cat.category)}
                        className={`flex w-full items-center justify-between gap-2 px-3.5 py-3 text-sm font-semibold transition ${
                          isOpen ? 'bg-brand text-white' : 'bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <i className={`${cat.icon ?? ''} ${isOpen ? 'text-white' : 'text-brand'}`} aria-hidden />
                          {cat.category}
                        </span>
                        <span className="material-symbols-rounded shrink-0" style={{ fontSize: 18 }}>
                          {isOpen ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>
                      {isOpen && (
                        <ul className="animate-fade m-0 list-none space-y-0.5 bg-white p-2">
                          {cat.services.map((s) => (
                            <li key={s.name}>
                              <Link
                                href={mapUrl(s.url)}
                                onClick={() => setDrawerOpen(false)}
                                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition active:bg-emerald-50 ${
                                  isActive(s.url) ? 'bg-emerald-50 font-bold text-brand' : 'text-slate-600'
                                }`}
                              >
                                <i className={`${s.icon ?? ''} fa-fw w-4 shrink-0 text-center text-brand opacity-60`} aria-hidden />
                                <span className="truncate">{s.name}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      <style>{`
        @keyframes drawer-in-rtl {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
