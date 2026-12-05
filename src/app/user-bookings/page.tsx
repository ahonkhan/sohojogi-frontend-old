"use client";
import React from 'react';
import Link from 'next/link';

export default function UserBookingsPage() {
  return (
    <div className="page-container py-12">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {/* Sidebar */}
        <div className="mb-4 md:col-span-1">
          <div className="card-tl border-0" />
        </div>

        {/* Main */}
        <div className="md:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="mb-0 text-xl font-bold text-slate-900">আমার বুকিং সমূহ</h4>
          </div>

          <div className="card-tl border-0">
            <div className="p-4 sm:p-6">
              <div className="table-wrap">
                <table className="table-tl">
                  <thead>
                    <tr>
                      <th>তারিখ</th>
                      <th>সার্ভিস টাইপ</th>
                      <th>স্ট্যাটাস</th>
                      <th>বিস্তারিত</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <span className="block font-semibold" />
                        <span className="text-sm text-slate-500" />
                      </td>
                      <td>
                        <span className="badge bg-cyan-500/10 text-cyan-600 px-2 py-1" />
                      </td>
                      <td>
                        <span className="badge bg-amber-400/10 text-amber-500 px-2 py-1">Pending</span>
                        <span className="badge bg-emerald-600/10 text-emerald-600 px-2 py-1">Confirmed</span>
                        <span className="badge bg-slate-500/10 text-slate-500 px-2 py-1" />
                      </td>
                      <td>
                        <Link href="#" className="btn-sm btn-outline rounded-full px-3">
                          দেখুন
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex justify-center" />

              <div className="py-12 text-center text-slate-500">
                <span className="material-symbols-rounded mb-4 text-[48px] opacity-50">history</span>
                <h6 className="text-base font-semibold text-slate-900">কোন বুকিং পাওয়া যায়নি</h6>
                <p className="mb-0 text-sm">আপনি এখনও কোন সার্ভিস রিকুয়েস্ট বা বুকিং করেননি।</p>
                <Link href="/" className="btn-outline mt-4">
                  সার্ভিস খুঁজুন
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
