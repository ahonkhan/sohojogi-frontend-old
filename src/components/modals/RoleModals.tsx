"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import { useUIStore } from '@/store/uiStore';

interface Role {
  href: string;
  icon: string;
  label: string;
  color?: string; // tailwind text color class
}

const joinRoles: Role[] = [
  { href: '/auth/register', icon: 'person', label: 'সেবা গ্রহীতা', color: 'text-blue-600' },
  { href: '/doctor-register', icon: 'stethoscope', label: 'ডাক্তার', color: 'text-brand' },
  { href: '/eshastho/blood-donors/join', icon: 'bloodtype', label: 'রক্তদাতা', color: 'text-red-600' },
  { href: '/esheba/tutor/join', icon: 'school', label: 'টিউটর', color: 'text-emerald-600' },
  { href: '/eshastho/diagnostic-centers', icon: 'biotech', label: 'ডায়াগনস্টিক', color: 'text-cyan-600' },
  { href: '/eshastho/caregiver/join', icon: 'volunteer_activism', label: 'কেয়ারগিভার', color: 'text-amber-600' },
  { href: '/eshastho/physiotherapist/join', icon: 'directions_walk', label: 'ফিজিওথেরাপিস্ট', color: 'text-blue-600' },
  { href: '/eshastho/ambulances', icon: 'ambulance', label: 'অ্যাম্বুলেন্স', color: 'text-red-600' },
  { href: '/auth/register?role=event_boy', icon: 'celebration', label: 'ইভেন্ট বয়', color: 'text-purple-700' },
];

const loginRoles: Role[] = [
  { href: '/auth/login', icon: 'person', label: 'ব্যবহারকারী', color: 'text-blue-600' },
  { href: '/doctor-login', icon: 'stethoscope', label: 'ডাক্তার', color: 'text-cyan-600' },
  { href: '/auth/login?role=donor', icon: 'bloodtype', label: 'রক্তদাতা', color: 'text-red-600' },
  { href: '/esheba/tutor/login', icon: 'school', label: 'টিউটর', color: 'text-emerald-600' },
  { href: '/auth/login?role=diagnostic', icon: 'biotech', label: 'ডায়াগনস্টিক', color: 'text-cyan-600' },
  { href: '/eshastho/caregiver/login', icon: 'volunteer_activism', label: 'কেয়ারগিভার', color: 'text-amber-600' },
  { href: '/eshastho/physiotherapist/login', icon: 'directions_walk', label: 'ফিজিওথেরাপিস্ট', color: 'text-blue-600' },
  { href: '/auth/login?role=ambulance', icon: 'ambulance', label: 'অ্যাম্বুলেন্স', color: 'text-red-600' },
  { href: '/auth/login?role=event_boy', icon: 'celebration', label: 'ইভেন্ট বয়', color: 'text-purple-700' },
];

function RoleModal({ modalKey, title, subtitle, roles }: { modalKey: 'login' | 'join'; title: string; subtitle: string; roles: Role[] }) {
  const router = useRouter();
  const modal = useUIStore((s) => s.modal);
  const closeModal = useUIStore((s) => s.closeModal);
  const open = modal === modalKey;

  const handleRoleSelect = (href: string) => {
    closeModal();
    router.push(href);
  };

  return (
    <Modal open={open} onClose={closeModal} size="lg" className="!overflow-hidden">
      <ModalCloseButton onClose={closeModal} className="top-4 right-4" />
      <div className="px-5 pt-6 pb-2 text-center sm:px-8">
        <h5 className="text-lg font-bold text-slate-900 sm:text-xl">{title}</h5>
        <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="grid grid-cols-3 gap-3 p-5 sm:gap-4 sm:p-6 sm:pt-4">
        {roles.map((r) => (
          <button
            type="button"
            key={r.label}
            onClick={() => handleRoleSelect(r.href)}
            className="group flex flex-col items-center gap-1.5 rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white hover:shadow-md active:scale-[0.98] sm:p-4"
          >
            <span className={`material-symbols-rounded ${r.color ?? 'text-brand'}`} style={{ fontSize: 28 }}>
              {r.icon}
            </span>
            <span className="text-[11px] leading-tight font-semibold text-slate-700 sm:text-xs">{r.label}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

export function JoinUsModal() {
  return (
    <RoleModal
      modalKey="join"
      title="আমাদের নেটওয়ার্কে যুক্ত হোন"
      subtitle="রেজিস্টার করতে আপনার ভূমিকা নির্বাচন করুন।"
      roles={joinRoles}
    />
  );
}

export function LoginModal() {
  return (
    <RoleModal
      modalKey="login"
      title="আপনার অ্যাকাউন্টে লগইন করুন"
      subtitle="লগইন করতে আপনার ভূমিকা নির্বাচন করুন।"
      roles={loginRoles}
    />
  );
}
