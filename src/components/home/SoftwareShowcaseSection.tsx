"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Modal from '@/components/common/Modal';

interface SoftwareItem {
  id: string;
  type: 'ready' | 'custom';
  title: string;
  category: string;
  badge: string;
  badgeColor?: string;
  icon: string;
  features: string[];
  price: string;
  priceNote: string;
  serviceCharge: string;
  paymentPolicy: string;
  deliveryTime: string;
  demoUrl?: string;
}

const READY_SOFTWARES: SoftwareItem[] = [
  { id: "tallybook", type: "ready", title: "TallyBook", category: "Business & POS", badge: "Popular", icon: "bi-calculator-fill", features: ["Daily Income & Expense Ledger", "Barcode & POS Billing", "Stock & Due Tracking", "Profit & Loss Reports"], price: "৳ 1,500", priceNote: "/ month", serviceCharge: "৳ 1,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "diasoft", type: "ready", title: "DiaSoft", category: "Diagnostic", badge: "Lab", icon: "bi-microscope", features: ["Lab Sample & Test Tracking", "Automated Report Printing", "Doctor Commission Ledger", "Patient SMS Notification"], price: "৳ 3,000", priceNote: "/ month", serviceCharge: "৳ 3,000 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "pharmasoft", type: "ready", title: "PharmaSoft", category: "Pharmacy", badge: "Pharmacy", icon: "bi-capsule", features: ["Batch & Expiry Alerts", "Generic & Brand Search", "Supplier Purchase & Return", "VAT & Discount Billing"], price: "৳ 1,200", priceNote: "/ month", serviceCharge: "৳ 1,200 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "carex", type: "ready", title: "CareX", category: "Hospital", badge: "Hospital", icon: "bi-hospital-fill", features: ["IPD, OPD & Ward Management", "Doctor Appointment & Serial", "Pharmacy & Lab Integration", "Discharge & Billing"], price: "৳ 4,500", priceNote: "/ month", serviceCharge: "৳ 4,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "fillport", type: "ready", title: "FillPort", category: "Fuel Station", badge: "Fuel", icon: "bi-fuel-pump-fill", features: ["Nozzle & Meter Reading", "Shift-wise Cash Reconciliation", "Corporate Credit Billing", "Tank Stock Monitoring"], price: "৳ 2,500", priceNote: "/ month", serviceCharge: "৳ 2,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "edubook", type: "ready", title: "EduBook", category: "Education", badge: "School ERP", icon: "bi-mortarboard-fill", features: ["Student Admission & ID Card", "Fee Collection & Receipts", "Exam Result & Tabulation", "SMS Attendance Alerts"], price: "৳ 2,000", priceNote: "/ month", serviceCharge: "৳ 2,000 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "medx", type: "ready", title: "MedX", category: "Medical", badge: "Clinic", icon: "bi-heart-pulse-fill", features: ["Digital Rx & Drug Database", "Patient History & Follow-up", "Appointment Queue Display", "Chamber Billing"], price: "৳ 1,800", priceNote: "/ month", serviceCharge: "৳ 1,800 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "denx", type: "ready", title: "DenX", category: "Dental", badge: "Dental", icon: "bi-emoji-smile-fill", features: ["Interactive Dental Charting", "Treatment Plan & Installments", "X-Ray & Image Attachments", "Follow-up Reminders"], price: "৳ 2,000", priceNote: "/ month", serviceCharge: "৳ 2,000 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "somitybook", type: "ready", title: "SomityBook", category: "Cooperative", badge: "Somity", icon: "bi-people-fill", features: ["Member Savings & DPS", "Loan Disbursement & EMI", "Field Collector App Support", "Profit & Dividend Sheet"], price: "৳ 2,200", priceNote: "/ month", serviceCharge: "৳ 2,200 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "amardolil", type: "ready", title: "Amardolil", category: "Legal & Deed", badge: "Deed", icon: "bi-file-earmark-text-fill", features: ["Deed & Document Indexing", "Client & Case Tracking", "Secure Cloud Backup", "Quick Search by Dag/Khatian"], price: "৳ 1,800", priceNote: "/ month", serviceCharge: "৳ 1,800 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "shopport", type: "ready", title: "ShopPort", category: "E-commerce", badge: "Store", icon: "bi-cart-check-fill", features: ["Modern Online Storefront", "Courier & COD Tracking", "Inventory & Variant Control", "Payment Gateway Ready"], price: "৳ 2,500", priceNote: "/ month", serviceCharge: "৳ 2,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "tutorbook", type: "ready", title: "TutorBook", category: "Academy", badge: "Academy", icon: "bi-book-half", features: ["Batch & Routine Scheduling", "Tutor Payout & Attendance", "Student Fee & Due Alerts", "Exam & Progress Reports"], price: "৳ 1,500", priceNote: "/ month", serviceCharge: "৳ 1,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "prodport", type: "ready", title: "ProdPort", category: "Production", badge: "Factory", icon: "bi-box-seam-fill", features: ["Raw Material & BOM", "Production Batch Tracking", "Wastage & Cost Analysis", "Finished Goods Inventory"], price: "৳ 3,500", priceNote: "/ month", serviceCharge: "৳ 3,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" },
  { id: "bhojon", type: "ready", title: "Bhojon", category: "Restaurant", badge: "POS", icon: "bi-cup-hot-fill", features: ["Table & Dine-in Management", "Kitchen Order Ticket (KOT)", "Takeaway & Delivery POS", "Recipe & Stock Control"], price: "৳ 1,500", priceNote: "/ month", serviceCharge: "৳ 1,500 / mo", paymentPolicy: "Monthly", deliveryTime: "24 Hours" }
];
const CUSTOM_SOFTWARES: SoftwareItem[] = [
  {
    id: 'custom-erp',
    type: 'custom',
    title: 'কাস্টম এন্টারপ্রাইজ ইআরপি (Custom ERP)',
    category: 'ফ্যাক্টরি, করপোরেট ও সাপ্লাই চেইন প্রতিষ্ঠান',
    badge: 'এন্টারপ্রাইজ',
    badgeColor: '#6366f1',
    icon: 'bi-diagram-3-fill',
    features: [
      'আপনার নিজস্ব ব্যবসায়িক পলিসি ও ওয়ার্কফ্লো অনুযায়ী কাস্টম তৈরি',
      'এইচআর, বায়োমেট্রিক পে-রোল ও ইনভেন্টরি ম্যানেজমেন্ট',
      'মাল্টি-লেয়ার রোল এক্সেস, সিকিউরিটি ও অডিট ট্রায়াল',
      'সম্পূর্ণ সোর্স কোড ও বুদ্ধিবৃত্তিক সম্পত্তি (IP) হস্তান্তর',
      'থার্ড-পার্টি হার্ডওয়্যার ও অ্যাকাউন্টিং সফটওয়্যার API সিঙ্ক',
    ],
    price: '৳ ৮০,০০০+',
    priceNote: 'রিকোয়ারমেন্ট ও মডিউল অনুযায়ী বাজেট',
    serviceCharge: '১ম বছর সম্পূর্ণ ফ্রি মেইনটেন্যান্স; পরবর্তী বছর ১৫% AMC',
    paymentPolicy: '৩০% প্রজেক্ট স্টার্ট, ৪০% বিটা রিলিজ, ৩০% হ্যান্ডওভার',
    deliveryTime: '১৫ - ৪৫ কার্যদিবস',
  },
  {
    id: 'custom-mobile-app',
    type: 'custom',
    title: 'অন-ডিমান্ড মোবাইল অ্যাপ (iOS ও Android)',
    category: 'স্টার্টআপ, ডেলিভারি ও সার্ভিস বুকিং প্ল্যাটফর্ম',
    badge: 'মোবাইল সলিউশন',
    badgeColor: '#ec4899',
    icon: 'bi-phone-fill',
    features: [
      'Flutter / React Native ভিত্তিক সুপার-ফাস্ট মোবাইল অ্যাপস',
      'লাইভ জিপিএস ট্র্যাকিং ও গুগল ম্যাপস রিয়েলটাইম নেভিগেশন',
      'ইন-অ্যাপ পুশ নোটিফিকেশন ও ইনস্ট্যান্ট লাইভ চ্যাট',
      'মোবাইল ওটিপি ভেরিফিকেশন ও বায়োমেট্রিক ফিঙ্গারপ্রিন্ট লগইন',
      'প্লে স্টোর ও অ্যাপ স্টোর পাবলিশিং ও রিভিউ হ্যান্ডলিং সহায়তা',
    ],
    price: '৳ ৫০,০০০+',
    priceNote: 'ফিচার ও স্ক্রিন সংখ্যা অনুযায়ী কাস্টম কোটেশন',
    serviceCharge: '৬ মাস ডেডিকেটেড ফ্রি টেকনিক্যাল সাপোর্ট ও বাগ ফিক্সিং',
    paymentPolicy: 'মাইলস্টোন ভিত্তিক কিস্তিতে ৩ ভাগে পরিশোধ',
    deliveryTime: '২০ - ৩৫ দিন',
  },
  {
    id: 'custom-marketplace',
    type: 'custom',
    title: 'মাল্টি-ভেন্ডর মার্কেটপ্লেস ও প্ল্যাটফর্ম',
    category: 'ই-কমার্স মার্কেটপ্লেস, রাইড ও ফুড ডেলিভারি',
    badge: 'হাই-স্কেল',
    badgeColor: '#f97316',
    icon: 'bi-shop-window',
    features: [
      'ভেন্ডর পোর্টাল, কাস্টমার অ্যাপ ও ডেলিভারি বয় প্যানেল',
      'অটোমেটিক কমিশন স্প্লিট ও মার্চেন্ট ব্যাংক পে-আউট',
      'মাইক্রোসার্ভিসেস আর্কিটেকচার যা লক্ষাধিক ট্রাফিক হ্যান্ডেল করে',
      'অ্যাডভান্সড সার্চ ইঞ্জিন, ফিল্টারিং ও রিকমেন্ডেশন সিস্টেম',
      '২৪/৭ সার্ভার মনিটরিং ও ক্লাউড অটো-স্কেলিং কনফিগারেশন',
    ],
    price: '৳ ৬০,০০০+',
    priceNote: 'বিজনেস মডেল ও স্কেল অনুযায়ী কোটেশন',
    serviceCharge: '৬ মাস ফ্রি ডেডিকেটেড সার্ভার ও সিস্টেম অপ্টিমাইজেশন',
    paymentPolicy: '৩টি সমান কিস্তিতে মাইলস্টোন অনুযায়ী পেমেন্ট',
    deliveryTime: '২৫ - ৪০ দিন',
  },
  {
    id: 'custom-edutech',
    type: 'custom',
    title: 'এডুকেশন ও ইনস্টিটিউট ERP (EduTech)',
    category: 'স্কুল, কলেজ, বিশ্ববিদ্যালয় ও বড় কোচিং সেন্টার',
    badge: 'এডুকেশন',
    badgeColor: '#14b8a6',
    icon: 'bi-mortarboard-fill',
    features: [
      'অনলাইন ভর্তি আবেদন ও মোবাইল ব্যাংকিং ফি কালেকশন',
      'বায়োমেট্রিক ও ডিজিটাল স্টুডেন্ট-টিচার অ্যাটেনডেন্স',
      'স্বয়ংক্রিয় পরীক্ষার গ্রেডশিট, টেবুলেশন ও এসএমএস অ্যালার্ট',
      'লাইব্রেরি বুক ট্র্যাকিং ও ডিজিটাল আইডি কার্ড জেনারেশন',
      'অভিভাবক ও শিক্ষার্থীদের জন্য আলাদা ওয়েব ও অ্যাপ পোর্টাল',
    ],
    price: '৳ ৩৫,০০০+',
    priceNote: 'শিক্ষার্থী সংখ্যা ও ক্যাম্পাস মডিউল অনুযায়ী কোটেশন',
    serviceCharge: 'প্রথম ৩ মাস ফ্রি সাপোর্ট; পরবর্তীতে সাশ্রয়ী বার্ষিক রিনিউয়াল',
    paymentPolicy: '৫০% অগ্রিম ও ৫০% সফল ট্রেনিং শেষে',
    deliveryTime: '১০ - ২০ দিন',
  },
];

