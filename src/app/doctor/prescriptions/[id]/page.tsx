"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { doctorPrescriptionApi } from '@/lib/api';

function PrescriptionDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const rxId = Number(unwrappedParams.id);

  const [prescription, setPrescription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRx() {
      try {
        setLoading(true);
        const data = await doctorPrescriptionApi.getById(rxId);
        setPrescription(data);
      } catch (err) {
        console.error('Error loading prescription:', err);
      } finally {
        setLoading(false);
      }
    }
    loadRx();
  }, [rxId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading || !prescription) {
    return (
      <div className="py-12 text-center">
        <div className="spinner text-emerald-600" role="status"></div>
        <p className="mt-2 text-sm text-slate-500">প্রেসক্রিপশন লোড হচ্ছে...</p>
      </div>
    );
  }

  const doctor = prescription.doctor;
  const user = doctor?.user;

  return (
    <div className="space-y-4">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="card-tl mb-6 flex flex-col items-center justify-between gap-4 p-4 print:hidden sm:flex-row">
        <div className="flex items-center gap-2">
          <Link href="/doctor/prescriptions" className="btn-sm btn-outline">
            &larr; সকল প্রেসক্রিপশন
          </Link>
          <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
            {prescription.prescription_number}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-primary w-full px-6 sm:w-auto"
          >
            <i className="bi bi-printer-fill"></i>
            <span>A4 প্রিন্ট করুন (Print)</span>
          </button>
        </div>
      </div>

      {/* A4 PRINTABLE PRESCRIPTION SHEET */}
      <div className="flex justify-center">
        <div className="prescription-print-area relative min-h-[1100px] w-full max-w-[850px] rounded-2xl border border-slate-200 bg-white p-12 text-[14px] shadow-sm">
          {/* 1. DOCTOR & CLINIC HEADER */}
          <div className="mb-4 flex items-start justify-between border-b border-slate-200 pb-6">
            <div>
              <h3 className="mb-1 text-2xl font-bold text-brand">
                {user?.name || 'ডাক্তার'}
              </h3>
              <div className="mb-1 text-sm font-semibold text-slate-500">
                {doctor?.qualifications?.map((q: any) => `${q.degree} (${q.institute})`).join(', ') || 'MBBS'}
              </div>
              <span className="block text-sm font-bold text-slate-900">
                {doctor?.designation || 'কনসালট্যান্ট'}
              </span>
              <span className="badge-green mt-1">
                BMDC Reg: {doctor?.bmdc_number}
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-right">
              <img
                src="/assets/images/logo.jpg"
                alt="Sohojogi"
                style={{ objectFit: 'contain' }}
                className="h-[42px] w-auto rounded-lg shadow-2xs"
              />
              <div className="text-right">
                <span className="block text-lg font-bold leading-none text-emerald-600">সহযোগী হেলথকেয়ার</span>
                <span className="block text-sm text-slate-500">ডিজিটাল প্রেসক্রিপশন নেটওয়ার্ক</span>
                <span className="block text-[0.75rem] text-slate-500">হেল্পলাইন: ০৯৬১০-০১০৬১৬</span>
              </div>
            </div>
          </div>

          {/* 2. PATIENT STRIP BAR */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-900">
            <div>
              <span className="text-slate-500">রোগীর নাম: </span>
              <strong>{prescription.patient_name}</strong>
            </div>
            <div>
              <span className="text-slate-500">বয়স: </span>
              <strong>{prescription.patient_age ? `${prescription.patient_age} বছর` : '—'}</strong>
            </div>
            <div>
              <span className="text-slate-500">লিঙ্গ: </span>
              <strong>{prescription.patient_gender === 'male' ? 'পুরুষ' : 'মহিলা'}</strong>
            </div>
            <div>
              <span className="text-slate-500">তারিখ: </span>
              <strong>{new Date(prescription.created_at).toLocaleDateString('bn-BD')}</strong>
            </div>
            <div>
              <span className="text-slate-500">প্রেসক্রিপশন নং: </span>
              <strong className="font-mono text-emerald-600">{prescription.prescription_number}</strong>
            </div>
          </div>

          {/* 3. MAIN PRESCRIPTION BODY */}
          <div className="grid min-h-[650px] grid-cols-12 gap-6">
            {/* LEFT COLUMN: Clinical Findings & Investigations (30%) */}
            <div className="col-span-4 border-r border-slate-200 pr-4 text-[13px]">
              {prescription.symptoms && (
                <div className="mb-6">
                  <h6 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase text-slate-900">
                    উপসর্গ (Symptoms)
                  </h6>
                  <p className="mb-0 whitespace-pre-line text-sm text-slate-600">
                    {prescription.symptoms}
                  </p>
                </div>
              )}

              {prescription.clinical_findings && (
                <div className="mb-6">
                  <h6 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase text-slate-900">
                    পরীক্ষার ফলাফল (O/E)
                  </h6>
                  <p className="mb-0 whitespace-pre-line text-sm text-slate-600">
                    {prescription.clinical_findings}
                  </p>
                </div>
              )}

              {prescription.diagnosis && (
                <div className="mb-6">
                  <h6 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase text-slate-900">
                    রোগ নির্ণয় (Diagnosis)
                  </h6>
                  <p className="mb-0 text-sm font-semibold text-slate-900">
                    {prescription.diagnosis}
                  </p>
                </div>
              )}

              {prescription.investigations && prescription.investigations.length > 0 && (
                <div className="mb-6">
                  <h6 className="mb-2 border-b border-slate-200 pb-1 text-sm font-bold uppercase text-slate-900">
                    প্রয়োজনীয় টেস্ট (Investigation)
                  </h6>
                  <ul className="mb-0 list-none p-0 text-sm text-slate-600">
                    {prescription.investigations.map((inv: any, idx: number) => (
                      <li key={inv.id || idx} className="mb-1">
                        • <strong>{inv.test_name}</strong>
                        {inv.instructions && <span className="block text-[0.75rem] text-slate-500">({inv.instructions})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Medicines Rx (70%) */}
            <div className="col-span-8 pl-4">
              <div className="mb-6 flex items-center gap-2">
                <span className="text-5xl font-bold leading-none text-brand">℞</span>
              </div>

              {/* Medicine List */}
              <div className="space-y-4 mb-12">
                {prescription.items && prescription.items.map((item: any, idx: number) => (
                  <div key={item.id || idx} className="mb-4">
                    <div className="flex items-baseline gap-2">
                      <strong className="text-base font-mono text-slate-900">{idx + 1}.</strong>
                      <div>
                        <strong className="text-base text-slate-900">{item.medicine_name}</strong>
                        {item.dosage && <span className="badge ml-2 border border-slate-200 bg-slate-100 text-slate-900">{item.dosage}</span>}
                      </div>
                    </div>

                    <div className="mt-1 flex items-center gap-4 pl-4 text-sm text-slate-600">
                      <span className="font-mono font-bold text-slate-900">{item.frequency || '১+০+১'}</span>
                      <span>—</span>
                      <span>{item.duration || '৭ দিন'}</span>
                      <span>—</span>
                      <span className="italic text-slate-500">{item.instructions || 'খাবার পর'}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Advice */}
              {prescription.advice && (
                <div className="mt-12 border-t border-slate-200 pt-6">
                  <h6 className="mb-2 text-sm font-bold uppercase text-slate-900">উপদেশ (Advice):</h6>
                  <p className="mb-0 whitespace-pre-line text-sm text-slate-600">
                    {prescription.advice}
                  </p>
                </div>
              )}

              {/* Follow-up Date */}
              {prescription.follow_up_date && (
                <div className="mt-6 inline-block rounded-lg border border-slate-200 bg-slate-100 p-2 text-sm">
                  <span className="text-slate-500">পরবর্তী সাক্ষাতের তারিখ: </span>
                  <strong className="text-emerald-600">{prescription.follow_up_date}</strong>
                </div>
              )}
            </div>
          </div>

          {/* 4. FOOTER WITH SIGNATURE */}
          <div className="absolute right-0 bottom-0 left-0 p-12 pt-0">
            <div className="flex items-end justify-between border-t border-slate-200 pt-4">
              <div className="text-sm text-slate-500">
                <span>সহযোগী হেলথকেয়ার ডিজিটাল প্রেসক্রিপশন সিস্টেম</span>
                <span className="block text-[0.75rem]">* এই প্রেসক্রিপশনটি ডাক্তারের ডিজিটাল অনুমোদন প্রাপ্ত।</span>
              </div>

              <div className="w-[220px] text-center">
                <div className="mb-1 border-b border-slate-200 pb-2">
                  <strong className="block text-sm text-slate-900">{user?.name}</strong>
                  <span className="text-[0.75rem] text-slate-500">BMDC: {doctor?.bmdc_number}</span>
                </div>
                <span className="text-[0.75rem] text-slate-500">ডাক্তারের স্বাক্ষর</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Specific CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .prescription-print-area,
          .prescription-print-area * {
            visibility: visible;
          }
          .prescription-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 30px !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function PrescriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="py-12 text-center"><div className="spinner text-emerald-600" role="status"></div></div>}>
      <PrescriptionDetailContent params={params} />
    </Suspense>
  );
}
