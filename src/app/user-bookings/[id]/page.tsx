"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BookingDetailPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <span className="spinner text-emerald-600" role="status" />
    </div>
  );
}