export default function SoftwareShowcaseSection() {
  const [activeTab, setActiveTab] = useState<'ready' | 'custom'>('ready');
  const [softwarePage, setSoftwarePage] = useState(0);
  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareItem | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  // Quick form state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const currentList = activeTab === 'ready' ? READY_SOFTWARES : CUSTOM_SOFTWARES;
  const pageSize = 4;
  const totalPages = Math.ceil(currentList.length / pageSize);
  const pagedList = currentList.slice(softwarePage * pageSize, softwarePage * pageSize + pageSize);

  const handleOpenOrder = (software: SoftwareItem) => {
    setSelectedSoftware(software);
    setSubmitted(false);
    setOrderModalOpen(true);
  };

  const handleOpenDemo = (software: SoftwareItem) => {
    setSelectedSoftware(software);
    setDemoModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setOrderModalOpen(false);
      setSubmitted(false);
      setClientName('');
      setClientPhone('');
      setClientCompany('');
      setClientNote('');
    }, 2500);
  };

  return (
    <section className="relative overflow-hidden bg-slate-50 py-6 sm:py-8" id="ready-software">
      <div className="page-container relative z-10">
        {/* Section Header */}
        <div className="mb-8 text-center">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-sm">
            <i className="bi bi-laptop text-sm text-emerald-600" />
            <span>IT & Software Solutions</span>
          </div>

          <h2 className="mb-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Smart Software for Smarter Business
          </h2>

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            আপনার ব্যবসার গতি বাড়াতে এবং কার্যক্রমকে ডিজিটাল ও স্বয়ংক্রিয় করতে আমাদের রেডিমেড ও অন-ডিমান্ড কাস্টম সফটওয়্যার সলিউশন।
          </p>

          {/* Tab Selector: Ready Software vs Customized Software */}
          <div className="mt-6 inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('ready')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'ready'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-box-seam-fill text-base" />
              <span>রেডি সফটওয়্যার (Ready Software)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'custom'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-gear-wide-connected text-base" />
              <span>কাস্টমাইজড সফটওয়্যার (Custom Software)</span>
            </button>
          </div>
        </div>

        {/* Tab Intro Banner */}
        <div className="mb-8 rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
                <i className={activeTab === 'ready' ? 'bi bi-lightning-charge-fill' : 'bi bi-tools'} />
              </div>
              <div>
                <h4 className="mb-0.5 text-base font-bold text-slate-900">
                  {activeTab === 'ready'
                    ? 'তাত্ক্ষণিক ইনস্টলেশন ও ২৪ ঘণ্টার মধ্যে লাইভ ব্যবহারের উপযোগী রেডিমেড সলিউশন'
                    : 'আপনার প্রতিষ্ঠানের রিকয়ারমেন্ট ও নির্দিষ্ট পলিসি অনুযায়ী শতভাগ নিজস্ব কাস্টম ডেভেলপমেন্ট'}
                </h4>
                <p className="mb-0 text-xs text-slate-500">
                  {activeTab === 'ready'
                    ? 'লাইভ ডেমো দেখে যাচাই করুন এবং সহজ মাসিক সার্ভিস চার্জে সার্বক্ষণিক টেক সাপোর্ট পান।'
                    : 'সম্পূর্ণ সোর্স কোড ও মেধা সম্পত্তি হস্তান্তর, নমনীয় কিস্তি এবং ডেডিকেটেড ডেভেলপমেন্ট টিম।'}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/esheba/software-services"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <span>সকল প্যাকেজ ও সার্ভিস</span>
                <i className="bi bi-arrow-right" />
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pagedList.map((item) => (
            <div
              key={item.id}
              className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl"
            >
              <div>
                {/* Card Header */}
                <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-emerald-50/20 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl text-emerald-700 shadow-inner">
                      <i className={`bi ${item.icon}`} />
                    </div>
                    <span
                      className="rounded-full border bg-white px-3 py-1 text-[0.72rem] font-bold shadow-sm"
                      style={{
                        color: item.badgeColor || '#10b981',
                        borderColor: `${item.badgeColor || '#10b981'}40`,
                      }}
                    >
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="mb-1 text-[1.1rem] font-extrabold tracking-tight text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mb-0 text-xs font-semibold text-emerald-700">
                    <i className="bi bi-tag-fill mr-1 text-[11px]" />
                    {item.category}
                  </p>
                </div>

                {/* Features List */}
                <div className="p-5">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    মূল ফিচারসমূহ:
                  </div>
                  <ul className="mb-5 space-y-2 text-[0.82rem] text-slate-600">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <i className="bi bi-check-circle-fill shrink-0 text-emerald-600 text-[13px] mt-0.5" />
                        <span className="leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Pricing & Service Charge Breakdown Box */}
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5 text-xs">
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="font-semibold text-slate-600">মূল্য / সেটআপ:</span>
                      <div className="text-right">
                        <span className="text-lg font-black text-brand">{item.price}</span>
                        <div className="text-[10px] text-slate-500">{item.priceNote}</div>
                      </div>
                    </div>

                    <div className="mb-1.5 border-t border-emerald-200/60 pt-2">
                      <div className="font-bold text-slate-800">
                        <i className="bi bi-gear-fill text-emerald-600 mr-1" />
                        সার্ভিস চার্জ ও সাপোর্ট:
                      </div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                        {item.serviceCharge}
                      </div>
                    </div>

                    <div className="border-t border-emerald-200/60 pt-2">
                      <div className="font-bold text-slate-800">
                        <i className="bi bi-credit-card-2-front-fill text-emerald-600 mr-1" />
                        পেমেন্ট পলিসি:
                      </div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                        {item.paymentPolicy}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-emerald-200/60 pt-1.5 text-[11px] font-semibold text-slate-600">
                      <span>ডেলিভারি সময়:</span>
                      <span className="text-emerald-700 font-bold">{item.deliveryTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-slate-100 bg-slate-50/60 p-4">
                <div className="flex gap-2">
                  {item.type === 'ready' && (
                    <button
                      type="button"
                      onClick={() => handleOpenDemo(item)}
                      className="btn-sm flex-1 rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-800"
                    >
                      <i className="bi bi-play-circle-fill mr-1 text-emerald-600" />
                      লাইভ ডেমো
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenOrder(item)}
                    className="btn-sm flex-1 rounded-xl bg-brand py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#166534] active:scale-[0.98]"
                  >
                    <i className="bi bi-cart-plus-fill mr-1" />
                    {item.type === 'ready' ? 'অর্ডার করুন' : 'প্রস্তাবনা নিন'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Contact / Customization Strip */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <i className="bi bi-headset" />
                সরাসরি সফটওয়্যার কনসাল্টেশন
              </span>
              <h4 className="mb-1 text-xl font-extrabold text-slate-900">
                আপনার প্রতিষ্ঠানের জন্য কোন সফটওয়্যারটি সঠিক বুঝতে পারছেন না?
              </h4>
              <p className="mb-0 text-sm text-slate-600">
                আমাদের টেকনিক্যাল এক্সপার্টের সাথে কথা বলে বিনামূল্যে পরামর্শ ও ফ্রি লাইভ ডেমো শিডিউল বুক করুন।
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href="https://wa.me/8801700000000?text=Hello%20Sohojogi,%20I%20am%20interested%20in%20your%20software%20solutions."
                target="_blank"
                rel="noopener noreferrer"
                className="btn inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#20ba5c]"
              >
                <i className="bi bi-whatsapp text-base" />
                <span>হোয়াটসঅ্যাপে কথা বলুন</span>
              </a>

              <a
                href="tel:09613787801"
                className="btn inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534]"
              >
                <i className="bi bi-telephone-outbound-fill text-sm" />
                <span>সরাসরি কল করুন</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Order / Inquiry Modal */}
      <Modal open={orderModalOpen} onClose={() => setOrderModalOpen(false)} size="md">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                {selectedSoftware?.type === 'ready' ? 'সফটওয়্যার অর্ডার রিকোয়েস্ট' : 'কাস্টম প্রজেক্ট প্রস্তাবনা'}
              </span>
              <h3 className="mb-0 text-lg font-bold text-slate-900 sm:text-xl">
                {selectedSoftware?.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="icon-btn !h-8 !w-8"
              aria-label="Close"
            >
              <i className="bi bi-x-lg text-sm" />
            </button>
          </div>

          {submitted ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
                <i className="bi bi-check-lg" />
              </div>
              <h4 className="mb-1 text-lg font-bold text-slate-900">আপনার রিকোয়েস্ট সফলভাবে গ্রহণ করা হয়েছে!</h4>
              <p className="text-sm text-slate-600">
                আমাদের সফটওয়্যার কনসাল্ট্যান্ট শীঘ্রই আপনার দেওয়া মোবাইল নম্বরে যোগাযোগ করবেন।
              </p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200/70">
                <div className="flex justify-between font-semibold">
                  <span>প্রাইস / বাজেট: <strong className="text-brand font-bold">{selectedSoftware?.price}</strong></span>
                  <span>ডেলিভারি: <strong className="text-slate-800">{selectedSoftware?.deliveryTime}</strong></span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  সার্ভিস চার্জ: {selectedSoftware?.serviceCharge}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">আপনার নাম *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="যেমন: 01711XXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">প্রতিষ্ঠান বা ব্যবসার নাম (যদি থাকে)</label>
                <input
                  type="text"
                  value={clientCompany}
                  onChange={(e) => setClientCompany(e.target.value)}
                  placeholder="যেমন: আল-মদিনা ফার্মেসি / মেসার্স ট্রেডার্স"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">আপনার নির্দিষ্ট কোনো বিশেষ চাহিদা / নোট</label>
                <textarea
                  rows={2}
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                  placeholder="কোন কোন ফিচার চান বা বিস্তারিত..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="btn w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
                >
                  রিকোয়েস্ট সাবমিট করুন
                </button>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Live Demo Modal */}
      <Modal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} size="md">
        <div className="p-5 sm:p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
            <i className="bi bi-display" />
          </div>
          <h3 className="mb-1 text-lg font-bold text-slate-900 sm:text-xl">
            {selectedSoftware?.title} - লাইভ ডেমো
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            সফটওয়্যারের সকল ফিচার, ড্যাশবোর্ড ও রিপোর্ট নিজে পরীক্ষা করে দেখতে নিচের বাটনে ক্লিক করুন।
          </p>

          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-1.5">
            <div className="font-bold text-slate-700">ডেমো অ্যাক্সেস ডিটেইলস:</div>
            <div>ইউজারনেম: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">admin@sohojogi360.com</code></div>
            <div>পাসওয়ার্ড: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">demo1234</code></div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setDemoModalOpen(false);
                if (selectedSoftware) handleOpenOrder(selectedSoftware);
              }}
              className="btn flex-1 rounded-xl border border-brand bg-white py-2 text-xs font-bold text-brand hover:bg-emerald-50"
            >
              লাইসেন্স অর্ডার করুন
            </button>
            <a
              href={selectedSoftware?.demoUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn flex-1 rounded-xl bg-brand py-2 text-xs font-bold text-white hover:bg-[#166534]"
            >
              সরাসরি ডেমো পেইজে যান <i className="bi bi-box-arrow-up-right ml-1" />
            </a>
          </div>
        </div>
      </Modal>
    </section>
  );
}
