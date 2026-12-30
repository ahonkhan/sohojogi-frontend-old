"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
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
    title: 'Custom Enterprise ERP',
    category: 'Factory, Corporate & Supply Chain Organizations',
    badge: 'Enterprise',
    badgeColor: '#6366f1',
    icon: 'bi-diagram-3-fill',
    features: [
      'Custom built to match your business policies and workflow',
      'HR, biometric payroll, and inventory management',
      'Multi-layer role access, security, and audit trail',
      'Full source code and intellectual property (IP) handover',
      'Third-party hardware and accounting software API sync',
    ],
    price: '৳ 80,000+',
    priceNote: 'Budget based on requirements & modules',
    serviceCharge: '1st year free maintenance; 15% AMC from next year',
    paymentPolicy: '30% project start, 40% beta release, 30% handover',
    deliveryTime: '15 - 45 working days',
  },
  {
    id: 'custom-mobile-app',
    type: 'custom',
    title: 'On-Demand Mobile App (iOS & Android)',
    category: 'Startups, Delivery & Service Booking Platforms',
    badge: 'Mobile Solution',
    badgeColor: '#ec4899',
    icon: 'bi-phone-fill',
    features: [
      'Super-fast Flutter / React Native mobile apps',
      'Live GPS tracking and Google Maps real-time navigation',
      'In-app push notifications and instant live chat',
      'Mobile OTP verification and biometric fingerprint login',
      'Play Store & App Store publishing and review support',
    ],
    price: '৳ 50,000+',
    priceNote: 'Custom quote based on features & screen count',
    serviceCharge: '6 months dedicated free tech support & bug fixing',
    paymentPolicy: '3 milestone-based installments',
    deliveryTime: '20 - 35 days',
  },
  {
    id: 'custom-marketplace',
    type: 'custom',
    title: 'Multi-Vendor Marketplace & Platform',
    category: 'E-commerce Marketplace, Ride & Food Delivery',
    badge: 'High-Scale',
    badgeColor: '#f97316',
    icon: 'bi-shop-window',
    features: [
      'Vendor portal, customer app, and delivery boy panel',
      'Automatic commission split and merchant bank payout',
      'Microservices architecture built for high-volume traffic',
      'Advanced search engine, filtering, and recommendation system',
      '24/7 server monitoring and cloud auto-scaling setup',
    ],
    price: '৳ 60,000+',
    priceNote: 'Quote based on business model & scale',
    serviceCharge: '6 months free dedicated server & system optimization',
    paymentPolicy: '3 equal milestone-based installments',
    deliveryTime: '25 - 40 days',
  },
  {
    id: 'custom-edutech',
    type: 'custom',
    title: 'Education & Institute ERP (EduTech)',
    category: 'Schools, Colleges, Universities & Large Coaching Centers',
    badge: 'Education',
    badgeColor: '#14b8a6',
    icon: 'bi-mortarboard-fill',
    features: [
      'Online admission forms and mobile banking fee collection',
      'Biometric & digital student-teacher attendance',
      'Automated exam gradesheets, tabulation, and SMS alerts',
      'Library book tracking and digital ID card generation',
      'Dedicated web and app portals for parents & students',
    ],
    price: '৳ 35,000+',
    priceNote: 'Quote based on student count & campus modules',
    serviceCharge: 'First 3 months free support; affordable annual renewal after',
    paymentPolicy: '50% advance and 50% after successful training',
    deliveryTime: '10 - 20 days',
  },
];

interface SoftwareTheme {
  accentBg: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
  tagline: string;
  ratingCount: number;
  salesCount: number;
  version: string;
}

