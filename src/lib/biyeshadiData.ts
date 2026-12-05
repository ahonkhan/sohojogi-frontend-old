'use client';

import { useState, useEffect, useCallback } from 'react';

export interface MatrimonyBiodata {
  id: number;
  biodata_code: string;
  gender: 'groom' | 'bride';
  marital_status: string;
  birth_year?: number | null;
  birth_month?: string | null;
  age: number;
  height: string;
  weight?: string | null;
  complexion?: string | null;
  blood_group?: string | null;
  profession: string;
  monthly_income?: string | null;
  permanent_district: string;
  permanent_upazila?: string | null;
  permanent_area?: string | null;
  present_district?: string | null;
  present_upazila?: string | null;
  present_area?: string | null;
  grew_up_in?: string | null;
  education_medium: string;
  ssc_year?: string | null;
  ssc_group?: string | null;
  ssc_result?: string | null;
  hsc_year?: string | null;
  hsc_group?: string | null;
  hsc_result?: string | null;
  graduation_subject?: string | null;
  graduation_institution?: string | null;
  graduation_year?: string | null;
  other_qualifications?: string | null;
  father_name?: string | null;
  father_profession?: string | null;
  mother_name?: string | null;
  mother_profession?: string | null;
  brothers_count?: string | null;
  sisters_count?: string | null;
  family_financial_status?: string | null;
  family_religious_environment?: string | null;
  prayer_habit?: string | null;
  veil_or_beard?: string | null;
  about_me?: string | null;
  partner_age_range?: string | null;
  partner_height_range?: string | null;
  partner_complexion?: string | null;
  partner_education?: string | null;
  partner_district?: string | null;
  partner_marital_status?: string | null;
  partner_profession?: string | null;
  partner_qualities?: string | null;
  guardian_phone: string;
  email?: string | null;
  guardian_relationship?: string | null;
  is_phone_verified?: boolean;
  is_email_verified?: boolean;
  is_guardian_verified?: boolean;
  views_count?: number;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnNum(val: number | string | null | undefined): string {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export const BD_DISTRICTS = [
  'সকল জেলা',
  'ঢাকা',
  'চট্টগ্রাম',
  'রংপুর',
  'রাজশাহী',
  'খুলনা',
  'সিলেট',
  'বরিশাল',
  'ময়মনসিংহ',
  'কুমিল্লা',
  'নরসিংদী',
  'চাঁদপুর',
  'নীলফামারী',
  'বগুড়া',
  'গাইবান্ধা',
  'নোয়াখালী',
  'গাজীপুর',
  'নারায়ণগঞ্জ',
];

export const FALLBACK_BIODATAS: MatrimonyBiodata[] = [
  {
    id: 1,
    biodata_code: 'SHJ-M-32430',
    gender: 'groom',
    marital_status: 'অবিবাহিত',
    birth_year: 1997,
    birth_month: 'মার্চ',
    age: 29,
    height: '৫ ফুট ৬ ইঞ্চি',
    weight: '৬৫ কেজি',
    complexion: 'উজ্জ্বল শ্যামলা',
    blood_group: 'B+',
    profession: 'সরকারি চাকুরী',
    monthly_income: '৫০,০০০ টাকা',
    permanent_district: 'চাঁদপুর',
    permanent_upazila: 'মতলব উত্তর',
    permanent_area: 'ছেঙ্গারচর',
    present_district: 'ঢাকা',
    present_upazila: 'মিরপুর',
    present_area: 'মিরপুর-১০',
    grew_up_in: 'চাঁদপুর',
    education_medium: 'জেনারেল',
    ssc_year: '২০১৩',
    ssc_group: 'বিজ্ঞান',
    ssc_result: 'GPA 5.00',
    hsc_year: '২০১৫',
    hsc_group: 'বিজ্ঞান',
    hsc_result: 'GPA 4.83',
    graduation_subject: 'বিবিএ ও এমবিএ (ফিন্যান্স)',
    graduation_institution: 'জগন্নাথ বিশ্ববিদ্যালয়',
    graduation_year: '২০২০',
    father_profession: 'অবসরপ্রাপ্ত সরকারি কর্মকর্তা',
    mother_profession: 'গৃহিণী',
    brothers_count: '১ ভাই (বিবাহিত)',
    sisters_count: '১ বোন (বিবাহিতা)',
    family_financial_status: 'মধ্যবিত্ত',
    family_religious_environment: 'আলহামদুলিল্লাহ, পরিবারে পাঁচ ওয়াক্ত নামাজ ও ইসলামিক পরিবেশ বজায় রাখা হয়।',
    prayer_habit: 'নিয়মিত পাঁচ ওয়াক্ত নামাজ আদায় করি',
    veil_or_beard: 'সুন্নতি দাড়ি আছে',
    about_me: 'সহজ-সরল ও দায়িত্বশীল জীবনযাপনে অভ্যস্ত। পরিবারের সবার সাথে মিলেমিশে থাকতে পছন্দ করি।',
    partner_age_range: '২১ - ২৬ বছর',
    partner_height_range: '৫\' ১" - ৫\' ৫"',
    partner_complexion: 'ফর্সা / উজ্জ্বল শ্যামলা',
    partner_education: 'স্নাতক বা সমমান',
    partner_district: 'যেকোনো জেলা',
    partner_marital_status: 'অবিবাহিত',
    partner_profession: 'গৃহিণী / শিক্ষিকা',
    partner_qualities: 'দ্বীনদার, পর্দাশীল, বিনয়ী ও পরিবারের প্রতি যত্নশীল।',
    guardian_phone: '01711-000101',
    email: 'guardian101@sohojogi.com',
    guardian_relationship: 'পিতা',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 2,
    biodata_code: 'SHJ-M-12154',
    gender: 'groom',
    marital_status: 'অবিবাহিত',
    birth_year: 1995,
    birth_month: 'জুন',
    age: 31,
    height: '৫ ফুট ৬ ইঞ্চি',
    weight: '৬৮ কেজি',
    complexion: 'ফর্সা',
    blood_group: 'O+',
    profession: 'ইঞ্জিনিয়ার',
    monthly_income: '৮৫,০০০ টাকা',
    permanent_district: 'নরসিংদী',
    permanent_upazila: 'বেলাবো',
    permanent_area: 'বেলাবো বাজার',
    present_district: 'ঢাকা',
    present_upazila: 'উত্তরা',
    present_area: 'সেক্টর-৭',
    grew_up_in: 'নরসিংদী ও ঢাকা',
    education_medium: 'জেনারেল',
    ssc_year: '২০১০',
    ssc_group: 'বিজ্ঞান',
    ssc_result: 'A+',
    hsc_year: '২০১২',
    hsc_group: 'বিজ্ঞান',
    hsc_result: 'A+',
    graduation_subject: 'বিএসসি ইন সিএসই',
    graduation_institution: 'বুয়েট (BUET)',
    graduation_year: '২০১৭',
    father_profession: 'ব্যবসায়ী',
    mother_profession: 'গৃহিণী',
    brothers_count: '২ ভাই',
    sisters_count: 'নেই',
    family_financial_status: 'উচ্চ মধ্যবিত্ত',
    family_religious_environment: 'পারিবারিকভাবে ধর্মীয় অনুশাসন মেনে চলা হয়।',
    prayer_habit: 'পাঁচ ওয়াক্ত নামাজ ও কুরআন তেলাওয়াত করি',
    veil_or_beard: 'সুন্নতি দাড়ি আছে',
    partner_age_range: '২২ - ২৭ বছর',
    partner_height_range: '৫\' ২" - ৫\' ৬"',
    partner_education: 'স্নাতক / মাস্টার্স',
    partner_marital_status: 'অবিবাহিত',
    partner_qualities: 'দ্বীনদার ও মার্জিত স্বভাবের।',
    guardian_phone: '01811-000102',
    email: 'guardian102@sohojogi.com',
    guardian_relationship: 'বড় ভাই',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 3,
    biodata_code: 'SHJ-F-15610',
    gender: 'bride',
    marital_status: 'অবিবাহিত',
    birth_year: 1998,
    birth_month: 'জানুয়ারি',
    age: 28,
    height: '৫ ফুট ৪ ইঞ্চি',
    weight: '৫৪ কেজি',
    complexion: 'ফর্সা',
    blood_group: 'A+',
    profession: 'শিক্ষিকা',
    monthly_income: '৩৫,০০০ টাকা',
    permanent_district: 'চট্টগ্রাম',
    permanent_upazila: 'বোয়ালখালী',
    permanent_area: 'কানুনগোপাড়া',
    present_district: 'চট্টগ্রাম',
    present_upazila: 'পাঁচলাইশ',
    present_area: 'নাসিরাবাদ',
    grew_up_in: 'চট্টগ্রাম',
    education_medium: 'জেনারেল',
    ssc_year: '২০১৪',
    ssc_group: 'বিজ্ঞান',
    ssc_result: 'GPA 5.00',
    hsc_year: '২০১৬',
    hsc_group: 'বিজ্ঞান',
    hsc_result: 'GPA 5.00',
    graduation_subject: 'বিএসসি ইন কেমিস্ট্রি',
    graduation_institution: 'চট্টগ্রাম বিশ্ববিদ্যালয়',
    graduation_year: '২০২১',
    father_profession: 'ব্যবসায়ী',
    mother_profession: 'শিক্ষিকা',
    brothers_count: '১ ভাই',
    sisters_count: '২ বোন',
    family_financial_status: 'মধ্যবিত্ত',
    family_religious_environment: 'পরিবারের সবাই পর্দা ও নামাজের প্রতি যত্নশীল।',
    prayer_habit: 'নিয়মিত পাঁচ ওয়াক্ত নামাজ',
    veil_or_beard: 'বোরকা ও নিকাবসহ পরিপূর্ণ পর্দা করি',
    partner_age_range: '২৮ - ৩৪ বছর',
    partner_height_range: '৫\' ৬" - ৬\' ০"',
    partner_education: 'স্নাতক / প্রকৌশলী / বিসিএস',
    partner_marital_status: 'অবিবাহিত',
    partner_qualities: 'পাঁচ ওয়াক্ত নামাজী, সৎ, হালাল উপার্জনকারী এবং দায়িত্বশীল।',
    guardian_phone: '01911-000103',
    email: 'guardian103@sohojogi.com',
    guardian_relationship: 'পিতা',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 4,
    biodata_code: 'SHJ-M-7454',
    gender: 'groom',
    marital_status: 'অবিবাহিত',
    birth_year: 1994,
    birth_month: 'জুন',
    age: 32,
    height: '৫ ফুট ১০ ইঞ্চি',
    weight: '৬২ কেজি',
    complexion: 'ফর্সা',
    blood_group: 'O+',
    profession: 'ব্যাংকার / কর্মকর্তা',
    monthly_income: '৭০,০০০ টাকা',
    permanent_district: 'নীলফামারী',
    permanent_upazila: 'নীলফামারী সদর',
    permanent_area: 'চাঁদের হাট, দক্ষিণ রামনগর',
    present_district: 'নীলফামারী',
    present_upazila: 'নীলফামারী সদর',
    present_area: 'থানাপাড়া মোড়',
    grew_up_in: 'নীলফামারী',
    education_medium: 'জেনারেল',
    ssc_year: '২০১০',
    ssc_group: 'বিজ্ঞান',
    ssc_result: 'A',
    hsc_year: '২০১২',
    hsc_group: 'বিজ্ঞান',
    hsc_result: 'A',
    graduation_subject: 'বিএসসি ইন কেমিস্ট্রি',
    graduation_institution: 'রাজশাহী বিশ্ববিদ্যালয়',
    graduation_year: '২০১৭',
    father_profession: 'অবসরপ্রাপ্ত শিক্ষক',
    mother_profession: 'গৃহিণী',
    brothers_count: '১ ভাই',
    sisters_count: '২ বোন',
    family_financial_status: 'মধ্যবিত্ত',
    family_religious_environment: 'সুন্দর ইসলামিক পারিবারিক পরিবেশ।',
    prayer_habit: 'নিয়মিত নামাজ আদায় করি',
    veil_or_beard: 'দাড়ি আছে',
    partner_age_range: '২২ - ২৭ বছর',
    partner_height_range: '৫\' ২" - ৫\' ৬"',
    partner_marital_status: 'অবিবাহিত',
    partner_qualities: 'দ্বীনদার ও বিনয়ী।',
    guardian_phone: '01712-000104',
    email: 'guardian104@sohojogi.com',
    guardian_relationship: 'পিতা',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 5,
    biodata_code: 'SHJ-F-13093',
    gender: 'bride',
    marital_status: 'অবিবাহিত',
    birth_year: 1996,
    birth_month: 'আগস্ট',
    age: 30,
    height: '৫ ফুট ২ ইঞ্চি',
    weight: '৫২ কেজি',
    complexion: 'ফর্সা',
    blood_group: 'AB+',
    profession: 'চিকিৎসক (এমবিবিএস)',
    monthly_income: '৬০,০০০ টাকা',
    permanent_district: 'খুলনা',
    permanent_upazila: 'পাইকগাছা',
    permanent_area: 'পাইকগাছা সদর',
    present_district: 'ঢাকা',
    present_upazila: 'ধানমন্ডি',
    present_area: 'ঝিগাতলা',
    grew_up_in: 'খুলনা',
    education_medium: 'জেনারেল',
    ssc_year: '২০১২',
    ssc_group: 'বিজ্ঞান',
    ssc_result: 'GPA 5.00',
    hsc_year: '২০১৪',
    hsc_group: 'বিজ্ঞান',
    hsc_result: 'GPA 5.00',
    graduation_subject: 'এমবিবিএস (MBBS)',
    graduation_institution: 'খুলনা মেডিকেল কলেজ',
    graduation_year: '২০২০',
    father_profession: 'ব্যবসায়ী',
    mother_profession: 'গৃহিণী',
    brothers_count: '১ ভাই',
    sisters_count: '১ বোন',
    family_financial_status: 'উচ্চ মধ্যবিত্ত',
    family_religious_environment: 'পারিবারিকভাবে ধর্মীয় মূল্যবোধকে সর্বোচ্চ গুরুত্ব দেওয়া হয়।',
    prayer_habit: 'নিয়মিত পাঁচ ওয়াক্ত নামাজ',
    veil_or_beard: 'শালীন হিজাব ও বোরকা',
    partner_age_range: '৩০ - ৩৬ বছর',
    partner_height_range: '৫\' ৭" - ৬\' ০"',
    partner_education: 'ডাক্তার / প্রকৌশলী / বিসিএস ক্যাডার',
    partner_marital_status: 'অবিবাহিত',
    partner_qualities: 'দ্বীনদার, ভদ্র, সৎ ও পরিবারের প্রতি যত্নশীল।',
    guardian_phone: '01611-000105',
    email: 'guardian105@sohojogi.com',
    guardian_relationship: 'মাতা',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 6,
    biodata_code: 'SHJ-M-30260',
    gender: 'groom',
    marital_status: 'অবিবাহিত',
    birth_year: 1998,
    birth_month: 'নভেম্বর',
    age: 28,
    height: '৫ ফুট ৮ ইঞ্চি',
    weight: '৭০ কেজি',
    complexion: 'শ্যামলা',
    blood_group: 'B+',
    profession: 'বেসরকারি চাকুরী',
    monthly_income: '৫৫,০০০ টাকা',
    permanent_district: 'রংপুর',
    permanent_upazila: 'পীরগঞ্জ',
    permanent_area: 'পীরগঞ্জ সদর',
    present_district: 'রংপুর',
    present_upazila: 'সদর',
    present_area: 'ধাপ',
    grew_up_in: 'রংপুর',
    education_medium: 'জেনারেল',
    ssc_year: '২০১৪',
    ssc_group: 'ব্যবসায় শিক্ষা',
    ssc_result: 'GPA 4.75',
    hsc_year: '২০১৬',
    hsc_group: 'ব্যবসায় শিক্ষা',
    hsc_result: 'GPA 4.50',
    graduation_subject: 'বিবিএ (মার্কেটিং)',
    graduation_institution: 'বেগম রোকেয়া বিশ্ববিদ্যালয়',
    graduation_year: '২০২১',
    father_profession: 'কৃষি ও ব্যবসা',
    mother_profession: 'গৃহিণী',
    brothers_count: '২ ভাই',
    sisters_count: '১ বোন',
    family_financial_status: 'মধ্যবিত্ত',
    family_religious_environment: 'ধর্মীয় পরিবেশে বড় হয়েছি।',
    prayer_habit: 'পাঁচ ওয়াক্ত নামাজ',
    veil_or_beard: 'সুন্নতি দাড়ি',
    partner_age_range: '২০ - ২৫ বছর',
    partner_height_range: '৫\' ১" - ৫\' ৪"',
    partner_marital_status: 'অবিবাহিত',
    partner_qualities: 'নামাজী, পর্দাশীল ও সংসারী।',
    guardian_phone: '01755-000106',
    email: 'guardian106@sohojogi.com',
    guardian_relationship: 'পিতা',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
];

const SHORTLIST_KEY = 'sohojogi_bio_shortlist_v1';
const IGNORED_KEY = 'sohojogi_bio_ignored_v1';
const SENT_KEY = 'sohojogi_bio_sent_v1';

export function useBiyeshadiInteractions() {
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [ignored, setIgnored] = useState<string[]>([]);
  const [sentProposals, setSentProposals] = useState<string[]>([]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SHORTLIST_KEY) || '[]');
      const i = JSON.parse(localStorage.getItem(IGNORED_KEY) || '[]');
      const p = JSON.parse(localStorage.getItem(SENT_KEY) || '[]');
      if (Array.isArray(s)) setShortlist(s);
      if (Array.isArray(i)) setIgnored(i);
      if (Array.isArray(p)) setSentProposals(p);
    } catch {
      // ignore
    }
  }, []);

  const toggleShortlist = useCallback((code: string) => {
    setShortlist((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
      return next;
    });
    setIgnored((prev) => {
      const next = prev.filter((c) => c !== code);
      localStorage.setItem(IGNORED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleIgnore = useCallback((code: string) => {
    setIgnored((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      localStorage.setItem(IGNORED_KEY, JSON.stringify(next));
      return next;
    });
    setShortlist((prev) => {
      const next = prev.filter((c) => c !== code);
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const markProposalSent = useCallback((code: string) => {
    setSentProposals((prev) => {
      if (prev.includes(code)) return prev;
      const next = [...prev, code];
      localStorage.setItem(SENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return {
    shortlist,
    ignored,
    sentProposals,
    toggleShortlist,
    toggleIgnore,
    markProposalSent,
  };
}
