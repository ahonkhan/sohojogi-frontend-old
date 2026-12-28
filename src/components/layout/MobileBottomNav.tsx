"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import services from '@/data/services.json';
import { mapUrl, type ServiceCategory } from '@/lib/serviceRoutes';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { isDoctorPortalRoute } from '@/lib/layoutUtils';
import Modal, { ModalCloseButton } from '@/components/common/Modal';

const categories = services as ServiceCategory[];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [openCat, setOpenCat] = useState<string | null>(null);

  const user = useAuthStore((s) => s.user);
  const openModal = useUIStore((s) => s.openModal);
  const dashboardHref =
    user?.user_type === 'doctor' || user?.user_type === 'staff' ? '/doctor/dashboard' : '/dashboard';

  const isPortal = isDoctorPortalRoute(pathname);

  // Body class drives the bottom-nav clearance padding in globals.css
  useEffect(() => {
    if (isPortal) return;
    document.body.classList.add('has-bottom-nav');
    return () => document.body.classList.remove('has-bottom-nav');
  }, [isPortal]);

  // Doctor portal has its own navigation shell
  if (isPortal) return null;

  const tabCls = (active: boolean) =>
    `flex h-full flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
      active ? 'text-brand' : 'text-slate-400'
    }`;

  const isHome = pathname === '/';
  const isSearch = pathname.startsWith('/doctor') || pathname.startsWith('/eshastho/doctors');
  const isBookings = pathname.startsWith('/user-bookings');
  const isProfile = pathname.startsWith('/dashboard') || pathname.startsWith('/profile');

  const handleBookings = () => {
    if (!user) openModal('login');
  };
  const handleProfile = () => {
    if (!user) openModal('login');
  };

  return (
    <>
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-[500] border-t border-slate-200 bg-white/95 shadow-[0_-6px_20px_-10px_rgba(15,23,42,0.15)] backdrop-blur-lg lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto flex h-16 max-w-md items-stretch">
          <Link href="/" className={tabCls(isHome)} onClick={() => window.scrollTo({ top: 0 })}>
            <span className="material-symbols-rounded" style={{ fontSize: 23, fontVariationSettings: '"FILL" 1' }}>home</span>
            <span className="text-[10px] font-bold">Home</span>
          </Link>

          <Link href="/doctor" className={tabCls(isSearch)}>
            <span className="material-symbols-rounded" style={{ fontSize: 23 }}>search</span>
            <span className="text-[10px] font-bold">Search</span>
          </Link>

          <button type="button" onClick={() => setSheetOpen(true)} className={tabCls(sheetOpen)}>
            <span className="material-symbols-rounded" style={{ fontSize: 23 }}>grid_view</span>
            <span className="text-[10px] font-bold">Services</span>
          </button>

          {user ? (
            <Link href="/user-bookings" className={tabCls(isBookings)}>
              <span className="material-symbols-rounded" style={{ fontSize: 23 }}>confirmation_number</span>
              <span className="text-[10px] font-bold">Bookings</span>
            </Link>
          ) : (
            <button type="button" onClick={handleBookings} className={tabCls(false)}>
              <span className="material-symbols-rounded" style={{ fontSize: 23 }}>confirmation_number</span>
              <span className="text-[10px] font-bold">Bookings</span>
            </button>
          )}

          {user ? (
            <Link href={dashboardHref} className={tabCls(isProfile)}>
              <span className="material-symbols-rounded" style={{ fontSize: 23 }}>person</span>
              <span className="text-[10px] font-bold">Profile</span>
            </Link>
          ) : (
            <button type="button" onClick={handleProfile} className={tabCls(false)}>
              <span className="material-symbols-rounded" style={{ fontSize: 23 }}>person</span>
              <span className="text-[10px] font-bold">Profile</span>
            </button>
          )}
        </div>
      </nav>

      {/* Services bottom sheet */}
      <Modal open={sheetOpen} onClose={() => { setSheetOpen(false); setOpenCat(null); }} size="md">
        <div className="border-b border-slate-100 px-4 pb-3 pt-4">
          <h4 className="m-0 pr-10 text-base font-bold text-slate-800">
            <span className="material-symbols-rounded mr-1.5 align-[-3px] text-brand" style={{ fontSize: 20 }}>grid_view</span>
            All Services
          </h4>
          <p className="mb-0 mt-0.5 text-xs text-slate-500">Choose a service — all in one platform</p>
        </div>
        <ModalCloseButton onClose={() => { setSheetOpen(false); setOpenCat(null); }} />

        <div className="space-y-2 p-4">
          {categories.map((cat) => {
            const isOpen = openCat === cat.category;
            return (
              <div key={cat.category} className="overflow-hidden rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setOpenCat(isOpen ? null : cat.category)}
                  className={`flex w-full items-center justify-between gap-2 px-3.5 py-3 text-sm font-semibold transition active:scale-[0.99] ${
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
                          onClick={() => { setSheetOpen(false); setOpenCat(null); }}
                          className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition active:bg-emerald-50 ${
                            pathname === mapUrl(s.url).split('?')[0]
                              ? 'bg-emerald-50 font-bold text-brand'
                              : 'text-slate-600'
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
      </Modal>
    </>
  );
}