const SOFTWARE_THEMES: Record<string, SoftwareTheme> = {
  tallybook: { accentBg: '#facc15', accentText: '#111827', badgeBg: '#111827', badgeText: '#facc15', tagline: 'Smart accounting & POS billing', ratingCount: 24, salesCount: 340, version: 'V 3.2' },
  diasoft: { accentBg: '#38bdf8', accentText: '#082f49', badgeBg: '#082f49', badgeText: '#7dd3fc', tagline: 'Complete lab & report automation', ratingCount: 18, salesCount: 215, version: 'V 2.8' },
  pharmasoft: { accentBg: '#34d399', accentText: '#064e3b', badgeBg: '#064e3b', badgeText: '#6ee7b7', tagline: 'Pharmacy stock, batch & expiry', ratingCount: 31, salesCount: 410, version: 'V 4.0' },
  carex: { accentBg: '#60a5fa', accentText: '#1e3a8a', badgeBg: '#1e3a8a', badgeText: '#bfdbfe', tagline: 'Full hospital ERP & ward control', ratingCount: 15, salesCount: 128, version: 'V 3.5' },
  fillport: { accentBg: '#fb923c', accentText: '#431407', badgeBg: '#431407', badgeText: '#fed7aa', tagline: 'Nozzle meter & shift cash desk', ratingCount: 11, salesCount: 96, version: 'V 2.1' },
  edubook: { accentBg: '#a78bfa', accentText: '#2e1065', badgeBg: '#2e1065', badgeText: '#ddd6fe', tagline: 'School admission, fees & results', ratingCount: 22, salesCount: 280, version: 'V 3.0' },
  medx: { accentBg: '#2dd4bf', accentText: '#134e4a', badgeBg: '#134e4a', badgeText: '#99f6e4', tagline: 'Digital Rx & chamber queue', ratingCount: 19, salesCount: 195, version: 'V 2.6' },
  denx: { accentBg: '#f472b6', accentText: '#500724', badgeBg: '#500724', badgeText: '#fbcfe8', tagline: 'Dental chart & treatment plans', ratingCount: 9, salesCount: 84, version: 'V 1.9' },
  somitybook: { accentBg: '#fde047', accentText: '#1f2937', badgeBg: '#1f2937', badgeText: '#fef08a', tagline: 'Savings, DPS & EMI collection', ratingCount: 16, salesCount: 172, version: 'V 2.4' },
  amardolil: { accentBg: '#93c5fd', accentText: '#172554', badgeBg: '#172554', badgeText: '#dbeafe', tagline: 'Deed index & dag/khatian search', ratingCount: 13, salesCount: 112, version: 'V 2.0' },
  shopport: { accentBg: '#4ade80', accentText: '#14532d', badgeBg: '#14532d', badgeText: '#bbf7d0', tagline: 'Online store, courier & COD', ratingCount: 27, salesCount: 310, version: 'V 3.4' },
  tutorbook: { accentBg: '#fbbf24', accentText: '#451a03', badgeBg: '#451a03', badgeText: '#fde68a', tagline: 'Batch routine & tutor payouts', ratingCount: 14, salesCount: 145, version: 'V 2.2' },
  prodport: { accentBg: '#c4b5fd', accentText: '#2e1065', badgeBg: '#2e1065', badgeText: '#ede9fe', tagline: 'Factory BOM, batch & costing', ratingCount: 8, salesCount: 74, version: 'V 2.5' },
  bhojon: { accentBg: '#fca5a5', accentText: '#450a0a', badgeBg: '#450a0a', badgeText: '#fecaca', tagline: 'Restaurant KOT & table POS', ratingCount: 20, salesCount: 248, version: 'V 3.1' },
  'custom-erp': { accentBg: '#818cf8', accentText: '#1e1b4b', badgeBg: '#1e1b4b', badgeText: '#e0e7ff', tagline: 'Tailored enterprise automation', ratingCount: 12, salesCount: 68, version: 'CUSTOM' },
  'custom-mobile-app': { accentBg: '#f472b6', accentText: '#500724', badgeBg: '#500724', badgeText: '#fce7f3', tagline: 'Flutter & React Native apps', ratingCount: 17, salesCount: 92, version: 'MOBILE' },
  'custom-marketplace': { accentBg: '#fb923c', accentText: '#431407', badgeBg: '#431407', badgeText: '#ffedd5', tagline: 'Multi-vendor scalable platform', ratingCount: 10, salesCount: 54, version: 'SCALE' },
  'custom-edutech': { accentBg: '#2dd4bf', accentText: '#134e4a', badgeBg: '#134e4a', badgeText: '#ccfbf1', tagline: 'Full campus & LMS solution', ratingCount: 14, salesCount: 79, version: 'EDUTECH' },
};

const DEFAULT_THEME: SoftwareTheme = {
  accentBg: '#facc15',
  accentText: '#111827',
  badgeBg: '#111827',
  badgeText: '#facc15',
  tagline: 'Modern smart business software',
  ratingCount: 12,
  salesCount: 120,
  version: 'V 2.0',
};

