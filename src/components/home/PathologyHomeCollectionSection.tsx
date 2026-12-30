"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { homeCollectionApi, locationApi } from '@/lib/api';
import Modal from '@/components/common/Modal';

interface DiagnosticTest {
  id: number;
  name: string;
  category_id?: number;
  category_name?: string;
  specimen: string;
  rate: number;
  short_description?: string;
  preparation_instructions?: string[];
  report_delivery_time?: string;
}

interface Category {
  id: number;
  name: string;
  slug?: string;
  tests_count?: number;
}

interface PartnerLab {
  id: number | null;
  name: string;
  address: string;
  phone?: string;
  image: string;
  rating: number;
  reviews: number;
  hours: string;
  home_collection_charge: number;
  isSohojogi?: boolean;
}

const COLOR_VARIANTS = [
  { border: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8', dot: '#3b82f6' }, // 0: Blue
  { border: '#10b981', bg: '#ecfdf5', text: '#047857', dot: '#10b981' }, // 1: Green
  { border: '#f59e0b', bg: '#fffbeb', text: '#b45309', dot: '#f59e0b' }, // 2: Amber
  { border: '#ef4444', bg: '#fef2f2', text: '#b91c1c', dot: '#ef4444' }, // 3: Red
  { border: '#8b5cf6', bg: '#f5f3ff', text: '#6d28d9', dot: '#8b5cf6' }, // 4: Purple
];

// Fallback categories matching screenshot exactly
const DEFAULT_CATEGORIES: Category[] = [
  { id: 1, name: 'Biochemical', slug: 'biochemical' },
  { id: 2, name: 'Clinical Pathology', slug: 'clinical-pathology' },
  { id: 3, name: 'Hematology', slug: 'hematology' },
  { id: 4, name: 'Hormone', slug: 'hormone' },
  { id: 5, name: 'Immunology', slug: 'immunology' },
  { id: 6, name: 'Microbiology', slug: 'microbiology' },
  { id: 7, name: 'Serology', slug: 'serology' },
];

// Fallback tests matching screenshot exactly
const DEFAULT_TESTS: DiagnosticTest[] = [
  {
    id: 101,
    name: 'Random Blood Sugar (RBS) with CUS',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Blood & Urine',
    rate: 150,
    short_description: 'Instant blood glucose test along with complete urine screening for diabetes evaluation.',
    report_delivery_time: '2-4 Hours',
  },
  {
    id: 102,
    name: 'Fasting Blood Sugar (FBS) with CUS',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Blood & Urine',
    rate: 150,
    short_description: 'Fasting glucose level assessment requires 8 to 10 hours overnight fasting prior to sample.',
    report_delivery_time: '2-4 Hours',
  },
  {
    id: 103,
    name: 'Blood Sugar 2 Hours After Breakfast with CUS',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Blood & Urine',
    rate: 150,
    short_description: 'Post-prandial blood sugar check exactly two hours after starting a balanced meal.',
    report_delivery_time: '2-4 Hours',
  },
  {
    id: 104,
    name: 'O.G.T.T. (2 Sample)',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Blood (2 samples)',
    rate: 300,
    short_description: 'Oral Glucose Tolerance Test (OGTT) using 75g glucose solution for gestational or type 2 diabetes diagnosis.',
    report_delivery_time: 'Same Day',
  },
  {
    id: 105,
    name: 'O.G.T.T. (3 Sample)',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Blood (3 samples)',
    rate: 450,
    short_description: 'Three-interval glucose load measurement to accurately monitor maternal insulin resistance.',
    report_delivery_time: 'Same Day',
  },
  {
    id: 106,
    name: 'HbA1c',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'EDTA Whole Blood',
    rate: 1000,
    short_description: 'Glycated hemoglobin test estimating your 3-month average blood glucose control with zero fasting needed.',
    report_delivery_time: 'Same Day',
  },
  {
    id: 107,
    name: 'Serum Creatinine',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Serum (Blood)',
    rate: 400,
    short_description: 'Gold-standard biomarker to evaluate renal health, kidney glomerular filtration rate and safe drug clearance.',
    report_delivery_time: '3-5 Hours',
  },
  {
    id: 108,
    name: 'SGPT (ALT)',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Serum (Blood)',
    rate: 400,
    short_description: 'Alanine Aminotransferase enzyme assay measuring acute or chronic liver inflammation and fatty liver changes.',
    report_delivery_time: '3-5 Hours',
  },
  {
    id: 201,
    name: 'Complete Blood Count (CBC) with ESR',
    category_id: 2,
    category_name: 'Clinical Pathology',
    specimen: 'EDTA Blood',
    rate: 450,
    short_description: 'Comprehensive analysis of RBC, WBC, Hemoglobin, Platelets and ESR to detect infections and anemia.',
    report_delivery_time: '4 Hours',
  },
  {
    id: 202,
    name: 'Urine Routine Examination (R/E)',
    category_id: 2,
    category_name: 'Clinical Pathology',
    specimen: 'Mid-stream Urine',
    rate: 200,
    short_description: 'Physical, chemical, and microscopic examination of urine for urinary tract infections and kidney disorders.',
    report_delivery_time: '2-3 Hours',
  },
  {
    id: 301,
    name: 'Lipid Profile Complete',
    category_id: 3,
    category_name: 'Hematology',
    specimen: 'Serum Blood',
    rate: 1200,
    short_description: 'Cholesterol, Triglycerides, HDL, LDL, and VLDL assessment for cardiovascular health monitoring.',
    report_delivery_time: 'Same Day',
  },
  {
    id: 401,
    name: 'Thyroid Panel (TSH, FT3, FT4)',
    category_id: 4,
    category_name: 'Hormone',
    specimen: 'Serum Blood',
    rate: 1500,
    short_description: 'Full thyroid profile evaluating metabolic regulation, hypothyroidism, and hyperthyroidism conditions.',
    report_delivery_time: '24 Hours',
  },
  {
    id: 501,
    name: 'Serum IgE Level',
    category_id: 5,
    category_name: 'Immunology',
    specimen: 'Blood Serum',
    rate: 900,
    short_description: 'Immunoglobulin E quantitative testing for severe allergic reactions and asthma diagnosis.',
    report_delivery_time: 'Same Day',
  },
  {
    id: 601,
    name: 'Blood Culture & Sensitivity',
    category_id: 6,
    category_name: 'Microbiology',
    specimen: 'Sterile Blood',
    rate: 1100,
    short_description: 'Aerobic microbial culture testing with automated antibiotic sensitivity profiling.',
    report_delivery_time: '48-72 Hours',
  },
  {
    id: 701,
    name: 'HBsAg (Screening)',
    category_id: 7,
    category_name: 'Serology',
    specimen: 'Serum Blood',
    rate: 350,
    short_description: 'Hepatitis B Surface Antigen rapid immunoassay screen for hepatitis viral detection.',
    report_delivery_time: '2 Hours',
  },
];

const DEFAULT_LABS: PartnerLab[] = [
  {
    id: null,
    name: 'Sohojogi Standard Verified Labs',
    address: 'Central Diagnostic Network, Certified Phlebotomists',
    phone: '09610010615',
    image: '/assets/images/sohojogi-lab.jpg',
    rating: 4.9,
    reviews: 240,
    hours: '7:00 AM - 10:00 PM',
    home_collection_charge: 100,
    isSohojogi: true,
  },
  {
    id: 1,
    name: 'Popular Diagnostic Centre',
    address: 'Dhanmondi / Shantinagar / Rangpur Hub',
    phone: '09613787801',
    image: '/assets/images/popular-diag.jpg',
    rating: 4.8,
    reviews: 180,
    hours: '7:00 AM - 11:00 PM',
    home_collection_charge: 120,
  },
  {
    id: 2,
    name: 'Ibn Sina Diagnostic Centre',
    address: 'House #48, Road #9/A, Dhanmondi, Dhaka',
    phone: '09610010615',
    image: '/assets/images/ibn-sina.jpg',
    rating: 4.9,
    reviews: 210,
    hours: '7:00 AM - 11:00 PM',
    home_collection_charge: 150,
  },
  {
    id: 3,
    name: 'Labaid Diagnostics',
    address: 'Gulshan / Banani / Uttara Branches',
    phone: '10606',
    image: '/assets/images/labaid-diag.jpg',
    rating: 4.8,
    reviews: 165,
    hours: '7:30 AM - 10:30 PM',
    home_collection_charge: 150,
  },
];

export default function PathologyHomeCollectionSection() {
  const router = useRouter();

  // State
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>(1);
  const [categorySearch, setCategorySearch] = useState('');

  const [tests, setTests] = useState<DiagnosticTest[]>(DEFAULT_TESTS);
  const [testSearch, setTestSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedTests, setSelectedTests] = useState<DiagnosticTest[]>([]);
  const [expandedTestIds, setExpandedTestIds] = useState<Record<number, boolean>>({});

  const [labs, setLabs] = useState<PartnerLab[]>(DEFAULT_LABS);
  const [selectedLab, setSelectedLab] = useState<PartnerLab>(DEFAULT_LABS[0]);

  // Booking Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3>(1);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAddress, setPatientAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('08:00 AM - 10:00 AM');
  const [otpCode, setOtpCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState('');

  // Fetch real data on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [catsRes, testsRes, labsRes] = await Promise.all([
          homeCollectionApi.getCategories().catch(() => null),
          homeCollectionApi.getTests().catch(() => null),
          homeCollectionApi.getLabs().catch(() => null),
        ]);

        if (catsRes && catsRes.length > 0) {
          setCategories(catsRes);
          if (catsRes[0]?.id) setSelectedCategoryId(catsRes[0].id);
        }
        if (testsRes && testsRes.length > 0) {
          setTests(testsRes);
        }
        if (labsRes && labsRes.length > 0) {
          setLabs(labsRes);
          setSelectedLab(labsRes[0]);
        }
      } catch (e) {
        console.warn('Pathology section using default state:', e);
      }
    }
    loadData();

    // Default booking date to tomorrow
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    setPreferredDate(tomorrow);
  }, []);

  // Filter Categories
  const filteredCategories = useMemo(() => {
    if (!categorySearch.trim()) return categories;
    const q = categorySearch.toLowerCase().trim();
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, categorySearch]);

  // Filter Tests
  const filteredTests = useMemo(() => {
    let result = tests;
    if (selectedCategoryId !== 'all') {
      result = result.filter((t) => t.category_id === selectedCategoryId);
    }
    if (testSearch.trim()) {
      const q = testSearch.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.specimen.toLowerCase().includes(q) ||
          (t.short_description && t.short_description.toLowerCase().includes(q))
      );
    }
    return result;
  }, [tests, selectedCategoryId, testSearch]);

  // Pagination
  const totalPages = Math.ceil(filteredTests.length / pageSize) || 1;
  const paginatedTests = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTests.slice(start, start + pageSize);
  }, [filteredTests, currentPage, pageSize]);

  // Test Selection Toggle
  const toggleTestSelection = (test: DiagnosticTest) => {
    setSelectedTests((prev) => {
      const exists = prev.some((t) => t.id === test.id);
      if (exists) {
        return prev.filter((t) => t.id !== test.id);
      } else {
        return [...prev, test];
      }
    });
  };

  const isTestSelected = (id: number) => selectedTests.some((t) => t.id === id);

  const toggleDetails = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setExpandedTestIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const removeSelectedTest = (id: number) => {
    setSelectedTests((prev) => prev.filter((t) => t.id !== id));
  };

  const clearAllSelected = () => {
    setSelectedTests([]);
  };

  const testsTotalPrice = useMemo(() => {
    return selectedTests.reduce((sum, t) => sum + (Number(t.rate) || 0), 0);
  }, [selectedTests]);

  const grandTotal = testsTotalPrice + (selectedLab.home_collection_charge || 0);

  // Booking flow
  const handleOpenBooking = (lab?: PartnerLab) => {
    if (selectedTests.length === 0) {
      alert('Please select at least one pathology test.');
      return;
    }
    if (lab) setSelectedLab(lab);
    setBookingStep(1);
    setIsModalOpen(true);
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim() || !patientAddress.trim()) {
      alert('Please fill in the patient\'s name, phone number, and full address.');
      return;
    }
    setBookingStep(2);
  };

  const handleConfirmBooking = async () => {
    try {
      setIsSubmitting(true);

      const payload = {
        name: patientName,
        phone: patientPhone,
        address: patientAddress,
        requested_date: preferredDate,
        time_slot: preferredSlot,
        has_home_collection: true,
        home_collection_charge: selectedLab.home_collection_charge,
        diagnostic_id: selectedLab.id,
        tests: selectedTests.map((t) => ({
          id: t.id,
          name: t.name,
          price: t.rate,
          specimen: t.specimen,
        })),
      };

      const res = await homeCollectionApi.book(payload);
      const bookingNumber = res?.data?.booking_number;
      if (!bookingNumber) {
        throw new Error(res?.message || 'Failed to complete booking.');
      }
      setConfirmedBookingId(bookingNumber);
      setBookingStep(3);
    } catch (err: any) {
      console.error(err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to complete booking. Please try again.';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-slate-50 py-6" id="pathology-home-collection">
      <div className="page-container">
        
        {/* ======================================================== */}
        {/* HEADER TITLE BOX (MATCHING SCREENSHOT EXACTLY)           */}
        {/* ======================================================== */}
        <div className="mb-6 text-center">
          <div className="badge mb-2 rounded-full border border-emerald-200 bg-emerald-50 !px-3 !py-1.5 text-[0.85rem] font-bold text-emerald-700 shadow-sm">
            <i className="bi bi-shield-check mr-1"></i>
            <span>Home Sample Collection</span>
          </div>

          <h2 className="mb-2 text-2xl font-extrabold tracking-[-0.5px] text-slate-900 sm:text-4xl">
            Diagnostic Tests at Your Doorstep
          </h2>

          <p className="mx-auto mb-0 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Book laboratory tests from home with safe, convenient and professional sample collection services.
          </p>
        </div>

        {/* ======================================================== */}
        {/* UNIFIED 2-COLUMN FILTER CARD                             */}
        {/* ======================================================== */}
        <div className="mb-6 overflow-hidden rounded-2xl border bg-white shadow-sm" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>

            {/* TOP: CATEGORIES SWIPE STRIP */}
            <div className="border-b border-slate-200 bg-slate-50/70 p-3">
              <div className="mb-2.5 flex items-center justify-between gap-3">
                <span className="flex shrink-0 items-center gap-2 text-[0.95rem] font-bold text-slate-900">
                  <span className="material-symbols-rounded text-lg text-emerald-600">category</span>
                  Categories
                </span>
                <div className="flex w-full max-w-[260px] items-center rounded-xl border-2 border-emerald-300 bg-white shadow-sm transition focus-within:border-brand focus-within:ring-2 focus-within:ring-emerald-100">
                  <span className="pl-3 pr-1.5 text-emerald-600">
                    <i className="bi bi-search text-sm"></i>
                  </span>
                  <input
                    type="text"
                    className="w-full border-0 bg-transparent py-2 pr-3 text-[0.86rem] font-medium text-slate-900 outline-none placeholder:text-slate-500"
                    placeholder="Search categories..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Category pills: horizontally swipeable */}
              <div
                className="flex snap-x snap-proximity gap-2.5 overflow-x-auto scroll-smooth pb-1"
                style={{ scrollbarWidth: 'none' }}
              >
                {filteredCategories.map((cat, idx) => {
                  const variant = COLOR_VARIANTS[idx % 5];
                  const isActive = selectedCategoryId === cat.id;

                  return (
                    <div
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        setCurrentPage(1);
                      }}
                      className="flex shrink-0 snap-start cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5"
                      style={{
                        border: isActive ? `1.5px solid ${variant.border}` : '1.5px solid #e2e8f0',
                        backgroundColor: isActive ? variant.bg : '#ffffff',
                        boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.06)' : '0 2px 4px rgba(0,0,0,0.02)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <span
                        className="shrink-0 rounded-full"
                        style={{
                          width: '10px',
                          height: '10px',
                          backgroundColor: variant.dot,
                          transform: isActive ? 'scale(1.35)' : 'none',
                          boxShadow: isActive ? `0 0 8px ${variant.dot}` : 'none',
                          transition: 'transform 0.2s ease',
                        }}
                      />
                      <span
                        className="mb-0 whitespace-nowrap font-semibold"
                        style={{
                          fontSize: '0.92rem',
                          color: isActive ? variant.text : '#334155',
                          fontWeight: isActive ? 700 : 600,
                        }}
                      >
                        {cat.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* BELOW: AVAILABLE TESTS GRID */}
            <div className="flex grow flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white p-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <span className="material-symbols-rounded text-lg text-emerald-600">biotech</span>
                    Available Tests
                  </span>
                  <span className="badge rounded-full border border-slate-200 bg-slate-50 !px-2.5 !py-1 text-slate-600">
                    {filteredTests.length} Tests
                  </span>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                  <div className="w-full flex-1 sm:w-[250px] sm:flex-none">
                    <div className="flex items-center rounded-xl border-2 border-emerald-400 bg-emerald-50/40 shadow-sm transition focus-within:border-brand focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-100">
                      <span className="pl-3 pr-1.5 text-emerald-600">
                        <i className="bi bi-search text-sm"></i>
                      </span>
                      <input
                        type="text"
                        className="w-full border-0 bg-transparent py-2 pr-3 text-[0.86rem] font-medium text-slate-900 outline-none placeholder:text-slate-500"
                        placeholder="Search tests..."
                        value={testSearch}
                        onChange={(e) => {
                          setTestSearch(e.target.value);
                          setCurrentPage(1);
                        }}
                      />
                    </div>
                  </div>
                  <Link
                    href="/eshastho/diagnostic-centers"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-[0.8rem] font-bold text-white shadow-sm transition hover:bg-brand-deep"
                  >
                    <i className="bi bi-building-check text-xs" />
                    <span>Our B2B Diagnostic</span>
                  </Link>
                </div>
              </div>

              {/* Tests Grid (4 columns desktop, matching screenshot) */}
              <div className="grow p-3 lg:p-4">
                {paginatedTests.length === 0 ? (
                  <div className="py-12 text-center text-slate-500">
                    <i className="bi bi-search mb-2 block text-5xl text-emerald-600 opacity-50"></i>
                    <p className="font-semibold">No tests found.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {paginatedTests.map((test, idx) => {
                      const variant = COLOR_VARIANTS[idx % 5];
                      const selected = isTestSelected(test.id);
                      const isExpanded = !!expandedTestIds[test.id];

                      return (
                        <div key={test.id} className="h-full">
                          <div
                            onClick={() => toggleTestSelection(test)}
                            className="group relative flex h-full flex-col justify-between rounded-2xl p-4 transition-all duration-200"
                            style={{
                              cursor: 'pointer',
                              border: selected ? '2px solid #10b981' : '1.5px solid #e2e8f0',
                              borderLeft: selected ? '6px solid #10b981' : `6px solid ${variant.border}`,
                              backgroundColor: selected ? '#f0fdf4' : '#ffffff',
                              boxShadow: selected
                                ? '0 10px 25px -5px rgba(16, 185, 129, 0.18)'
                                : '0 2px 8px -2px rgba(15, 23, 42, 0.05)',
                              transform: selected ? 'translateY(-2px)' : 'none',
                            }}
                          >
                            {/* Floating Green Checkmark & Badge when Selected */}
                            {selected && (
                              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                                <span>✓</span>
                                <span>Selected</span>
                              </div>
                            )}

                            <div>
                              {/* Specimen Tag */}
                              <div className="mb-2 flex items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                  <span className="text-[10px]">🧪</span> {test.specimen || 'Blood / Urine Sample'}
                                </span>
                              </div>

                              {/* Test Title */}
                              <h6
                                className="mb-3 text-left text-[0.95rem] font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700"
                                style={{
                                  paddingRight: selected ? '65px' : '0',
                                  minHeight: '42px',
                                }}
                              >
                                {test.name}
                              </h6>

                              {/* Prominent Price & Report Delivery Time Box */}
                              <div className="mb-3 rounded-xl border border-slate-100 bg-slate-50/90 p-2.5 transition-colors group-hover:border-emerald-100 group-hover:bg-emerald-50/30">
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                      Price / Fee
                                    </span>
                                    <span className="text-base font-extrabold text-emerald-600 sm:text-lg">
                                      ৳{test.rate.toLocaleString()}
                                    </span>
                                  </div>

                                  <div className="text-right">
                                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                      Report Delivery
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700 shadow-2xs">
                                      <i className="bi bi-clock-history text-emerald-600"></i>
                                      <span>{test.report_delivery_time || 'Same Day'}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="mt-1">
                              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                                <button
                                  type="button"
                                  onClick={(e) => toggleDetails(e, test.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[0.78rem] font-semibold text-slate-500 transition hover:text-emerald-700"
                                >
                                  <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                                  <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`} style={{ fontSize: '10px' }}></i>
                                </button>

                                <span
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                    selected
                                      ? 'bg-emerald-600 text-white'
                                      : 'border border-emerald-200 bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white'
                                  }`}
                                >
                                  {selected ? '✓ Added' : '+ Select Test'}
                                </span>
                              </div>

                              {/* Collapsible details drawer */}
                              {isExpanded && (
                                <div className="mt-2.5 rounded-lg border border-slate-100 bg-white p-2.5 text-left text-[0.78rem] leading-[1.45] text-slate-600 animate-in fade-in duration-150">
                                  <div className="mb-1">
                                    <strong className="text-slate-900">Specimen:</strong> {test.specimen || 'Blood Sample'}
                                  </div>
                                  <div className="mb-1">
                                    <strong className="text-slate-900">Report Delivery:</strong> {test.report_delivery_time || 'Within 24 hours'}
                                  </div>
                                  {test.short_description && (
                                    <p className="mb-0 text-[0.75rem] text-slate-500">
                                      {test.short_description}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 pt-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="btn-sm rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-500 transition enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>

                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      const isActive = currentPage === pageNum;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`btn-sm rounded-lg px-3 py-1 font-bold transition ${
                            isActive
                              ? 'border border-emerald-500 bg-emerald-500 text-white'
                              : 'border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="btn-sm rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-500 transition enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>
                )}
              </div>
            </div>

          {/* ======================================================== */}
          {/* CHOOSE LABORATORY SECTION (APPEARS WHEN TESTS SELECTED)  */}
          {/* ======================================================== */}
          {selectedTests.length > 0 && (
            <div className="border-t border-slate-200 bg-white p-4 sm:p-6">
              
              {/* Selected Tests Summary Box */}
              <div className="mb-6 rounded-2xl border p-4" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
                <div className="mb-3 flex items-center gap-2 text-[0.95rem] font-bold text-slate-900">
                  <span className="material-symbols-rounded text-[20px] text-emerald-600">science</span>
                  Selected Tests ({selectedTests.length})
                </div>

                <div className="mb-4 flex flex-wrap gap-2">
                  {selectedTests.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-[0.82rem] text-slate-900 shadow-sm"
                      style={{ borderColor: '#cbd5e1' }}
                    >
                      <span className="font-semibold">{t.name}</span>
                      <span className="font-bold text-emerald-600">৳{t.rate}</span>
                      <button
                        type="button"
                        onClick={() => removeSelectedTest(t.id)}
                        className="ml-1 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-200 text-[9px] font-bold leading-none text-slate-600 transition hover:bg-red-500 hover:text-white"
                        aria-label="Remove"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="text-[0.95rem] font-bold text-slate-900">
                    Total: <span className="text-[1.15rem] font-extrabold text-emerald-600">৳{testsTotalPrice.toLocaleString()}</span>
                  </span>
                  <button
                    type="button"
                    onClick={clearAllSelected}
                    className="cursor-pointer border-0 bg-transparent p-0 text-[0.85rem] font-bold text-danger transition hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Lab Selector Section */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h5 className="mb-0 flex items-center gap-2 text-[1.1rem] font-bold text-slate-900">
                  <span className="material-symbols-rounded text-lg text-emerald-600">store</span>
                  Choose Laboratory
                </h5>
                <span className="text-xs text-slate-500">
                  Selected Lab: <strong className="text-emerald-700">{selectedLab.name}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {labs.map((lab, index) => {
                  const isCurrent = selectedLab.name === lab.name;

                  return (
                    <div key={index}>
                      <div
                        className="h-full overflow-hidden rounded-2xl border transition-all"
                        style={{
                          borderColor: isCurrent ? '#22c55e' : '#e2e8f0',
                          backgroundColor: isCurrent ? '#f0fdf4' : '#ffffff',
                          boxShadow: isCurrent ? '0 8px 24px rgba(34, 197, 94, 0.12)' : '0 2px 8px rgba(0,0,0,0.03)',
                        }}
                      >
                        <div className="relative" style={{ height: '110px', backgroundColor: '#f1f5f9' }}>
                          <div className="flex h-full w-full items-center justify-center bg-emerald-50 text-emerald-600">
                            <span className="material-symbols-rounded" style={{ fontSize: '48px', color: '#10b981' }}>
                              local_hospital
                            </span>
                          </div>
                          <span
                            className="badge absolute bg-emerald-600 !px-2 !py-1 text-white"
                            style={{ bottom: '8px', left: '8px', fontSize: '10px' }}
                          >
                            <i className="bi bi-house-door mr-1"></i> Home Collection
                          </span>
                        </div>

                        <div className="flex grow flex-col p-3">
                          <h6 className="mb-1 truncate text-[0.92rem] font-bold text-slate-900" title={lab.name}>
                            {lab.name}
                          </h6>

                          <div className="mb-2 flex items-center gap-1.5 text-[0.78rem] text-amber-500">
                            <span>★ {lab.rating}</span>
                            <span className="text-slate-400">({lab.reviews} reviews)</span>
                          </div>

                          <div className="mb-3 text-[0.78rem] leading-snug text-slate-600">
                            <div className="mb-1 truncate">
                              <i className="bi bi-geo-alt mr-1 text-danger"></i> {lab.address}
                            </div>
                            <div>
                              <i className="bi bi-clock mr-1 text-primary"></i> {lab.hours}
                            </div>
                            <div className="mt-1 font-semibold text-emerald-600">
                              <i className="bi bi-truck mr-1"></i> Collection Charge: ৳{lab.home_collection_charge}
                            </div>
                          </div>

                          <div className="mt-auto">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLab(lab);
                                handleOpenBooking(lab);
                              }}
                              className="btn-sm w-full gap-1.5 rounded-[10px] font-bold"
                              style={{
                                backgroundColor: isCurrent ? '#10b981' : '#f1f5f9',
                                color: isCurrent ? '#ffffff' : '#334155',
                                border: isCurrent ? '1px solid #10b981' : '1px solid #e2e8f0',
                                padding: '0.5rem',
                              }}
                            >
                              <i className="bi bi-calendar2-check"></i>
                              <span>Book Home Collection</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM DIRECT LINK TO FULL PATHOLOGY PAGE */}
        <div className="text-center">
          <Link
            href="/eshastho/home-collection-tests"
            className="btn-outline-success inline-flex items-center gap-2 rounded-full px-4 py-2 font-bold shadow-sm"
          >
            <span>View All Pathology Tests & Packages</span>
            <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
      </div>

      {/* ======================================================== */}
      {/* QUICK BOOKING MODAL                                      */}
      {/* ======================================================== */}
      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} size="lg">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <i className="bi bi-house-check-fill text-lg"></i>
            </div>
            <div>
              <h5 className="mb-0 text-base font-bold text-slate-900">
                Home Sample Collection Booking
              </h5>
              <small className="text-slate-500">Lab: {selectedLab.name}</small>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn !h-8 !w-8 shrink-0"
            onClick={() => setIsModalOpen(false)}
            aria-label="Close"
          >
            <span className="material-symbols-rounded" style={{ fontSize: 18 }}>close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5">
                {/* STEP 1: PATIENT DETAILS */}
                {bookingStep === 1 && (
                  <form onSubmit={handleStep1Next}>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-900">Patient Full Name *</label>
                        <input
                          type="text"
                          required
                          className="input-tl"
                          placeholder="e.g. Md. Rafiqul Islam"
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-900">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          className="input-tl"
                          placeholder="01XXXXXXXXX"
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold text-slate-900">Full Sample Collection Address *</label>
                        <textarea
                          required
                          rows={2}
                          className="input-tl"
                          placeholder="House No., Road No., Area, Upazila & District..."
                          value={patientAddress}
                          onChange={(e) => setPatientAddress(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-900">Select Date</label>
                        <input
                          type="date"
                          className="input-tl"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-900">Preferred Time</label>
                        <select
                          className="select-tl"
                          value={preferredSlot}
                          onChange={(e) => setPreferredSlot(e.target.value)}
                        >
                          <option value="07:00 AM - 09:00 AM">Morning 07:00 AM - 09:00 AM</option>
                          <option value="09:00 AM - 11:00 AM">Morning 09:00 AM - 11:00 AM</option>
                          <option value="11:00 AM - 01:00 PM">Noon 11:00 AM - 01:00 PM</option>
                          <option value="04:00 PM - 06:00 PM">Afternoon 04:00 PM - 06:00 PM</option>
                        </select>
                      </div>
                    </div>

                    {/* Order summary row */}
                    <div className="mt-4 rounded-xl border bg-slate-50 p-3">
                      <div className="mb-1 flex justify-between text-xs text-slate-600">
                        <span>Selected Tests ({selectedTests.length}):</span>
                        <span>৳{testsTotalPrice}</span>
                      </div>
                      <div className="mb-1 flex justify-between text-xs text-slate-600">
                        <span>Home Collection Fee:</span>
                        <span>৳{selectedLab.home_collection_charge}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                        <span>Total Payable:</span>
                        <span className="text-base text-emerald-600">৳{grandTotal}</span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        className="btn w-full border border-slate-200 bg-slate-50 px-4 text-slate-700 hover:bg-slate-100 sm:w-auto"
                        onClick={() => setIsModalOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn w-full bg-brand px-4 font-bold text-white hover:bg-brand-deep sm:w-auto"
                      >
                        Next Step <i className="bi bi-arrow-right ml-1"></i>
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 2: REVIEW & OTP VERIFICATION */}
                {bookingStep === 2 && (
                  <div>
                    <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                      <i className="bi bi-shield-check shrink-0 text-lg text-emerald-600"></i>
                      <div>
                        A verification code has been sent to <strong>{patientPhone}</strong> (Demo code: <strong>1234</strong>).
                      </div>
                    </div>

                    <div className="mb-3 rounded-xl border bg-slate-50 p-3 text-xs">
                      <div className="mb-1"><strong>Patient Name:</strong> {patientName}</div>
                      <div className="mb-1"><strong>Address:</strong> {patientAddress}</div>
                      <div className="mb-1"><strong>Date & Time:</strong> {preferredDate} ({preferredSlot})</div>
                      <div className="mb-1"><strong>Lab:</strong> {selectedLab.name}</div>
                      <div className="mt-2 font-bold text-emerald-600">Total Bill: ৳{grandTotal} (Cash on Delivery)</div>
                    </div>

                    <div className="mb-3">
                      <label className="mb-1.5 block text-xs font-bold text-slate-900">Enter 4-digit OTP Code</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        className="input-tl mx-auto w-full text-center text-xl font-bold"
                        placeholder="1234"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        style={{ maxWidth: '200px', letterSpacing: '8px' }}
                      />
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                      <button
                        type="button"
                        className="btn w-full border border-slate-200 bg-slate-50 px-3 text-slate-700 hover:bg-slate-100 sm:w-auto"
                        onClick={() => setBookingStep(1)}
                      >
                        <i className="bi bi-arrow-left mr-1"></i> Back
                      </button>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleConfirmBooking}
                        className="btn w-full bg-brand px-4 font-bold text-white hover:bg-brand-deep sm:w-auto"
                      >
                        {isSubmitting ? 'Processing...' : 'Confirm Booking'}
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: BOOKING SUCCESS */}
                {bookingStep === 3 && (
                  <div className="text-center py-4">
                    <div 
                      className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-3xl text-white shadow-lg"
                    >
                      ✓
                    </div>
                    <h4 className="mb-1 text-lg font-bold text-slate-900">Home Sample Collection Booking Successful!</h4>
                    <p className="mb-3 text-xs text-slate-500">
                      Booking ID: <strong className="text-slate-900">{confirmedBookingId}</strong>
                    </p>
                    <p className="mx-auto mb-4 max-w-md text-xs leading-relaxed text-slate-600">
                      Our certified phlebotomist will visit your address at the scheduled time to collect the sample. You can contact the lab directly and track your report.
                    </p>

                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                      <button
                        type="button"
                        className="btn-outline-success w-full px-4 font-bold sm:w-auto"
                        onClick={() => {
                          setIsModalOpen(false);
                          clearAllSelected();
                        }}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="btn w-full bg-brand px-4 font-bold text-white hover:bg-brand-deep sm:w-auto"
                        onClick={() => {
                          setIsModalOpen(false);
                          router.push(`/eshastho/diagnostic-centers/track?id=${encodeURIComponent(confirmedBookingId)}&phone=${encodeURIComponent(patientPhone)}&success=1`);
                        }}
                      >
                        Track Order
                      </button>
                    </div>
                  </div>
                )}
        </div>
      </Modal>
    </section>
  );
}

