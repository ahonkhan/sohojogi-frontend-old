"use client";
import React, { useEffect, useState } from 'react';
import Modal, { ModalCloseButton } from '@/components/common/Modal';

interface Donor {
  name: string; blood: string; phone: string; email: string; address: string; location: string;
  weight: string; age: string; lastDonation: string; avatar: string; available: boolean;
}

// Any element with .view-donor-profile-btn + data-* attributes opens this modal.
export default function DonorProfileModal() {
  const [d, setD] = useState<Donor | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest('.view-donor-profile-btn') as HTMLElement | null;
      if (!btn) return;
      e.preventDefault();
      const g = (k: string) => btn.getAttribute(`data-${k}`);
      const name = g('name') || '';
      setD({
        name,
        blood: g('blood') || '',
        phone: g('phone') || 'Not provided',
        email: g('email') || 'Not provided',
        address: g('address') || '',
        location: g('location') || '',
        weight: g('weight') || 'N/A',
        age: g('age') || 'N/A',
        lastDonation: g('last-donation') || 'Never',
        avatar: g('avatar') || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=dc2626&color=fff&size=200&bold=true&rounded=true`,
        available: g('available') === '1',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const meta = (label: string, value: string) => (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-2 py-2.5">
      <small className="mb-1 block text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{label}</small>
      <strong className="block truncate text-sm text-slate-900">{value}</strong>
    </div>
  );

  const row = (icon: string, label: string, value: string) => (
    <div className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0">
      <span className="material-symbols-rounded rounded-lg bg-red-50 px-2 py-1.5 text-red-600" style={{ fontSize: 20 }}>
        {icon}
      </span>
      <div className="min-w-0">
        <small className="block text-[11px] font-semibold tracking-wide text-slate-400 uppercase">{label}</small>
        <strong className="block truncate text-sm text-slate-900">{value}</strong>
      </div>
    </div>
  );

  return (
    <Modal open={!!d} onClose={() => setD(null)} size="md" className="!overflow-hidden">
      {d && (
        <>
          <ModalCloseButton onClose={() => setD(null)} className="top-3 right-3 !border-white/40 !bg-white/20 !text-white hover:!bg-white/30" />
          <div className="bg-gradient-to-br from-red-600 to-red-800 px-5 py-6 text-center text-white">
            <div className="relative mb-2 inline-block">
              {d.avatar && (
                <img
                  src={d.avatar}
                  alt="Donor"
                  className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg"
                />
              )}
              <span className="absolute -right-1 bottom-0 flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-red-600 bg-white px-1.5 text-sm font-extrabold text-red-600 shadow-sm">
                {d.blood}
              </span>
            </div>
            <h5 className="text-lg font-bold">{d.name}</h5>
            <div className="mt-1.5 inline-block rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs">
              {d.location}
            </div>
          </div>
          <div className="p-5">
            <div className="mb-4 text-center">
              {d.available ? (
                <span className="badge-green !rounded-full !px-3.5 !py-1.5 !text-sm">
                  <i className="bi bi-check-circle-fill" /> ডোनेশনের জন্য অ্যাভেইলেবল
                </span>
              ) : (
                <span className="badge-red !rounded-full !px-3.5 !py-1.5 !text-sm">
                  <i className="bi bi-x-circle-fill" /> রেস্ট নিচ্ছে (অনুপস্থিত)
                </span>
              )}
            </div>
            <div className="mb-4 grid grid-cols-3 gap-2.5 text-center">
              {meta('বয়স', `${d.age} Years`)}
              {meta('ওজন', `${d.weight} Kg`)}
              {meta('শেষ দান', d.lastDonation)}
            </div>
            <div className="mb-4 text-sm">
              {row('call', 'ফোন নম্বর', d.phone)}
              {row('mail', 'ইমেইল', d.email)}
              {row('home', 'ঠিকানা', d.address)}
            </div>
            <a href={`tel:${d.phone}`} className="btn-danger w-full !rounded-xl !py-2.5">
              <span className="material-symbols-rounded" style={{ fontSize: 20 }}>call</span>
              এখনই কল করুন
            </a>
          </div>
        </>
      )}
    </Modal>
  );
}
