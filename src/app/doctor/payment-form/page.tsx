"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DoctorPaymentFormRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/doctor/subscription');
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="spinner text-emerald-600" role="status" />
    </div>
  );
}
