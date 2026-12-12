"use client";
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isDoctorPortalRoute } from '@/lib/layoutUtils';
import { JoinUsModal, LoginModal } from '@/components/modals/RoleModals';
import LocationModal from '@/components/modals/LocationModal';
import DonorProfileModal from '@/components/modals/DonorProfileModal';
import BackToTop from '@/components/common/BackToTop';
import { useAuthStore } from '@/store/authStore';

/** Preloader + global modals + auth bootstrap. */
export default function GlobalUI() {
  const pathname = usePathname();
  const isPortal = isDoctorPortalRoute(pathname);
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(false);
  const fetchUser = useAuthStore((s) => s.fetchUser);

  useEffect(() => {
    fetchUser();
    let finished = false;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const done = () => {
      if (finished) return;
      finished = true;
      setLoaded(true);
      hideTimer = setTimeout(() => setGone(true), 300);
    };

    if (document.readyState !== 'loading') {
      // Dismiss immediately once DOM is interactive/complete so slow assets never block UI
      const raf = requestAnimationFrame(done);
      return () => {
        cancelAnimationFrame(raf);
        if (hideTimer) clearTimeout(hideTimer);
      };
    }

    window.addEventListener('DOMContentLoaded', done, { once: true });
    window.addEventListener('load', done, { once: true });
    const fallbackTimer = setTimeout(done, 800);

    return () => {
      window.removeEventListener('DOMContentLoaded', done);
      window.removeEventListener('load', done);
      clearTimeout(fallbackTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [fetchUser]);

  return (
    <>
      {!gone && (
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white transition-opacity duration-300 ${
            loaded ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <div className="text-center">
            <img
              src="/assets/images/logo.jpg"
              alt="Sohojogi"
              className="mx-auto mb-3 h-16 w-16 rounded-xl object-contain shadow-sm"
            />
            <div className="skeleton mx-auto h-1 w-30 rounded-full" style={{ width: 120 }} />
          </div>
        </div>
      )}
      {!isPortal && (
        <>
          <JoinUsModal />
          <LoginModal />
          <LocationModal />
          <DonorProfileModal />
          <BackToTop />
        </>
      )}
    </>
  );
}