function SoftwareCard({
  item,
  onDemo,
  onOrder,
}: {
  item: SoftwareItem;
  onDemo: (software: SoftwareItem) => void;
  onOrder: (software: SoftwareItem) => void;
}) {
  const theme = SOFTWARE_THEMES[item.id] || DEFAULT_THEME;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      {/* Split Marketplace Preview Banner */}
      <div className="grid h-[158px] w-full grid-cols-[44%_56%] overflow-hidden">
        {/* Left Accent Panel */}
        <div
          className="relative flex flex-col justify-between p-3"
          style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
        >
          <div className="flex items-center justify-between gap-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs"
                style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
              >
                <i className={`bi ${item.icon}`} />
              </span>
              <span className="truncate text-[0.72rem] font-extrabold tracking-tight">
                {item.title}
              </span>
            </div>
            <span
              className="shrink-0 rounded-full px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-wider"
              style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
            >
              {theme.version}
            </span>
          </div>

          <div className="my-auto py-1">
            <div className="text-[0.88rem] font-black leading-[1.15] tracking-tight line-clamp-3">
              {theme.tagline}
            </div>
          </div>

          <div className="space-y-1">
            <div
              className="h-[2px] w-full rounded-full opacity-25"
              style={{ backgroundColor: theme.badgeBg }}
            />
            <div className="flex items-center justify-between text-[0.55rem] font-bold uppercase tracking-wider opacity-85">
              <span>{item.deliveryTime}</span>
              <span>24/7</span>
            </div>
          </div>
        </div>

        {/* Right Dark Feature Panel */}
        <div className="flex flex-col justify-between bg-[#0c1015] p-3 text-white">
          <div className="space-y-1.5">
            {item.features.slice(0, 4).map((feature, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-[0.61rem] leading-tight text-slate-200">
                <i
                  className="bi bi-check-circle-fill mt-0.5 shrink-0 text-[0.62rem]"
                  style={{ color: theme.accentBg }}
                />
                <span className="line-clamp-1">{feature}</span>
              </div>
            ))}
          </div>

          <div className="mt-2 border-t border-white/10 pt-2">
            <div className="mb-1 text-[0.5rem] font-semibold uppercase tracking-widest text-slate-400">
              Platform Ready
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {['WEB', 'CLOUD', 'SMS', 'POS'].map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-white/10 px-1.5 py-0.5 text-[0.52rem] font-bold tracking-wide text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Marketplace Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3
            className="mb-1 line-clamp-1 text-[0.98rem] font-bold tracking-tight text-slate-800"
            title={`${item.title} | ${item.category}`}
          >
            {item.title} | {item.category}
          </h3>
          <p className="mb-0 text-[0.76rem] text-slate-500">
            <em className="italic text-slate-400">by</em>{' '}
            <span className="font-semibold text-slate-600">Sohojogi</span>{' '}
            <em className="italic text-slate-400">in</em>{' '}
            <span className="font-medium text-slate-600">{item.badge}</span>
          </p>
        </div>

        {/* Bottom Price + Rating + Actions Row */}
        <div className="mt-4 flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1">
              <span className="text-[1.18rem] font-extrabold leading-none text-slate-700">
                {item.price.replace(/\s+/g, '')}
              </span>
              {item.type === 'ready' && (
                <span className="text-[0.65rem] font-semibold text-slate-400">/mo</span>
              )}
            </div>

            <div className="mt-1.5 flex items-center gap-1">
              <div className="flex items-center gap-0.5 text-[0.68rem] text-amber-400">
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
              </div>
              <span className="text-[0.7rem] text-slate-400">({theme.ratingCount})</span>
            </div>

            <div className="mt-0.5 text-[0.7rem] text-slate-500">
              {theme.salesCount} Sales
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOrder(item)}
              aria-label={`Order ${item.title}`}
              title={item.type === 'ready' ? 'Order Now' : 'Get Proposal'}
              className="flex h-9 w-9 items-center justify-center rounded border border-slate-300 bg-white text-slate-500 transition hover:border-[#087ea4] hover:bg-sky-50 hover:text-[#087ea4]"
            >
              <i className="bi bi-cart-fill text-[0.88rem]" />
            </button>

            <button
              type="button"
              onClick={() => (item.type === 'ready' ? onDemo(item) : onOrder(item))}
              className="h-9 rounded border border-[#087ea4] bg-white px-2.5 text-[0.76rem] font-bold text-[#087ea4] transition hover:bg-[#087ea4] hover:text-white active:scale-[0.98]"
            >
              {item.type === 'ready' ? 'Live Preview' : 'Get Quote'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SoftwareShowcaseSection() {
  const [activeTab, setActiveTab] = useState<'ready' | 'custom'>('ready');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const swiperRef = useRef<SwiperType | null>(null);
  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareItem | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Quick form state
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const currentList = activeTab === 'ready' ? READY_SOFTWARES : CUSTOM_SOFTWARES;
  const pageSize = 4;
  const totalPages = Math.ceil(currentList.length / pageSize);

  const handleTabChange = (tab: 'ready' | 'custom') => {
    setActiveTab(tab);
    setActiveSlideIndex(0);
    if (swiperRef.current) {
      swiperRef.current.slideTo(0);
    }
  };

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
            Our ready-made and on-demand custom software solutions to accelerate your business and digitize operations.
          </p>

          {/* Tab Selector: Ready Software vs Customized Software */}
          <div className="mt-6 inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => handleTabChange('ready')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'ready'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-box-seam-fill text-base" />
              <span>Ready Software</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('custom')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'custom'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-gear-wide-connected text-base" />
              <span>Custom Software</span>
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
                    ? 'Ready-made solutions with instant setup, live within 24 hours'
                    : '100% custom development tailored to your requirements and policies'}
                </h4>
                <p className="mb-0 text-xs text-slate-500">
                  {activeTab === 'ready'
                    ? 'Try the live demo and get round-the-clock tech support with simple monthly billing.'
                    : 'Full source code & IP handover, flexible installments, and a dedicated dev team.'}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/esheba/software-services"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <span>All Packages & Services</span>
                <i className="bi bi-arrow-right" />
              </Link>
            </div>
          </div>
        </div>

        {/* 4-Column Software Slider */}
        <div className="relative">
          {currentList.length > pageSize && (
            <>
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label="Previous software"
                className="absolute -left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:flex lg:-left-5"
              >
                <i className="bi bi-chevron-left text-base" />
              </button>
              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next software"
                className="absolute -right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:flex lg:-right-5"
              >
                <i className="bi bi-chevron-right text-base" />
              </button>
            </>
          )}

          {mounted ? (
            <Swiper
              key={activeTab}
              modules={[Autoplay, Navigation]}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => setActiveSlideIndex(swiper.activeIndex)}
              spaceBetween={20}
              slidesPerView={1}
              slidesPerGroup={1}
              autoplay={
                currentList.length > pageSize
                  ? { delay: 4000, disableOnInteraction: true, pauseOnMouseEnter: true }
                  : false
              }
              breakpoints={{
                640: { slidesPerView: 2, slidesPerGroup: 2 },
                1024: { slidesPerView: 4, slidesPerGroup: 4 },
              }}
              className="!pb-2"
            >
              {currentList.map((item) => (
                <SwiperSlide key={item.id} className="!h-auto">
                  <SoftwareCard
                    item={item}
                    onDemo={handleOpenDemo}
                    onOrder={handleOpenOrder}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-1 gap-5 pb-2 sm:grid-cols-2 lg:grid-cols-4">
              {currentList.slice(0, pageSize).map((item) => (
                <SoftwareCard
                  key={item.id}
                  item={item}
                  onDemo={handleOpenDemo}
                  onOrder={handleOpenOrder}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const isActive = Math.floor(activeSlideIndex / pageSize) === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to software slide ${idx + 1}`}
                    onClick={() => swiperRef.current?.slideTo(idx * pageSize)}
                    className={`h-2.5 rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-7 bg-brand'
                        : 'w-2.5 bg-slate-300 hover:bg-emerald-400'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Contact / Customization Strip */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <i className="bi bi-headset" />
                Direct Software Consultation
              </span>
              <h4 className="mb-1 text-xl font-extrabold text-slate-900">
                Not sure which software is right for your organization?
              </h4>
              <p className="mb-0 text-sm text-slate-600">
                Talk to our technical experts for free advice and book a live demo schedule.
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
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href="tel:09613787801"
                className="btn inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534]"
              >
                <i className="bi bi-telephone-outbound-fill text-sm" />
                <span>Call Directly</span>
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
                {selectedSoftware?.type === 'ready' ? 'Software Order Request' : 'Custom Project Proposal'}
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
              <h4 className="mb-1 text-lg font-bold text-slate-900">Your request has been received successfully!</h4>
              <p className="text-sm text-slate-600">
                Our software consultant will contact you shortly on the mobile number provided.
              </p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200/70">
                <div className="flex justify-between font-semibold">
                  <span>Price / Budget: <strong className="text-brand font-bold">{selectedSoftware?.price}</strong></span>
                  <span>Delivery: <strong className="text-slate-800">{selectedSoftware?.deliveryTime}</strong></span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Service Charge: {selectedSoftware?.serviceCharge}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Your Name *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Md. Rafiqul Islam"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="e.g. 01711XXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Company or Business Name (if any)</label>
                <input
                  type="text"
                  value={clientCompany}
                  onChange={(e) => setClientCompany(e.target.value)}
                  placeholder="e.g. Al-Madina Pharmacy / M/S Traders"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Specific Requirements / Notes</label>
                <textarea
                  rows={2}
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                  placeholder="Which features do you need or other details..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="btn w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#166534]"
                >
                  Submit Request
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
            {selectedSoftware?.title} - Live Demo
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Click the button below to explore all features, dashboards, and reports yourself.
          </p>

          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-1.5">
            <div className="font-bold text-slate-700">Demo Access Details:</div>
            <div>Username: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">admin@sohojogi360.com</code></div>
            <div>Password: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">demo1234</code></div>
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
              Order License
            </button>
            <a
              href={selectedSoftware?.demoUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn flex-1 rounded-xl bg-brand py-2 text-xs font-bold text-white hover:bg-[#166534]"
            >
              Go to Live Demo Page <i className="bi bi-box-arrow-up-right ml-1" />
            </a>
          </div>
        </div>
      </Modal>
    </section>
  );
}
