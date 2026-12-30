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

export function toBnNum(val: number | string | null | undefined): string {
  if (val === null || val === undefined) return '';
  return String(val);
}

export const BD_DISTRICTS = [
  'All Districts',
  'Dhaka',
  'Chattogram',
  'Rangpur',
  'Rajshahi',
  'Khulna',
  'Sylhet',
  'Barishal',
  'Mymensingh',
  'Cumilla',
  'Narsingdi',
  'Chandpur',
  'Nilphamari',
  'Bogura',
  'Gaibandha',
  'Noakhali',
  'Gazipur',
  'Narayanganj',
];

export const FALLBACK_BIODATAS: MatrimonyBiodata[] = [
  {
    id: 1,
    biodata_code: 'SHJ-M-32430',
    gender: 'groom',
    marital_status: 'Unmarried',
    birth_year: 1997,
    birth_month: 'March',
    age: 29,
    height: '5 ft 6 in',
    weight: '65 kg',
    complexion: 'Light Wheatish',
    blood_group: 'B+',
    profession: 'Government Job',
    monthly_income: '50,000 BDT',
    permanent_district: 'Chandpur',
    permanent_upazila: 'Matlab Uttar',
    permanent_area: 'Chengarchar',
    present_district: 'Dhaka',
    present_upazila: 'Mirpur',
    present_area: 'Mirpur-10',
    grew_up_in: 'Chandpur',
    education_medium: 'General',
    ssc_year: '2013',
    ssc_group: 'Science',
    ssc_result: 'GPA 5.00',
    hsc_year: '2015',
    hsc_group: 'Science',
    hsc_result: 'GPA 4.83',
    graduation_subject: 'BBA & MBA (Finance)',
    graduation_institution: 'Jagannath University',
    graduation_year: '2020',
    father_profession: 'Retired Government Officer',
    mother_profession: 'Homemaker',
    brothers_count: '1 brother (married)',
    sisters_count: '1 sister (married)',
    family_financial_status: 'Middle Class',
    family_religious_environment: 'Alhamdulillah, the family maintains five daily prayers and an Islamic environment.',
    prayer_habit: 'Prays five times a day regularly',
    veil_or_beard: 'Has a Sunnah beard',
    about_me: 'Simple and responsible in daily life. Enjoys getting along well with everyone in the family.',
    partner_age_range: '21 - 26 years',
    partner_height_range: '5\' 1" - 5\' 5"',
    partner_complexion: 'Fair / Light Wheatish',
    partner_education: 'Bachelor or equivalent',
    partner_district: 'Any District',
    partner_marital_status: 'Unmarried',
    partner_profession: 'Homemaker / Teacher',
    partner_qualities: 'Religious, modest, humble, and caring towards family.',
    guardian_phone: '01711-000101',
    email: 'guardian101@sohojogi.com',
    guardian_relationship: 'Father',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 2,
    biodata_code: 'SHJ-M-12154',
    gender: 'groom',
    marital_status: 'Unmarried',
    birth_year: 1995,
    birth_month: 'June',
    age: 31,
    height: '5 ft 6 in',
    weight: '68 kg',
    complexion: 'Fair',
    blood_group: 'O+',
    profession: 'Engineer',
    monthly_income: '85,000 BDT',
    permanent_district: 'Narsingdi',
    permanent_upazila: 'Belabo',
    permanent_area: 'Belabo Bazar',
    present_district: 'Dhaka',
    present_upazila: 'Uttara',
    present_area: 'Sector-7',
    grew_up_in: 'Narsingdi & Dhaka',
    education_medium: 'General',
    ssc_year: '2010',
    ssc_group: 'Science',
    ssc_result: 'A+',
    hsc_year: '2012',
    hsc_group: 'Science',
    hsc_result: 'A+',
    graduation_subject: 'BSc in CSE',
    graduation_institution: 'BUET',
    graduation_year: '2017',
    father_profession: 'Businessman',
    mother_profession: 'Homemaker',
    brothers_count: '2 brothers',
    sisters_count: 'None',
    family_financial_status: 'Upper Middle Class',
    family_religious_environment: 'Religious guidelines are practiced within the family.',
    prayer_habit: 'Prays five times daily and recites Quran',
    veil_or_beard: 'Has a Sunnah beard',
    partner_age_range: '22 - 27 years',
    partner_height_range: '5\' 2" - 5\' 6"',
    partner_education: 'Bachelor / Masters',
    partner_marital_status: 'Unmarried',
    partner_qualities: 'Religious and well-mannered.',
    guardian_phone: '01811-000102',
    email: 'guardian102@sohojogi.com',
    guardian_relationship: 'Elder Brother',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 3,
    biodata_code: 'SHJ-F-15610',
    gender: 'bride',
    marital_status: 'Unmarried',
    birth_year: 1998,
    birth_month: 'January',
    age: 28,
    height: '5 ft 4 in',
    weight: '54 kg',
    complexion: 'Fair',
    blood_group: 'A+',
    profession: 'Teacher',
    monthly_income: '35,000 BDT',
    permanent_district: 'Chattogram',
    permanent_upazila: 'Boalkhali',
    permanent_area: 'Kanungopara',
    present_district: 'Chattogram',
    present_upazila: 'Panchlaish',
    present_area: 'Nasirabad',
    grew_up_in: 'Chattogram',
    education_medium: 'General',
    ssc_year: '2014',
    ssc_group: 'Science',
    ssc_result: 'GPA 5.00',
    hsc_year: '2016',
    hsc_group: 'Science',
    hsc_result: 'GPA 5.00',
    graduation_subject: 'BSc in Chemistry',
    graduation_institution: 'University of Chittagong',
    graduation_year: '2021',
    father_profession: 'Businessman',
    mother_profession: 'Teacher',
    brothers_count: '1 brother',
    sisters_count: '2 sisters',
    family_financial_status: 'Middle Class',
    family_religious_environment: 'Everyone in the family is attentive to modesty and prayers.',
    prayer_habit: 'Prays five times a day regularly',
    veil_or_beard: 'Observes full purdah with burqa and niqab',
    partner_age_range: '28 - 34 years',
    partner_height_range: '5\' 6" - 6\' 0"',
    partner_education: 'Graduate / Engineer / BCS',
    partner_marital_status: 'Unmarried',
    partner_qualities: 'Prays five times daily, honest, halal earner, and responsible.',
    guardian_phone: '01911-000103',
    email: 'guardian103@sohojogi.com',
    guardian_relationship: 'Father',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 4,
    biodata_code: 'SHJ-M-7454',
    gender: 'groom',
    marital_status: 'Unmarried',
    birth_year: 1994,
    birth_month: 'June',
    age: 32,
    height: '5 ft 10 in',
    weight: '62 kg',
    complexion: 'Fair',
    blood_group: 'O+',
    profession: 'Banker / Officer',
    monthly_income: '70,000 BDT',
    permanent_district: 'Nilphamari',
    permanent_upazila: 'Nilphamari Sadar',
    permanent_area: 'Chander Hat, Dakshin Ramnagar',
    present_district: 'Nilphamari',
    present_upazila: 'Nilphamari Sadar',
    present_area: 'Thanapara More',
    grew_up_in: 'Nilphamari',
    education_medium: 'General',
    ssc_year: '2010',
    ssc_group: 'Science',
    ssc_result: 'A',
    hsc_year: '2012',
    hsc_group: 'Science',
    hsc_result: 'A',
    graduation_subject: 'BSc in Chemistry',
    graduation_institution: 'University of Rajshahi',
    graduation_year: '2017',
    father_profession: 'Retired Teacher',
    mother_profession: 'Homemaker',
    brothers_count: '1 brother',
    sisters_count: '2 sisters',
    family_financial_status: 'Middle Class',
    family_religious_environment: 'Pleasant Islamic family environment.',
    prayer_habit: 'Prays regularly',
    veil_or_beard: 'Has a beard',
    partner_age_range: '22 - 27 years',
    partner_height_range: '5\' 2" - 5\' 6"',
    partner_marital_status: 'Unmarried',
    partner_qualities: 'Religious and humble.',
    guardian_phone: '01712-000104',
    email: 'guardian104@sohojogi.com',
    guardian_relationship: 'Father',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 5,
    biodata_code: 'SHJ-F-13093',
    gender: 'bride',
    marital_status: 'Unmarried',
    birth_year: 1996,
    birth_month: 'August',
    age: 30,
    height: '5 ft 2 in',
    weight: '52 kg',
    complexion: 'Fair',
    blood_group: 'AB+',
    profession: 'Doctor (MBBS)',
    monthly_income: '60,000 BDT',
    permanent_district: 'Khulna',
    permanent_upazila: 'Paikgacha',
    permanent_area: 'Paikgacha Sadar',
    present_district: 'Dhaka',
    present_upazila: 'Dhanmondi',
    present_area: 'Jigatola',
    grew_up_in: 'Khulna',
    education_medium: 'General',
    ssc_year: '2012',
    ssc_group: 'Science',
    ssc_result: 'GPA 5.00',
    hsc_year: '2014',
    hsc_group: 'Science',
    hsc_result: 'GPA 5.00',
    graduation_subject: 'MBBS',
    graduation_institution: 'Khulna Medical College',
    graduation_year: '2020',
    father_profession: 'Businessman',
    mother_profession: 'Homemaker',
    brothers_count: '1 brother',
    sisters_count: '1 sister',
    family_financial_status: 'Upper Middle Class',
    family_religious_environment: 'The family gives highest priority to religious values.',
    prayer_habit: 'Prays five times a day regularly',
    veil_or_beard: 'Modest hijab and burqa',
    partner_age_range: '30 - 36 years',
    partner_height_range: '5\' 7" - 6\' 0"',
    partner_education: 'Doctor / Engineer / BCS Cadre',
    partner_marital_status: 'Unmarried',
    partner_qualities: 'Religious, polite, honest, and caring towards family.',
    guardian_phone: '01611-000105',
    email: 'guardian105@sohojogi.com',
    guardian_relationship: 'Mother',
    is_phone_verified: true,
    is_email_verified: true,
    is_guardian_verified: true,
  },
  {
    id: 6,
    biodata_code: 'SHJ-M-30260',
    gender: 'groom',
    marital_status: 'Unmarried',
    birth_year: 1998,
    birth_month: 'November',
    age: 28,
    height: '5 ft 8 in',
    weight: '70 kg',
    complexion: 'Wheatish',
    blood_group: 'B+',
    profession: 'Private Job',
    monthly_income: '55,000 BDT',
    permanent_district: 'Rangpur',
    permanent_upazila: 'Pirganj',
    permanent_area: 'Pirganj Sadar',
    present_district: 'Rangpur',
    present_upazila: 'Sadar',
    present_area: 'Dhap',
    grew_up_in: 'Rangpur',
    education_medium: 'General',
    ssc_year: '2014',
    ssc_group: 'Business Studies',
    ssc_result: 'GPA 4.75',
    hsc_year: '2016',
    hsc_group: 'Business Studies',
    hsc_result: 'GPA 4.50',
    graduation_subject: 'BBA (Marketing)',
    graduation_institution: 'Begum Rokeya University',
    graduation_year: '2021',
    father_profession: 'Agriculture & Business',
    mother_profession: 'Homemaker',
    brothers_count: '2 brothers',
    sisters_count: '1 sister',
    family_financial_status: 'Middle Class',
    family_religious_environment: 'Grew up in a religious environment.',
    prayer_habit: 'Five daily prayers',
    veil_or_beard: 'Sunnah beard',
    partner_age_range: '20 - 25 years',
    partner_height_range: '5\' 1" - 5\' 4"',
    partner_marital_status: 'Unmarried',
    partner_qualities: 'Prays regularly, modest, and family-oriented.',
    guardian_phone: '01755-000106',
    email: 'guardian106@sohojogi.com',
    guardian_relationship: 'Father',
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
