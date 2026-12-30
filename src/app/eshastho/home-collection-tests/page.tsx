'use client';

import React from 'react';
import Link from 'next/link';
import PathologyHomeCollectionSection from '@/components/home/PathologyHomeCollectionSection';

export default function HomeCollectionTestsPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <div className="border-b border-slate-200/80 bg-white">
        <div className="page-container py-3">
          <nav aria-label="breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <li>
                <Link href="/" className="hover:text-brand">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/eshastho" className="hover:text-brand">
                  eShastho
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-slate-900" aria-current="page">
                Home Sample Collection
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <PathologyHomeCollectionSection />
    </div>
  );
}
