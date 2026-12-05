'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  GiLungs,
  GiHeartOrgan,
  GiRibcage,
  GiJoint,
  GiBrain,
  GiLiver,
  GiKidneys,
  GiButterfly,
} from 'react-icons/gi';

export interface TestPrice {
  id?: number;
  center_id?: number | null;
  center_name: string;
  center_slug?: string | null;
  center_image?: string | null;
  address?: string;
  price: number;
  original_price?: number;
  home_collection_charge?: number;
}


export interface DiagnosticTest {
  id: number;
  name: string;
  slug?: string;
  category_id?: number;
  category_name?: string;
  specimen: string;
  rate: number;
  original_rate?: number;
  discount_percent?: number;
  short_description?: string;
  preparation_instructions?: string[];
  report_delivery_time?: string;
  booked_times?: number;
  includes_count?: number;
  organ?: string;
  concern?: string;
  partner_labs_count?: number;
  image?: string;
  home_collection_charge?: number;
  prices?: TestPrice[];
  related_tests?: DiagnosticTest[];
}

export interface PromoPackage {
  id: number;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  rate: number;
  original_rate?: number | null;
  discount_percent?: number | null;
  tests_included?: string[] | null;
  report_delivery_time?: string | null;
  booked_count?: string | null;
  image_url?: string | null;
  is_featured_hero?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

export interface LocationItem {
  id: number;
  name: string;
  bn_name?: string;
  district_id?: number;
  home_collection_charge?: number;
}

export interface TrustedLabPartner {
  slug: string;
  name: string;
  initial: string;
  color: string;
  rating: number;
  tests_count: number;
}

export const TRUSTED_LAB_PARTNERS: TrustedLabPartner[] = [
  { slug: 'popular-diagnostic-centre-ltd', name: 'Popular Diagnostic Centre Ltd', initial: 'P', color: 'bg-emerald-700', rating: 4.8, tests_count: 85 },
  { slug: 'the-ibn-sina-trust', name: 'The Ibn Sina Trust', initial: 'IS', color: 'bg-blue-700', rating: 4.9, tests_count: 92 },
  { slug: 'praava-health', name: 'Praava Health', initial: 'PR', color: 'bg-rose-600', rating: 4.9, tests_count: 78 },
  { slug: 'dr-lal-pathlabs', name: 'Dr Lal PathLabs', initial: 'DL', color: 'bg-amber-600', rating: 4.7, tests_count: 64 },
  { slug: 'brac-healthcare', name: 'Brac Healthcare', initial: 'BH', color: 'bg-pink-600', rating: 4.8, tests_count: 56 },
  { slug: 'thyrocare-bangladesh-ltd', name: 'Thyrocare Bangladesh Ltd', initial: 'TC', color: 'bg-indigo-600', rating: 4.9, tests_count: 80 },
  { slug: 'omnisource-diagnostic-limited', name: 'Omnisource Diagnostic Limited', initial: 'OD', color: 'bg-teal-600', rating: 4.6, tests_count: 45 },
  { slug: 'ascent-health-limited', name: 'Ascent Health Limited', initial: 'AH', color: 'bg-sky-600', rating: 4.7, tests_count: 52 },
  { slug: 'jg-healthcare', name: 'JG Healthcare', initial: 'JG', color: 'bg-purple-600', rating: 4.6, tests_count: 40 },
  { slug: 'dna-solution-ltd', name: 'DNA Solution Ltd', initial: 'DS', color: 'bg-slate-700', rating: 4.8, tests_count: 38 },
  { slug: 'apollo-clinic-jmi', name: 'Apollo Clinic', initial: 'AC', color: 'bg-cyan-700', rating: 4.7, tests_count: 62 },
];

export const VITAL_ORGANS = [
  { id: 'Lungs', name: 'Lungs', IconComponent: GiLungs, count: 18, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
  { id: 'Heart', name: 'Heart', IconComponent: GiHeartOrgan, count: 35, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-200' },
  { id: 'Bone', name: 'Bone', IconComponent: GiRibcage, count: 53, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
  { id: 'Joint Pain', name: 'Joint Pain', IconComponent: GiJoint, count: 31, color: 'text-pink-600', bg: 'bg-pink-50 border-pink-200' },
  { id: 'Neuro', name: 'Neuro', IconComponent: GiBrain, count: 46, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200' },
  { id: 'Liver', name: 'Liver', IconComponent: GiLiver, count: 38, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
  { id: 'Kidney', name: 'Kidney', IconComponent: GiKidneys, count: 42, color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-200' },
  { id: 'Thyroid', name: 'Thyroid', IconComponent: GiButterfly, count: 28, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
];

export const MOST_BOOKED_TESTS: DiagnosticTest[] = [
  {
    id: 109,
    name: 'Complete Blood Count (CBC)',
    slug: 'complete-blood-count-cbc',
    category_id: 3,
    category_name: 'Hematology',
    specimen: 'EDTA Blood',
    rate: 400,
    original_rate: 520,
    discount_percent: 23,
    report_delivery_time: 'Report in 24 hours',
    booked_times: 10820,
    includes_count: 1,
    organ: 'Heart',
    concern: 'Fever',
    partner_labs_count: 7,
    short_description: 'Comprehensive blood cell analysis including Hemoglobin, RBC, WBC, Platelet count & ESR.',
    preparation_instructions: ['No fasting required', 'Drink plenty of water before sample collection'],
  },
  {
    id: 101,
    name: 'Serum Creatinine - Kidney Test',
    slug: 'serum-creatinine-kidney-test',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Serum Blood',
    rate: 350,
    original_rate: 500,
    discount_percent: 30,
    report_delivery_time: 'Report in 12 hours',
    booked_times: 6174,
    includes_count: 1,
    organ: 'Kidney',
    concern: 'Body Checkup',
    partner_labs_count: 7,
    short_description: 'Evaluates kidney filtration function and renal clearance efficiency.',
    preparation_instructions: ['Avoid heavy protein meal 12 hours before test'],
  },
  {
    id: 105,
    name: 'Serum Electrolytes - (Fluid & Salt Balance)',
    slug: 'serum-electrolytes',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Serum Blood',
    rate: 700,
    original_rate: 1000,
    discount_percent: 30,
    report_delivery_time: 'Report in 12 hours',
    booked_times: 3847,
    includes_count: 1,
    organ: 'Kidney',
    concern: 'Life Style',
    partner_labs_count: 7,
    short_description: 'Measures essential blood minerals including Sodium, Potassium, Chloride & Bicarbonate.',
  },
  {
    id: 201,
    name: 'Urine Routine Examination (Urine R/E)',
    slug: 'urine-routine-examination',
    category_id: 2,
    category_name: 'Clinical Pathology',
    specimen: 'Clean Catch Urine',
    rate: 280,
    original_rate: 400,
    discount_percent: 30,
    report_delivery_time: 'Report in 12 hours',
    booked_times: 3467,
    includes_count: 1,
    organ: 'Kidney',
    concern: 'Infection',
    partner_labs_count: 7,
    short_description: 'Screens for urinary tract infections, kidney disease, and metabolic abnormalities.',
  },
  {
    id: 103,
    name: 'HbA1c (Glycated Hemoglobin)',
    slug: 'hba1c-glycated-hemoglobin',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'EDTA Whole Blood',
    rate: 1000,
    original_rate: 1350,
    discount_percent: 26,
    report_delivery_time: 'Report in Same Day',
    booked_times: 5210,
    includes_count: 1,
    organ: 'Heart',
    concern: 'Diabetics',
    partner_labs_count: 8,
    short_description: 'Measures 3-month average blood glucose levels for accurate diabetes monitoring.',
  },
  {
    id: 106,
    name: 'Lipid Profile (Cholesterol, TG, HDL, LDL)',
    slug: 'lipid-profile',
    category_id: 1,
    category_name: 'Biochemical',
    specimen: 'Fasting Serum',
    rate: 1100,
    original_rate: 1500,
    discount_percent: 27,
    report_delivery_time: 'Report in 12 hours',
    booked_times: 7420,
    includes_count: 4,
    organ: 'Heart',
    concern: 'Heart Health',
    partner_labs_count: 9,
    short_description: 'Evaluates cardiovascular risk factors with complete cholesterol & triglycerides breakdown.',
    preparation_instructions: ['10-12 hours overnight fasting required', 'Only plain water is allowed'],
  },
  {
    id: 401,
    name: 'Thyroid Panel (TSH, FT3, FT4)',
    slug: 'thyroid-panel-tsh-ft3-ft4',
    category_id: 4,
    category_name: 'Hormone',
    specimen: 'Serum Blood',
    rate: 1200,
    original_rate: 1600,
    discount_percent: 25,
    report_delivery_time: 'Report in 24 hours',
    booked_times: 4890,
    includes_count: 3,
    organ: 'Thyroid',
    concern: 'Life Style',
    partner_labs_count: 7,
    short_description: 'Full thyroid profile evaluating endocrine metabolic regulation.',
  },
  {
    id: 503,
    name: 'Digital Chest X-Ray (P/A View)',
    slug: 'digital-chest-xray',
    category_id: 7,
    category_name: 'Radiology',
    specimen: 'Imaging',
    rate: 600,
    original_rate: 800,
    discount_percent: 25,
    report_delivery_time: 'Report in Same Day',
    booked_times: 2950,
    includes_count: 1,
    organ: 'Lungs',
    concern: 'Covid',
    partner_labs_count: 5,
    short_description: 'High-resolution digital chest radiography for pulmonary evaluation.',
  },
];

export function toTestSlug(test: Pick<DiagnosticTest, 'id' | 'slug' | 'name'>): string {
  if (test.slug) return test.slug;
  return String(test.id);
}

const CART_STORAGE_KEY = 'sohojogi_lab_cart_v1';
const LAB_STORAGE_KEY = 'sohojogi_lab_selected_partner';

export function useHomeCollectionCart() {
  const [selectedTests, setSelectedTests] = useState<DiagnosticTest[]>([]);
  const [selectedLabName, setSelectedLabName] = useState<string>('Sohojogi Best Lab');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setSelectedTests(parsed);
      }
      const savedLab = localStorage.getItem(LAB_STORAGE_KEY);
      if (savedLab) setSelectedLabName(savedLab);
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistCart = useCallback((items: DiagnosticTest[]) => {
    setSelectedTests(items);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, []);

  const updateLabName = useCallback((labName: string) => {
    setSelectedLabName(labName);
    try {
      localStorage.setItem(LAB_STORAGE_KEY, labName);
    } catch {
      // ignore
    }
  }, []);

  const toggleSelectTest = useCallback((test: DiagnosticTest) => {
    setSelectedTests((prev) => {
      const exists = prev.some((t) => t.id === test.id);
      const next = exists ? prev.filter((t) => t.id !== test.id) : [...prev, test];
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const removeSelectedTest = useCallback((testId: number) => {
    setSelectedTests((prev) => {
      const next = prev.filter((t) => t.id !== testId);
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  return {
    selectedTests,
    setSelectedTests: persistCart,
    selectedLabName,
    setSelectedLabName: updateLabName,
    toggleSelectTest,
    removeSelectedTest,
    clearCart,
  };
}
