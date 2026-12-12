"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import DoctorCard from '@/components/DoctorCard';
import { DoctorCardSkeleton } from '@/components/common/Skeleton';
import BloodDonorCard from '@/components/cards/BloodDonorCard';
import Modal from '@/components/common/Modal';
import PathologyHomeCollectionSection from '@/components/home/PathologyHomeCollectionSection';
import ServiceStripSection from '@/components/home/ServiceStripSection';
import SoftwareShowcaseSection from '@/components/home/SoftwareShowcaseSection';
import {
  doctorApi,
  hospitalApi,
  diagnosticApi,
  bloodBankApi,
  bloodDonorApi,
  serviceCategoryApi,
  healthCardApi,
  tuitionApi,
  caregiverApi,
  esurokkhaApi,
  eshebaApi,
  heroShowcaseApi,
  getFullImageUrl
} from '@/lib/api';

interface SubService {
  name: string;
  icon: string;
  iconType: 'fa' | 'bi' | 'material';
  url: string;
}

interface MainCategory {
  id: string;
  title: string;
  bnSubtitle: string;
  mainIcon: string;
  services: SubService[];
}

const MAIN_CATEGORIES: MainCategory[] = [
  {
    id: 'eShastho',
    title: 'eShastho',
    bnSubtitle: 'স্বাস্থ্য সেবা',
    mainIcon: 'ecg_heart',
    services: [
      { name: 'Doctor Appointment', icon: 'user-doctor', iconType: 'fa', url: '/doctor' },
      { name: 'Live Doctor', icon: 'video', iconType: 'fa', url: '/eshastho/live-doctors' },
      { name: 'Blood Donor', icon: 'droplet', iconType: 'fa', url: '/eshastho/blood-donors' },
      { name: 'Blood Bank', icon: 'house-medical', iconType: 'fa', url: '/eshastho/blood-banks' },
      { name: 'Home Pathology', icon: 'vial', iconType: 'fa', url: '/eshastho/home-collection-tests' },
      { name: 'Caregivers', icon: 'hands-holding-child', iconType: 'fa', url: '/eshastho/caregivers' },
      { name: 'Health Card', icon: 'id-card', iconType: 'fa', url: '/eshastho/health-card' },
      { name: 'Physiotherapist', icon: 'person-walking', iconType: 'fa', url: '/eshastho/physiotherapy' },
      { name: 'Hospital', icon: 'hospital', iconType: 'fa', url: '/eshastho/hospitals' },
      { name: 'Diagnostic', icon: 'microscope', iconType: 'fa', url: '/eshastho/diagnostic-centers' },
      { name: 'Home Care', icon: 'user-nurse', iconType: 'fa', url: '/eshastho/home-care' },
    ],
  },
  {
    id: 'eSheba',
    title: 'eSheba',
    bnSubtitle: 'হোম সার্ভিস',
    mainIcon: 'home',
    services: [
      { name: 'Family Associate', icon: 'users', iconType: 'fa', url: '/esheba/family-associate' },
      { name: 'Tuition', icon: 'chalkboard-user', iconType: 'fa', url: '/esheba/tuitions' },
      { name: 'To-Let', icon: 'house-flag', iconType: 'fa', url: '/esheba/to-let' },
      { name: 'Photographer', icon: 'camera-retro', iconType: 'fa', url: '/esheba/photographer' },
      { name: 'Event Boy', icon: 'people-carry-box', iconType: 'fa', url: '/esheba/event-boy' },
      { name: 'Buy Sell', icon: 'cart-shopping', iconType: 'fa', url: '/esheba/buy-sell' },
      { name: 'Car Rental', icon: 'car-side', iconType: 'fa', url: '/esheba/car-rental' },
    ],
  },
  {
    id: 'eProjukti',
    title: 'eProjukti',
    bnSubtitle: 'টেক সেবা',
    mainIcon: 'desktop_windows',
    services: [
      { name: 'Website Development', icon: 'code', iconType: 'fa', url: '/esheba/software-services?category=website-development' },
      { name: 'Software Development', icon: 'window-restore', iconType: 'fa', url: '/esheba/software-services?category=software-development' },
      { name: 'Mobile App Development', icon: 'mobile-screen', iconType: 'fa', url: '/esheba/software-services?category=mobile-app-development' },
      { name: 'Graphic Design', icon: 'pen-nib', iconType: 'fa', url: '/esheba/software-services?category=graphic-design' },
      { name: 'Digital Marketing', icon: 'bullhorn', iconType: 'fa', url: '/esheba/software-services?category=digital-marketing' },
      { name: 'Facebook Boosting', icon: 'chart-line', iconType: 'fa', url: '/esheba/software-services?category=facebook-boosting' },
    ],
  },
  {
    id: 'eSurokkha',
    title: 'eSurokkha',
    bnSubtitle: 'নিরাপত্তা সেবা',
    mainIcon: 'shield',
    services: [
      { name: 'CCTV Installation', icon: 'video', iconType: 'fa', url: '/eshurokkha/cctv' },
      { name: 'Security Guard Service', icon: 'user-shield', iconType: 'fa', url: '/eshurokkha/guards' },
    ],
  },
  {
    id: 'Career',
    title: 'Career',
    bnSubtitle: 'চাকরি ও ট্রেনিং',
    mainIcon: 'business_center',
    services: [
      { name: 'Job Search', icon: 'briefcase', iconType: 'fa', url: '/career/jobs' },
      { name: 'Freelance', icon: 'laptop-code', iconType: 'fa', url: '/career/freelance' },
      { name: 'Skill Training', icon: 'graduation-cap', iconType: 'fa', url: '/career/training' },
    ],
  },
  {
    id: 'Biyeshadi',
    title: 'Biyeshadi',
    bnSubtitle: 'বিবাহ সেবা',
    mainIcon: 'favorite',
    services: [
      { name: 'Matrimonial Service', icon: 'heart', iconType: 'fa', url: '/biyeshadi/matchmaking' },
      { name: 'Wedding Planner', icon: 'ring', iconType: 'fa', url: '/biyeshadi/planning' },
      { name: 'Bridal Makeover', icon: 'wand-magic-sparkles', iconType: 'fa', url: '/biyeshadi/makeover' },
    ],
  },
];

const hideScrollbarCls =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden';

// Fallback Image Assets & Data for Hospital & Diagnostic Cards (matching reference)
const DEFAULT_HOSPITAL_IMAGES = [
  'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
];

const DEFAULT_DIAGNOSTIC_IMAGES = [
  'https://images.unsplash.com/photo-1579684389782-64d84b5e905d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&w=600&q=80',
];

const FALLBACK_HOSPITALS = [
  {
    id: 1,
    name: 'Good Health Hospital',
    slug: 'good-health-hospital',
    address: 'Rangpur Sadar',
    rating: 4.8,
    reviews_count: 320,
    facilities: ['General', 'Pathology', '24/7'],
    phone_primary: '+880255165088',
  },
  {
    id: 2,
    name: 'Dhaka Gastroliver Hospital',
    slug: 'dhaka-gastroliver-hospital',
    address: 'Rangpur',
    rating: 4.7,
    reviews_count: 280,
    facilities: ['Liver Care', 'Gastro', '24/7'],
    phone_primary: '10678',
  },
  {
    id: 3,
    name: 'Labaid Hospital',
    slug: 'labaid-hospital',
    address: 'Rangpur',
    rating: 4.6,
    reviews_count: 250,
    facilities: ['Cardiology', 'Diagnostics', '24/7'],
    phone_primary: '10616',
  },
  {
    id: 4,
    name: 'Ahsania Mission Hospital',
    slug: 'ahsania-mission-hospital',
    address: 'Uttara, Dhaka',
    rating: 4.7,
    reviews_count: 420,
    facilities: ['Cancer Care', '24/7', 'Ambulance'],
    phone_primary: '09666767655',
  },
];

const FALLBACK_DIAGNOSTICS = [
  {
    id: 1,
    name: 'Popular Diagnostic Centre',
    slug: 'popular-diagnostic-centre',
    address: 'Dhamrai, Dhaka',
    rating: 4.8,
    reviews_count: 340,
    services: ['Digital Lab', 'Blood Test', '24/7 Open'],
    phone_primary: '09613787801',
  },
  {
    id: 2,
    name: 'Ibn Sina Diagnostic Center',
    slug: 'ibn-sina-diagnostic-center',
    address: 'Dhanmondi, Dhaka',
    rating: 4.9,
    reviews_count: 510,
    services: ['MRI & CT', 'Pathology', 'ECG'],
    phone_primary: '10615',
  },
  {
    id: 3,
    name: 'Medinova Medical Services',
    slug: 'medinova-medical-services',
    address: 'Mirpur, Dhaka',
    rating: 4.7,
    reviews_count: 220,
    services: ['Ultrasound', 'Hormone', 'Dental X-Ray'],
    phone_primary: '01711223344',
  },
  {
    id: 4,
    name: 'Evercare Diagnostic & Lab',
    slug: 'evercare-diagnostic-lab',
    address: 'Bashundhara, Dhaka',
    rating: 4.9,
    reviews_count: 430,
    services: ['Molecular Lab', 'Biochemistry', 'Home Sample'],
    phone_primary: '10678',
  },
];

export default function HomePage() {
  const router = useRouter();
  const doctorSliderRef = useRef<HTMLDivElement>(null);
  const categorySliderRef = useRef<HTMLDivElement>(null);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [selectedCategoryModal, setSelectedCategoryModal] = useState<MainCategory | null>(null);

  const [searchTab, setSearchTab] = useState<'all' | 'doctor' | 'donor' | 'home-collection' | 'caregiver' | 'tutor'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHeroDoctorIndex, setActiveHeroDoctorIndex] = useState(0);
  const [heroSwiper, setHeroSwiper] = useState<SwiperType | null>(null);
  const [trendingSwiper, setTrendingSwiper] = useState<SwiperType | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Data states
  const [heroShowcaseItems, setHeroShowcaseItems] = useState<any[]>([]);
  const [featuredDoctors, setFeaturedDoctors] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [bloodBanks, setBloodBanks] = useState<any[]>([]);
  const [bloodDonors, setBloodDonors] = useState<any[]>([]);
  const [tutors, setTutors] = useState<any[]>([]);
  const [guardPackages, setGuardPackages] = useState<any[]>([]);
  const [caregivers, setCaregivers] = useState<any[]>([]);
  const [eventBoys, setEventBoys] = useState<any[]>([]);
  const [healthCardPlan, setHealthCardPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Quick blood group search state
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string>('all');
  const [revealedBloodPhones, setRevealedBloodPhones] = useState<Record<string | number, boolean>>({});

  const formatMaskedPhone = (phone?: string) => {
    if (!phone) return '01*********';
    const cleaned = phone.trim();
    if (cleaned.length >= 7) {
      return cleaned.slice(0, 7) + '****';
    }
    return cleaned.slice(0, 3) + '*****';
  };

  useEffect(() => {
    async function loadHomeData() {
      try {
        setLoading(true);
        const [showcaseRes, docsRes, hospsRes, diagsRes, banksRes, donorsRes, plan, tutorsRes, guardsRes, caregiversRes, eventBoysRes] = await Promise.allSettled([
          heroShowcaseApi.getAll(),
          doctorApi.getAll({ is_featured: true, page: 1 }),
          hospitalApi.getAll({ page: 1 }),
          diagnosticApi.getAll({ page: 1 }),
          bloodBankApi.getAll({ page: 1 }),
          bloodDonorApi.getAll({ page: 1 }),
          healthCardApi.getPlan(),
          tuitionApi.getAll({ page: 1 }),
          esurokkhaApi.getGuardPackages(),
          caregiverApi.getAll({ page: 1 }),
          eshebaApi.getEventBoys(),
        ]);

        if (showcaseRes.status === 'fulfilled' && Array.isArray(showcaseRes.value) && showcaseRes.value.length > 0) {
          setHeroShowcaseItems(showcaseRes.value);
        }

        if (docsRes.status === 'fulfilled') {
          let list = docsRes.value?.data || [];
          // Only show selected/featured doctors in hero slider
          list = list.filter((d: any) => Boolean(d.is_featured));
          setFeaturedDoctors(list);
        }
        if (hospsRes.status === 'fulfilled') setHospitals(hospsRes.value?.data || []);
        if (diagsRes.status === 'fulfilled') setDiagnostics(diagsRes.value?.data || []);
        if (banksRes.status === 'fulfilled') setBloodBanks(banksRes.value?.data || []);
        if (donorsRes.status === 'fulfilled') setBloodDonors(donorsRes.value?.data || []);
        if (plan.status === 'fulfilled') setHealthCardPlan(plan.value || null);
        if (tutorsRes.status === 'fulfilled') {
          const t = tutorsRes.value as any;
          setTutors(t?.tuitions?.data || t?.tuitions || t?.data || []);
        }
        if (guardsRes.status === 'fulfilled') setGuardPackages((guardsRes.value as any)?.data || []);
        if (caregiversRes.status === 'fulfilled') {
          const c = caregiversRes.value as any;
          setCaregivers(c?.data?.caregivers?.data || c?.caregivers?.data || c?.data?.caregivers || c?.caregivers || c?.data || []);
        }
        if (eventBoysRes.status === 'fulfilled') setEventBoys((eventBoysRes.value as any)?.packages || []);
      } catch (err) {
        console.error("Error loading home data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHomeData();
  }, []);

  // Category Slider Controls
  const scrollCategoryLeft = () => {
    if (categorySliderRef.current) {
      categorySliderRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const scrollCategoryRight = () => {
    if (categorySliderRef.current) {
      categorySliderRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  const handleCategoryScroll = () => {
    if (categorySliderRef.current) {
      const scrollLeft = categorySliderRef.current.scrollLeft;
      const cardWidth = 191; // 175px width + 16px gap
      const index = Math.round(scrollLeft / cardWidth);
      setActiveCategoryIndex(Math.min(Math.max(index, 0), MAIN_CATEGORIES.length - 1));
    }
  };

  // Doctor Slider Controls
  const scrollDoctorsLeft = () => {
    if (trendingSwiper) {
      trendingSwiper.slidePrev();
    } else if (doctorSliderRef.current) {
      doctorSliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollDoctorsRight = () => {
    if (trendingSwiper) {
      trendingSwiper.slideNext();
    } else if (doctorSliderRef.current) {
      doctorSliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const handlePrevHeroDoctor = () => {
    if (heroSwiper) {
      heroSwiper.slidePrev();
    } else if (effectiveHeroItems.length > 0) {
      setActiveHeroDoctorIndex((prev) => (prev > 0 ? prev - 1 : effectiveHeroItems.length - 1));
    }
  };

  const handleNextHeroDoctor = () => {
    if (heroSwiper) {
      heroSwiper.slideNext();
    } else if (effectiveHeroItems.length > 0) {
      setActiveHeroDoctorIndex((prev) => (prev < effectiveHeroItems.length - 1 ? prev + 1 : 0));
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = searchQuery.trim();
    const q = encodeURIComponent(raw);
    if (searchTab === 'doctor') {
      router.push(`/doctor${q ? `?search=${q}` : ''}`);
    } else if (searchTab === 'donor') {
      router.push(`/eshastho/blood-donors${q ? `?blood_group=${q}&search=${q}` : ''}`);
    } else if (searchTab === 'home-collection') {
      router.push(`/eshastho/home-collection-tests${q ? `?search=${q}` : ''}`);
    } else if (searchTab === 'caregiver') {
      router.push(`/eshastho/caregivers${q ? `?search=${q}` : ''}`);
    } else if (searchTab === 'tutor') {
      router.push(`/esheba/tuitions${q ? `?search=${q}` : ''}`);
    } else {
      if (/^(A|B|AB|O)[+-]$/i.test(raw)) {
        router.push(`/eshastho/blood-donors?blood_group=${encodeURIComponent(raw.toUpperCase())}`);
      } else {
        router.push(`/doctor${q ? `?search=${q}` : ''}`);
      }
    }
  };

  // Build fallback hero showcase items from featured doctors
  const fallbackHeroItems = (featuredDoctors || []).map((doc: any, idx: number) => {
    const docName = doc?.name || 'Dr. Specialist';
    const chamber = doc?.chambers?.[0];
    const specText = doc?.specializations?.length > 0
      ? doc.specializations.map((s: any) => s.bn_name ? `${s.name} — ${s.bn_name}` : s.name).join(', ')
      : (doc?.department ? `${doc.department} — বিশেষজ্ঞ` : 'Gynecology & Obstetrics — স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ');

    return {
      id: doc.id || idx,
      service_type: 'doctor',
      badge_text: 'Doctor',
      badge_color: '#10b981',
      name: docName,
      designation: doc.designation || 'Consultant & Specialist',
      category: specText,
      image_url: doc.profile_photo || (doc.image ? `/uploads/doctors/${doc.image}` : null),
      meta_1_icon: 'bi-star',
      meta_1_text: `${doc.experience_years || doc.experience || 10} Years Experience`,
      meta_2_icon: 'bi-hospital',
      meta_2_text: chamber?.hospital?.name || chamber?.name || 'Evercare Hospital Dhaka',
      meta_3_icon: 'bi-geo-alt-fill',
      meta_3_text: chamber?.upazila?.name ? `${chamber.upazila.name}, ${chamber.district?.name || 'Dhaka'}` : (chamber?.address || 'Dohar, Dhaka'),
      action_text: 'View Profile',
      action_url: `/doctor/${doc.slug || doc.id}`,
    };
  });

  const effectiveHeroItems = heroShowcaseItems.length > 0 ? heroShowcaseItems : fallbackHeroItems;
  const currentHeroItem = effectiveHeroItems.length > 0 ? effectiveHeroItems[activeHeroDoctorIndex % effectiveHeroItems.length] : null;

  const getInitials = (name: string) => {
    if (!name) return 'SJ';
    const clean = name.replace(/^(dr\.|prof\.|dr|prof|md|mrs|ms)\s+/i, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase() || 'SJ';
  };

  const renderHeroCard = (item: any) => {
    if (!item) return null;

    const resolvedImage = item.image_url ? getFullImageUrl(item.image_url) : null;
    const badgeText = item.badge_text || 'Featured';
    const badgeColor = item.badge_color || '#10b981';
    const initials = getInitials(item.name || '');

    return (
      <div className="p-4 sm:p-5">
        {/* Top: Title & Service Badge (Moved to the top spanning full width) */}
        <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5">
          <h4
            className="truncate text-lg sm:text-[1.2rem] font-bold tracking-tight text-slate-900"
            title={item.name}
          >
            {item.name}
          </h4>
          <span
            className="shrink-0 rounded-md border bg-white px-2.5 py-1 text-[0.78rem] font-bold tracking-[0.3px] shadow-sm"
            style={{
              color: badgeColor,
              borderColor: `${badgeColor}35`,
            }}
          >
            {badgeText}
          </span>
        </div>

        {/* Card Body: Left Photo & Right Details */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
          {/* Left: Photo Container */}
          <div className="relative shrink-0">
            <div
              className="relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 shadow-sm"
              style={{
                width: '150px',
                height: '190px',
                background: 'linear-gradient(145deg, #064e3b 0%, #14532D 60%, #022c22 100%)',
              }}
            >
              {/* Fallback Doctor / Service Identity Block (Always rendered behind) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center text-white">
                <div className="mb-2 flex h-13 w-13 items-center justify-center rounded-full bg-white/20 text-xl font-black tracking-wider text-white shadow-inner backdrop-blur-sm">
                  {initials}
                </div>
                <div className="text-[0.75rem] font-semibold text-emerald-200">
                  <i className={`bi ${item.service_type === 'doctor' ? 'bi-heart-pulse-fill' : item.service_type === 'blood_donor' ? 'bi-droplet-fill' : 'bi-shield-check'} mr-1`} />
                  {item.badge_text || 'Specialist'}
                </div>
              </div>

              {/* Real Photo if available */}
              {resolvedImage && (
                <img
                  src={resolvedImage}
                  alt=""
                  className="relative z-10 h-full w-full object-cover transition-opacity duration-300"
                  onError={(e: any) => {
                    // Hide the image cleanly on error so fallback initials card remains visible
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
          </div>

          {/* Right: Info & Details (Title is now at top) */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            {/* Primary Tagline in Green */}
            <div className="mb-1 truncate text-[0.95rem] font-bold" style={{ color: '#14532D' }}>
              {item.designation || 'বিশেষায়িত সেবা'}
            </div>

            {/* Category / Subtitle */}
            <div
              className="mb-3 truncate text-[0.82rem] leading-snug text-slate-500"
              title={item.category}
            >
              {item.category || 'সোসাইটি ও জনকল্যাণমূলক সেবা'}
            </div>

            {/* Meta Rows with Icons */}
            <div className="mb-3.5 flex flex-col gap-1.5 text-xs sm:text-[0.84rem]">
              {/* 1. Meta 1 */}
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <i className={`bi ${item.meta_1_icon || 'bi-star'} shrink-0`} style={{ color: '#f59e0b', fontSize: '0.9rem' }} />
                <span className="truncate text-slate-600">{item.meta_1_text || 'Verified Member'}</span>
              </div>

              {/* 2. Meta 2 */}
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <i className={`bi ${item.meta_2_icon || 'bi-hospital'} shrink-0`} style={{ color: '#10b981', fontSize: '0.9rem' }} />
                <span className="truncate text-slate-600" title={item.meta_2_text}>
                  {item.meta_2_text || 'Available on Sohojogi'}
                </span>
              </div>

              {/* 3. Meta 3 */}
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <i className={`bi ${item.meta_3_icon || 'bi-geo-alt-fill'} shrink-0`} style={{ color: '#16a34a', fontSize: '0.9rem' }} />
                <span className="truncate text-slate-600">{item.meta_3_text || 'Bangladesh'}</span>
              </div>
            </div>

            {/* Action Button */}
            <Link
              href={item.action_url || '#'}
              className="btn w-full rounded-xl bg-brand py-2 text-[0.92rem] font-bold text-white hover:bg-[#166534] active:scale-[0.98]"
            >
              {item.action_text || 'View Profile'}
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="overflow-x-clip bg-slate-50">
      {/* 1. HERO SECTION WITH RICH GRADIENT & DOCTOR SHOWCASE */}
      <section
        className="relative overflow-hidden pt-2 pb-8 sm:pt-3 sm:pb-10 lg:pt-4 lg:pb-12"
        style={{
          background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #f8fafc 100%)',
        }}
      >
        {/* Subtle Ambient Decorative Circles */}
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            top: '-60px',
            left: '-60px',
            width: '320px',
            height: '320px',
            background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
            filter: 'blur(40px)',
            zIndex: 0,
          }}
        />
        <div
          className="pointer-events-none absolute rounded-full"
          style={{
            bottom: '-40px',
            right: '-40px',
            width: '360px',
            height: '360px',
            background: 'radial-gradient(circle, rgba(56,189,248,0.18) 0%, transparent 70%)',
            filter: 'blur(50px)',
            zIndex: 0,
          }}
        />

        <div className="page-container relative z-10 py-0">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Hero Content & Universal Search */}
            <div className="flex flex-col justify-center lg:col-span-7">
              {/* Trust Badge */}
              <div className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1 shadow-sm">
                <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-success text-[0.68rem] text-white">
                  ✓
                </span>
                <span className="font-bold" style={{ color: '#14532D', fontSize: '0.82rem' }}>
                  সব সেবা এক প্লাটফর্মে
                </span>
              </div>

              {/* Main Headline (Smaller, 1-Line, Desher Sera Smart Platform) */}
              <h1
                className="mb-2.5 font-extrabold tracking-tight text-slate-900"
                style={{ fontSize: 'clamp(1.45rem, 2.45vw, 2.15rem)', lineHeight: 1.22 }}
              >
                দেশের সেরা স্মার্ট <span style={{ color: '#16a34a' }}>প্ল্যাটফর্ম</span>
              </h1>

              <p
                className="mb-4 text-slate-600 text-sm sm:text-[0.95rem] leading-relaxed max-w-[580px]"
              >
                ডাক্তার, ব্লাড ডোনার, অ্যাম্বুলেন্স, হোম প্যাথলজি, টিউটর সহ অজস্র সেবা একদম হাতের মুঠোয়।
              </p>

              {/* Service Type Chips */}
              <div className="mb-4 flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All', icon: 'grid-fill' },
                  { id: 'doctor', label: 'Doctor', icon: 'person-badge-fill' },
                  { id: 'donor', label: 'Blood Donor', icon: 'droplet-fill' },
                  { id: 'home-collection', label: 'Home Pathology', icon: 'clipboard2-pulse-fill' },
                  { id: 'tutor', label: 'Tutor', icon: 'mortarboard-fill' },
                ].map((tab) => {
                  const isActive = searchTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[0.88rem] font-bold transition-all ${isActive
                        ? 'bg-brand text-white shadow-sm'
                        : 'border border-slate-200/80 bg-white text-slate-700 shadow-sm hover:bg-slate-100'
                        }`}
                      onClick={() => setSearchTab(tab.id as any)}
                    >
                      <i className={`bi bi-${tab.icon}`} style={{ fontSize: '0.82rem' }} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Colorful Radius Search Input Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="group relative max-w-lg rounded-2xl p-[2.5px] transition-all duration-300 hover:shadow-xl sm:rounded-full"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #3b82f6 100%)',
                  boxShadow: '0 8px 25px -4px rgba(16, 185, 129, 0.25), 0 4px 10px -2px rgba(6, 182, 212, 0.18)',
                }}
              >
                <div className="flex flex-col gap-2 rounded-[13px] bg-white p-1.5 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 sm:pl-4">
                  <div className="flex flex-1 items-center pl-2 sm:pl-1">
                    <i className="bi bi-search shrink-0 text-emerald-600 text-[1.1rem]" />
                    <input
                      type="text"
                      className="w-full border-0 bg-transparent px-2.5 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                      placeholder={
                        searchTab === 'doctor'
                          ? 'ডাক্তারের নাম, স্পেশালিটি বা চেম্বার...'
                          : searchTab === 'donor'
                            ? 'রক্তের গ্রুপ (যেমন: O+, A+, B+) বা এলাকা...'
                            : searchTab === 'home-collection'
                              ? 'প্যাথলজি টেস্টের নাম যেমন RBS, CBC, Lipid Profile...'
                              : searchTab === 'caregiver'
                                ? 'কেয়ারগিভার বা নার্সিং সেবা খুঁজুন...'
                                : searchTab === 'tutor'
                                  ? 'শ্রেণী, বিষয় বা এলাকা দিয়ে টিউটর খুঁজুন...'
                                  : 'সার্চ করুন ডাক্তার, রক্তদাতা, কেয়ারগিভার...'
                      }
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="pr-2 text-slate-400 hover:text-slate-600"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                      >
                        <i className="bi bi-x-circle-fill" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="btn w-full rounded-xl bg-brand px-5 py-2 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-deep active:scale-[0.98] sm:w-auto sm:rounded-full"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Hero Doctor Swiper Showcase (Matching Design) */}
            <div className="relative flex flex-col justify-center lg:col-span-5">
              {/* Soft Circular Mint Accent in Background */}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2"
                style={{
                  transform: 'translate(-50%, -50%)',
                  width: '420px',
                  height: '420px',
                  background: 'radial-gradient(circle, rgba(167, 243, 208, 0.45) 0%, rgba(240, 253, 244, 0.25) 55%, transparent 75%)',
                  filter: 'blur(35px)',
                  zIndex: 0,
                }}
              />

              {/* Swiper Card Wrapper with Left/Right floating buttons & Dots */}
              <div className="relative w-full" style={{ zIndex: 1 }}>
                {/* Left Floating Arrow Button */}
                {effectiveHeroItems.length > 1 && (
                  <button
                    type="button"
                    onClick={handlePrevHeroDoctor}
                    className="absolute top-1/2 -left-2 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-md transition hover:bg-slate-50 sm:flex md:-left-5"
                    aria-label="Previous Item"
                  >
                    <i className="bi bi-chevron-left text-[0.85rem] font-bold" />
                  </button>
                )}

                {/* Right Floating Arrow Button */}
                {effectiveHeroItems.length > 1 && (
                  <button
                    type="button"
                    onClick={handleNextHeroDoctor}
                    className="absolute top-1/2 -right-2 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-md transition hover:bg-slate-50 sm:flex md:-right-5"
                    aria-label="Next Item"
                  >
                    <i className="bi bi-chevron-right text-[0.85rem] font-bold" />
                  </button>
                )}

                {/* Card Container */}
                <div
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  style={{
                    boxShadow: '0 12px 35px -5px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  {isMounted ? (
                    <Swiper
                      modules={[Autoplay]}
                      spaceBetween={0}
                      slidesPerView={1}
                      loop={effectiveHeroItems.length > 1}
                      autoplay={{
                        delay: 4500,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                      }}
                      onSwiper={(swiper) => setHeroSwiper(swiper)}
                      onSlideChange={(swiper) => setActiveHeroDoctorIndex(swiper.realIndex)}
                      className="w-full"
                    >
                      {(effectiveHeroItems.length > 0 ? effectiveHeroItems : [null]).map((item: any, idx: number) => (
                        <SwiperSlide key={item?.id || idx}>
                          {renderHeroCard(item)}
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : (
                    renderHeroCard(currentHeroItem)
                  )}
                </div>

                {/* Bottom Pagination Dots */}
                {effectiveHeroItems.length > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-1.5">
                    {effectiveHeroItems.map((_, dotIdx) => {
                      const isActive = (activeHeroDoctorIndex % effectiveHeroItems.length) === dotIdx;
                      return (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={() => {
                            if (heroSwiper) {
                              heroSwiper.slideToLoop(dotIdx);
                            }
                          }}
                          className="border-0 p-0"
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '9999px',
                            backgroundColor: isActive ? '#10b981' : '#cbd5e1',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                          }}
                          aria-label={`Go to slide ${dotIdx + 1}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORY PART (EXACT REPLICA OF USER DESIGN - IMAGE 1 & 2) */}
      <section className="bg-white py-4 sm:py-6">
        <div className="page-container relative">
          <div className="relative flex items-center justify-center">
            {/* Left Nav Button */}
            <button
              type="button"
              onClick={scrollCategoryLeft}
              className="absolute left-0 top-1/2 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:bg-slate-50 md:flex"
              aria-label="Previous categories"
            >
              <i className="bi bi-chevron-left" style={{ fontSize: '0.95rem' }} />
            </button>

            {/* Category Cards Slider Container */}
            <div
              ref={categorySliderRef}
              onScroll={handleCategoryScroll}
              className={`flex w-full snap-x items-center gap-4 overflow-x-auto px-1 py-2 md:px-14 ${hideScrollbarCls}`}
              style={{ scrollBehavior: 'smooth' }}
            >
              {MAIN_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategoryModal(cat)}
                  className="w-[165px] shrink-0 snap-start cursor-pointer rounded-2xl border border-orange-300 bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-orange-500 hover:shadow-lg sm:w-[175px]"
                >
                  <div
                    className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[18px] text-white shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #14532D 0%, #059669 100%)' }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: '28px' }}>
                      {cat.mainIcon}
                    </span>
                  </div>
                  <div className="mb-0.5 text-[1.02rem] font-bold text-slate-900">
                    {cat.title}
                  </div>
                  <div className="text-[0.78rem] text-slate-500">
                    {cat.bnSubtitle}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Nav Button */}
            <button
              type="button"
              onClick={scrollCategoryRight}
              className="absolute right-0 top-1/2 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:bg-slate-50 md:flex"
              aria-label="Next categories"
            >
              <i className="bi bi-chevron-right" style={{ fontSize: '0.95rem' }} />
            </button>
          </div>

          {/* Dots Indicator */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {MAIN_CATEGORIES.map((_, idx) => (
              <span
                key={idx}
                onClick={() => {
                  if (categorySliderRef.current) {
                    categorySliderRef.current.scrollTo({ left: idx * 191, behavior: 'smooth' });
                  }
                }}
                style={{
                  width: activeCategoryIndex === idx ? '8px' : '6px',
                  height: activeCategoryIndex === idx ? '8px' : '6px',
                  borderRadius: '50%',
                  backgroundColor: activeCategoryIndex === idx ? '#ff5722' : '#cbd5e1',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRENDING SPECIALISTS SECTION (ডাক্তার সিরিয়াল ও চেম্বার) */}
      <section className="bg-slate-50 py-5 sm:py-6">
        <div className="page-container">
          <div className="relative mb-6 sm:mb-8">
            {/* Centered Title & Badge */}
            <div className="flex flex-col items-center justify-center text-center">
              <div className="mb-1 flex items-center justify-center gap-2">
                <span className="badge border border-emerald-200 bg-emerald-50 !px-2.5 !py-1 text-[0.72rem] font-semibold text-emerald-700">
                  <i className="bi bi-calendar2-check mr-1" />
                  লাইভ চেম্বার শিডিউল
                </span>
              </div>
              <h2 className="mb-0 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
                শীর্ষ বিশেষজ্ঞ ডাক্তারবৃন্দ
              </h2>
            </div>

            {/* Right-aligned Navigation & View All */}
            <div className="mt-3 flex items-center justify-center gap-3 sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2">
              {/* Carousel navigation buttons in header */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={scrollDoctorsLeft}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-all duration-150 hover:border-brand hover:bg-brand hover:text-white"
                  aria-label="Previous specialist"
                >
                  <i className="bi bi-chevron-left" style={{ fontSize: '0.85rem' }} />
                </button>

                <button
                  type="button"
                  onClick={scrollDoctorsRight}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition-all duration-150 hover:border-brand hover:bg-brand hover:text-white"
                  aria-label="Next specialist"
                >
                  <i className="bi bi-chevron-right" style={{ fontSize: '0.85rem' }} />
                </button>
              </div>

              <Link
                href="/doctor"
                className="btn-sm inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-3 py-2 font-bold text-emerald-700 shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50"
              >
                <span>সকল ডাক্তার ({featuredDoctors.length})</span>
                <i className="bi bi-arrow-right" />
              </Link>
            </div>
          </div>

          <div className="relative">
            {loading ? (
              <div className="flex gap-4 overflow-hidden px-1 pb-4 pt-1">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="w-[300px] min-w-[280px] shrink-0">
                    <DoctorCardSkeleton />
                  </div>
                ))}
              </div>
            ) : isMounted ? (
              <Swiper
                modules={[Autoplay]}
                spaceBetween={18}
                slidesPerView={1.15}
                loop={featuredDoctors.length > 4}
                autoplay={{
                  delay: 3500,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: true,
                }}
                breakpoints={{
                  576: { slidesPerView: 2.15, spaceBetween: 16 },
                  768: { slidesPerView: 3.1, spaceBetween: 18 },
                  1200: { slidesPerView: 4, spaceBetween: 20 },
                }}
                onSwiper={(swiper) => setTrendingSwiper(swiper)}
                className="px-1 pb-4 pt-1"
              >
                {featuredDoctors.map((doctor) => (
                  <SwiperSlide key={doctor.id} className="!h-auto">
                    <DoctorCard doctor={doctor} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div
                ref={doctorSliderRef}
                className={`snap-x-row px-1 pb-4 pt-1`}
                style={{ scrollBehavior: 'smooth' }}
              >
                {featuredDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    style={{
                      minWidth: '280px',
                      maxWidth: '310px',
                      width: '300px',
                      flex: '0 0 auto',
                      scrollSnapAlign: 'start',
                    }}
                  >
                    <DoctorCard doctor={doctor} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. EMERGENCY BLOOD DONOR QUICK SEARCH */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f2faf5]/80 via-[#f9fdfa] to-white py-6 sm:py-8" id="blood-donors">
        {/* Decorative subtle medical heart background accents matching reference */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 text-emerald-100/50">
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
            <path d="M100 170s-70-45-70-95a45 45 0 0 1 70-35 45 45 0 0 1 70 35c0 50-70 95-70 95z" stroke="currentColor" strokeWidth="6" strokeDasharray="6 6" />
            <path d="M70 100h20l10-20 15 35 15-25 10 10h20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="pointer-events-none absolute -left-12 -bottom-12 h-56 w-56 text-emerald-100/40">
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
            <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="4" strokeDasharray="4 6" />
            <path d="M100 50v100M50 100h100" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
          </svg>
        </div>

        <div className="page-container relative z-10">
          {/* Section Header */}
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center gap-3">
              <span className="h-px w-10 sm:w-16 bg-emerald-200/80" />
              <div className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50/90 px-3.5 py-1 text-xs font-bold text-red-600 shadow-2xs">
                <i className="bi bi-droplet-fill text-danger text-xs" />
                <span>Blood Donor</span>
              </div>
              <span className="h-px w-10 sm:w-16 bg-emerald-200/80" />
            </div>

            <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Donate Blood, <span className="text-[#f95738]">Save Lives</span>
            </h2>
            <p className="mx-auto mb-6 max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed text-slate-600 font-normal">
              Find blood donors near you and be the reason someone gets a second chance at life.
            </p>

            {/* Blood Group Selection Chips (Centered at top) */}
            <div className="mx-auto flex flex-wrap items-center justify-center gap-2 max-w-xl">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <button
                  key={bg}
                  type="button"
                  className={`min-w-[56px] rounded-xl px-4 py-2 text-sm font-bold transition-all duration-150 ${
                    selectedBloodGroup === bg
                      ? 'bg-red-600 text-white shadow-md scale-105 ring-2 ring-red-400 ring-offset-1'
                      : 'border border-red-200 bg-white text-danger shadow-xs hover:border-red-400 hover:bg-red-50'
                  }`}
                  onClick={() => setSelectedBloodGroup(bg)}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Donor Cards Grid (Pixel-perfect matching reference image) */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(() => {
              // Reference showcase donors matching reference image
              const fallbackDonors = [
                {
                  id: 'ref-1',
                  full_name: 'Jannatul Ferdous',
                  blood_group: 'B+',
                  is_available: true,
                  district_name: 'Dhaka',
                  phone: '01318881234',
                  total_donations: 5,
                  photo: '/assets/images/donors/donor_1.jpg',
                },
                {
                  id: 'ref-2',
                  full_name: 'Farhana Akter Ritu',
                  blood_group: 'AB+',
                  is_available: true,
                  district_name: 'Dhaka',
                  phone: '01617554321',
                  total_donations: 3,
                  photo: '/assets/images/donors/donor_2.jpg',
                },
                {
                  id: 'ref-3',
                  full_name: 'Tanvir Hossain Khan',
                  blood_group: 'B+',
                  is_available: true,
                  district_name: 'Dhaka',
                  phone: '01912445678',
                  total_donations: 7,
                  photo: '/assets/images/donors/donor_3.jpg',
                },
                {
                  id: 'ref-4',
                  full_name: 'Engr. Mahfuzur Rahman',
                  blood_group: 'O+',
                  is_available: true,
                  district_name: 'Dhaka',
                  phone: '01712739876',
                  total_donations: 4,
                  photo: '/assets/images/donors/donor_4.jpg',
                },
              ];

              const filteredApi = bloodDonors.filter((d) => d.blood_group === selectedBloodGroup);
              const fallbackFiltered = fallbackDonors.filter((d) => d.blood_group === selectedBloodGroup);

              let displayList: any[] = [];
              if (filteredApi.length > 0) {
                displayList = filteredApi.slice(0, 4);
              } else if (bloodDonors.length > 0) {
                displayList = bloodDonors.slice(0, 4);
              } else if (fallbackFiltered.length > 0) {
                displayList = fallbackFiltered;
              } else {
                displayList = fallbackDonors;
              }

              // Ensure at least 4 cards are shown for a balanced grid
              if (displayList.length < 4) {
                const existingIds = new Set(displayList.map((d) => String(d.id)));
                for (const fb of fallbackDonors) {
                  if (!existingIds.has(String(fb.id))) {
                    displayList.push(fb);
                    existingIds.add(String(fb.id));
                    if (displayList.length >= 4) break;
                  }
                }
              }

              return displayList.slice(0, 4).map((donor, idx) => {
                const donorPhoto = donor.photo || donor.avatar || `/assets/images/donors/donor_${(idx % 4) + 1}.jpg`;
                const locationName = donor.district?.name || donor.district_name || 'Dhaka';
                const donationCount = donor.total_donations || (idx === 0 ? 5 : idx === 1 ? 3 : idx === 2 ? 7 : 4);
                const isRevealed = Boolean(revealedBloodPhones[donor.id]);

                return (
                  <div
                    key={donor.id}
                    className="group relative flex flex-col justify-between rounded-3xl border border-emerald-100 bg-white p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_12px_28px_-6px_rgba(16,185,129,0.16)]"
                  >
                    <div>
                      {/* Top Portrait Image Frame */}
                      <div className="relative mb-3.5 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-emerald-200/60 bg-emerald-50/40">
                        <img
                          src={donorPhoto}
                          alt={donor.full_name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `/assets/images/donors/donor_${(idx % 4) + 1}.jpg`;
                          }}
                        />

                        {/* Floating Red Blood Group Badge in Top-Right */}
                        <div className="absolute top-2.5 right-2.5 z-10 flex items-center justify-center rounded-xl bg-red-600 px-3 py-1 text-xs sm:text-sm font-black text-white shadow-md">
                          {donor.blood_group}
                        </div>
                      </div>

                      {/* Available Badge Centered Under Photo */}
                      <div className="mb-2.5 flex justify-center">
                        {donor.is_available !== false ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-0.5 text-xs font-bold text-emerald-700 shadow-2xs">
                            <i className="bi bi-check-circle-fill text-[11px] text-emerald-600" />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-500">
                            <i className="bi bi-clock-history text-[11px]" />
                            On Break
                          </span>
                        )}
                      </div>

                      {/* Donor Name */}
                      <h3 className="mb-1 truncate text-center text-base sm:text-[17px] font-bold text-slate-900" title={donor.full_name}>
                        {donor.full_name}
                      </h3>

                      {/* Location */}
                      <p className="mb-1 flex items-center justify-center gap-1 text-xs sm:text-sm font-medium text-slate-500">
                        <i className="bi bi-geo-alt-fill text-slate-400 text-xs" />
                        <span>{locationName}</span>
                      </p>

                      {/* Phone Number */}
                      <p className="mb-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700">
                        <i className="bi bi-telephone-fill text-slate-600 text-[11px]" />
                        <span>{isRevealed ? donor.phone : formatMaskedPhone(donor.phone)}</span>
                      </p>

                      {/* Donation Count Badge */}
                      <div className="mb-4 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50/90 px-3.5 py-1 text-xs font-bold text-red-600 shadow-2xs">
                          <i className="bi bi-droplet-fill text-red-500 text-[11px]" />
                          <span>Donated {donationCount} Times</span>
                        </span>
                      </div>
                    </div>

                    {/* Action Button: Contact */}
                    <div className="pt-1">
                      {isRevealed ? (
                        <a
                          href={`tel:${donor.phone}`}
                          className="flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#0e744e] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#0b5c3e] active:scale-[0.98]"
                        >
                          <i className="bi bi-telephone-fill" />
                          <span>Contact ({donor.phone})</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRevealedBloodPhones((prev) => ({ ...prev, [donor.id]: true }))}
                          className="flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-[#0e744e] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#0b5c3e] active:scale-[0.98]"
                        >
                          <i className="bi bi-telephone-fill" />
                          <span>Contact</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>

          {/* Bottom CTA to View All Donors */}
          <div className="mt-10 text-center">
            <Link
              href={`/eshastho/blood-donors?blood_group=${encodeURIComponent(selectedBloodGroup)}`}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-600/40 bg-white px-8 py-3 text-sm font-bold text-emerald-800 shadow-xs hover:border-emerald-600 hover:bg-emerald-50/80 transition-all active:scale-[0.98]"
            >
              <span>View All Donors</span>
              <i className="bi bi-arrow-right text-emerald-700" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5.5 SMART SOFTWARE SOLUTIONS (READY & CUSTOMIZED SHOWCASE) */}
      <SoftwareShowcaseSection />

      {/* 5.6 PATHOLOGY HOME SAMPLE COLLECTION (INTERACTIVE BOOKING) */}
      <PathologyHomeCollectionSection />

      {/* 5.7 TUTORS STRIP */}
      <ServiceStripSection
        id="tutors"
        icon="school"
        title="Find the Right Tutor for Your Future"
        subtitle="Connect with qualified tutors to make learning easier, smarter and more effective."
        seeAllUrl="/esheba/tuitions"
        bg="slate"
        fallbackIcon="school"
        centerHeader={true}
        cards={tutors.slice(0, 10).map((t: any) => ({
          id: t.id,
          image: t.image_url || t.image || null,
          title: t.name || 'শিক্ষক',
          subtitle: t.qualification || undefined,
          meta: [t.class_levels ? String(t.class_levels) : null, t.medium ? `মাধ্যম: ${t.medium}` : null].filter(Boolean) as string[],
          badge: 'Available',
        }))}
      />

      {/* 5.8 SECURITY GUARD PACKAGES STRIP */}
      <ServiceStripSection
        id="security-guards"
        icon="shield_person"
        title="Security Guard Service"
        subtitle="সর্বোচ্চ নিরাপত্তা নিশ্চিত করুন"
        seeAllUrl="/eshurokkha/guards"
        bg="white"
        fallbackIcon="shield_person"
        cards={guardPackages.slice(0, 10).map((p: any) => ({
          id: p.id,
          image: p.image || null,
          title: p.name,
          subtitle: p.description || undefined,
          price: p.starts_from_price ? `৳ ${Number(p.starts_from_price).toLocaleString('en-US')} থেকে শুরু` : undefined,
        }))}
      />

      {/* 5.9 CAREGIVERS STRIP */}
      <ServiceStripSection
        id="caregivers"
        icon="elderly"
        title="Care That You Can Trust"
        subtitle="Find reliable and compassionate caregivers to support your loved ones with comfort, dignity and care."
        seeAllUrl="/eshastho/caregivers"
        bg="slate"
        fallbackIcon="medical_services"
        centerHeader={true}
        cards={caregivers.slice(0, 10).map((g: any) => ({
          id: g.id,
          image: g.image_url || null,
          title: g.name,
          subtitle: g.designation || undefined,
          meta: [g.district ? `জেলা: ${g.district?.name || g.district}` : null, g.experience_years ? `অভিজ্ঞতা: ${g.experience_years} বছর` : null].filter(Boolean) as string[],
          badge: 'Available',
        }))}
      />

      {/* 5.10 EVENT BOY PACKAGES STRIP */}
      <ServiceStripSection
        id="event-boys"
        icon="celebration"
        title="ইভেন্ট বয় সার্ভিস"
        subtitle="বিয়েতাদর, ক্যাটারিং ও ইভেন্টের জন্য দক্ষ সহায়ক"
        seeAllUrl="/esheba/event-boy"
        bg="white"
        fallbackIcon="celebration"
        cards={eventBoys.slice(0, 10).map((p: any) => ({
          id: p.id,
          image: p.image || null,
          title: p.name,
          subtitle: p.description || undefined,
          price: p.starts_from_price ? `৳ ${Number(p.starts_from_price).toLocaleString('en-US')} থেকে শুরু` : undefined,
        }))}
      />

      {/* 6. HOSPITALS & DIAGNOSTIC DIRECTORY PREVIEW (STACKED VERTICALLY) */}
      <section className="bg-slate-50 py-5 sm:py-6">
        <div className="page-container">
          {/* Top Block: Hospitals */}
          {(() => {
            const displayedHospitals = hospitals && hospitals.length > 0
              ? (hospitals.length < 4 ? [...hospitals, ...FALLBACK_HOSPITALS.slice(hospitals.length, 4)] : hospitals.slice(0, 4))
              : FALLBACK_HOSPITALS;

            return (
              <div className="mb-14 sm:mb-16">
                <div className="mb-8 text-center">
                  <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-2xs">
                    <i className="bi bi-hospital text-emerald-600"></i>
                    <span>Hospitals</span>
                  </div>
                  <h3 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                    Find the Best <span className="text-[#059669]">Hospitals</span> Near You
                  </h3>
                  <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    Quality healthcare, always within your reach — with Sohojogi
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {displayedHospitals.map((hosp: any, idx: number) => {
                    const defaultImg = DEFAULT_HOSPITAL_IMAGES[idx % DEFAULT_HOSPITAL_IMAGES.length];
                    const imgSrc = hosp.image || hosp.logo || defaultImg;
                    const rating = hosp.rating || (4.6 + (idx % 3) * 0.1).toFixed(1);
                    const reviewsCount = hosp.reviews_count || (250 + idx * 70);

                    const defaultTags = [
                      { icon: '🩺', label: 'General' },
                      { icon: '🧪', label: 'Pathology' },
                      { icon: '🛏️', label: '24/7' },
                    ];
                    const tags = hosp.facilities && hosp.facilities.length > 0
                      ? hosp.facilities.slice(0, 3).map((f: string, i: number) => ({
                          icon: i === 0 ? '🩺' : i === 1 ? '🧪' : '🛏️',
                          label: f
                        }))
                      : defaultTags;

                    return (
                      <div key={hosp.id || idx} className="h-full">
                        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                          {/* Top Building Image */}
                          <div className="relative h-44 w-full overflow-hidden bg-slate-100 sm:h-48">
                            <img
                              src={imgSrc}
                              alt={hosp.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = defaultImg;
                              }}
                            />
                            {/* NO VERIFIED BADGE as requested */}
                            <div className="absolute right-2.5 top-2.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-red-600 shadow-xs backdrop-blur-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></span>
                                ২৪/৭ জরুরী
                              </span>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="flex grow flex-col justify-between p-4 sm:p-5">
                            <div>
                              {/* Hospital Name */}
                              <h4 className="mb-1.5 truncate text-base font-extrabold text-slate-900 transition-colors group-hover:text-emerald-700" title={hosp.name}>
                                <Link href={`/eshastho/hospitals/${hosp.slug}`} className="text-slate-900 no-underline hover:text-emerald-700">
                                  {hosp.name}
                                </Link>
                              </h4>

                              {/* Location */}
                              <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-500">
                                <i className="bi bi-geo-alt-fill shrink-0 text-red-500"></i>
                                <span className="truncate">{hosp.address || 'ঢাকা'}</span>
                              </div>

                              {/* Rating & Reviews */}
                              <div className="mb-3 flex items-center gap-1.5 text-xs">
                                <span className="flex items-center gap-1 font-bold text-amber-500">
                                  <i className="bi bi-star-fill text-[11px]"></i>
                                  {rating}
                                </span>
                                <span className="text-slate-400">({reviewsCount}+ Reviews)</span>
                              </div>

                              {/* Feature Tags */}
                              <div className="mb-4 flex flex-wrap gap-1.5">
                                {tags.map((t: any, tIdx: number) => (
                                  <span
                                    key={tIdx}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
                                  >
                                    <span>{t.icon}</span>
                                    <span className="truncate max-w-[95px]">{t.label}</span>
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Action Button */}
                            <Link
                              href={`/eshastho/hospitals/${hosp.slug}#doctors`}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#15803d]"
                            >
                              <i className="bi bi-calendar2-check"></i>
                              <span>Book Appointment →</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* View All Button */}
                <div className="mt-8 flex justify-center">
                  <Link
                    href="/eshastho/hospitals"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-white px-6 py-2.5 text-sm font-bold text-emerald-800 shadow-2xs transition hover:bg-emerald-50"
                  >
                    <span>View All Hospitals</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            );
          })()}

          <hr className="my-10 border-slate-200" />

          {/* Bottom Block: Diagnostics */}
          {(() => {
            const displayedDiagnostics = diagnostics && diagnostics.length > 0
              ? (diagnostics.length < 4 ? [...diagnostics, ...FALLBACK_DIAGNOSTICS.slice(diagnostics.length, 4)] : diagnostics.slice(0, 4))
              : FALLBACK_DIAGNOSTICS;

            return (
              <div>
                <div className="mb-8 text-center">
                  <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-bold text-sky-800 shadow-2xs">
                    <i className="bi bi-microscope text-sky-600"></i>
                    <span>Diagnostic Center</span>
                  </div>
                  <h3 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                    Find Diagnostic Centers <span className="text-sky-600">Near You</span>
                  </h3>
                  <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    Discover trusted diagnostic centers for laboratory tests, medical investigations and healthcare services.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {displayedDiagnostics.map((diag: any, idx: number) => {
                    const defaultImg = DEFAULT_DIAGNOSTIC_IMAGES[idx % DEFAULT_DIAGNOSTIC_IMAGES.length];
                    const imgSrc = diag.image || diag.logo || defaultImg;
                    const rating = diag.rating || (4.7 + (idx % 3) * 0.1).toFixed(1);
                    const reviewsCount = diag.reviews_count || (220 + idx * 60);

                    const defaultTags = [
                      { icon: '🔬', label: 'Digital Lab' },
                      { icon: '🧪', label: 'Blood Test' },
                      { icon: '🩻', label: 'X-Ray & USG' },
                    ];
                    const tags = diag.services && diag.services.length > 0
                      ? diag.services.slice(0, 3).map((s: string, i: number) => ({
                          icon: i === 0 ? '🔬' : i === 1 ? '🧪' : '🩻',
                          label: s
                        }))
                      : defaultTags;

                    return (
                      <div key={diag.id || idx} className="h-full">
                        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                          {/* Top Center Image */}
                          <div className="relative h-44 w-full overflow-hidden bg-slate-100 sm:h-48">
                            <img
                              src={imgSrc}
                              alt={diag.name}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = defaultImg;
                              }}
                            />
                            {/* NO VERIFIED BADGE as requested */}
                            <div className="absolute right-2.5 top-2.5">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-emerald-700 shadow-xs backdrop-blur-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                খোলা আছে
                              </span>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="flex grow flex-col justify-between p-4 sm:p-5">
                            <div>
                              {/* Center Name */}
                              <h4 className="mb-1.5 truncate text-base font-extrabold text-slate-900 transition-colors group-hover:text-sky-700" title={diag.name}>
                                <Link href={`/eshastho/diagnostic-centers/${diag.slug}`} className="text-slate-900 no-underline hover:text-sky-700">
                                  {diag.name}
                                </Link>
                              </h4>

                              {/* Location */}
                              <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-500">
                                <i className="bi bi-geo-alt-fill shrink-0 text-red-500"></i>
                                <span className="truncate">{diag.address || 'ধানমন্ডি, ঢাকা'}</span>
                              </div>

                              {/* Rating & Reviews */}
                              <div className="mb-3 flex items-center gap-1.5 text-xs">
                                <span className="flex items-center gap-1 font-bold text-amber-500">
                                  <i className="bi bi-star-fill text-[11px]"></i>
                                  {rating}
                                </span>
                                <span className="text-slate-400">({reviewsCount}+ Reviews)</span>
                              </div>

                              {/* Feature Tags */}
                              <div className="mb-4 flex flex-wrap gap-1.5">
                                {tags.map((t: any, tIdx: number) => (
                                  <span
                                    key={tIdx}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700"
                                  >
                                    <span>{t.icon}</span>
                                    <span className="truncate max-w-[95px]">{t.label}</span>
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Action Button */}
                            <Link
                              href={`/eshastho/diagnostic-centers/${diag.slug}#doctors`}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#15803d]"
                            >
                              <i className="bi bi-card-checklist"></i>
                              <span>View Tests & Book →</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* View All Button */}
                <div className="mt-8 flex justify-center">
                  <Link
                    href="/eshastho/diagnostic-centers"
                    className="inline-flex items-center gap-2 rounded-full border border-sky-600/30 bg-white px-6 py-2.5 text-sm font-bold text-sky-800 shadow-2xs transition hover:bg-sky-50"
                  >
                    <span>View All Diagnostic Centers</span>
                    <i className="bi bi-arrow-right"></i>
                  </Link>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 6.5 HEALTH CARD SECTION */}
      <section className="bg-white py-5 sm:py-6" id="health-card">
        <div className="page-container">
          <div className="mb-8 text-center">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
              <i className="bi bi-credit-card-2-front"></i>
              <span>Health Card</span>
            </div>
            <h2 className="mb-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Your Health, Your Benefits
            </h2>
            <p className="mx-auto mb-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Enjoy exclusive healthcare discounts and affordable diagnostic services with your Sohojogi Health Card.
            </p>
            <div className="flex justify-center">
              <Link
                href="/eshastho/health-card"
                className="btn-sm inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 font-bold text-emerald-700 transition hover:bg-emerald-100"
              >
                <span>হেলথ কার্ড আবেদন ও বিস্তারিত</span>
                <i className="bi bi-arrow-right text-xs" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100 p-6 shadow-sm sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h3 className="mb-2 text-xl font-bold text-emerald-950 sm:text-2xl">
                  সহযোগী হেলথ কার্ড মেম্বারশিপ
                </h3>
                <p className="mb-4 text-sm text-slate-700 sm:text-base">
                  দেশজুড়ে পার্টনার হাসপাতাল ও ডায়াগনস্টিক সেন্টারে আকর্ষনীয় ছাড় এবং অগ্রাধিকার সিরিয়াল সুবিধা গ্রহণ করুন।
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/eshastho/health-card?tab=apply"
                    className="btn rounded-xl bg-emerald-700 px-5 py-2.5 font-bold text-white shadow-sm hover:bg-emerald-800"
                  >
                    <i className="bi bi-card-checklist mr-2" />
                    কার্ডের জন্য আবেদন করুন
                  </Link>
                  <Link
                    href="/eshastho/health-card"
                    className="btn rounded-xl border border-emerald-300 bg-white px-5 py-2.5 font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
                  >
                    সুবিধাসমূহ জানুন
                  </Link>
                </div>
              </div>
              <div className="flex justify-center lg:col-span-4">
                <div className="w-full max-w-[320px] rounded-2xl p-5 text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #14532D 0%, #16a34a 100%)' }}>
                  <div className="mb-4 flex items-center justify-between">
                    <img src="/assets/images/logo.jpg" alt="Sohojogi" className="h-8 w-auto rounded-lg bg-white p-0.5" />
                    <i className="bi bi-credit-card-2-front text-2xl" />
                  </div>
                  <div className="text-xs uppercase tracking-wider text-emerald-200">Sohojogi Health Card</div>
                  <div className="mt-1 font-mono text-base font-bold tracking-widest">**** **** **** 8820</div>
                  <div className="mt-4 flex items-center justify-between text-xs text-emerald-100">
                    <span>Priority Healthcare</span>
                    <span>1 Year Validity</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY SOHOJOGI (THE 4 PILLARS OF TRUST) */}
      <section className="bg-white py-5 sm:py-6">
        <div className="page-container py-2 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 shadow-sm">
            <span className="text-xs font-bold tracking-wider text-emerald-600 uppercase">Smart Healthcare</span>
          </div>
          <h2 className="mb-2 font-extrabold tracking-tight text-slate-900" style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
            সহযোগী কেন আপনার আস্থার ঠিকানা
          </h2>
          <p className="mx-auto mb-8 text-slate-500 sm:mb-12" style={{ maxWidth: '600px', fontSize: '0.95rem' }}>
            সাধারণ রোগ নির্ণয় থেকে শুরু করে জটিল চিকিৎসার পরামর্শ — প্রতিটি সেবায় আমরা নিশ্চিত করি স্বচ্ছতা, গতি ও মান।
          </p>

          <div className="grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: 'patch-check-fill', tone: 'bg-emerald-50 text-emerald-600', title: '১০০% ভেরিফাইড ডাক্তার', text: 'প্রতিটি ডাক্তারের বিএমডিসি সনদ যাচাই করে প্রোফাইল অনুমোদন করা হয়। কোনো প্রকার ভুয়া তথ্যের সুযোগ নেই।' },
              { icon: 'ticket-perforated-fill', tone: 'bg-sky-50 text-primary', title: 'স্মার্ট স্লট বুকিং', text: 'প্রতিটি চেম্বারের খালি স্লট সরাসরি দেখে তাৎক্ষণিক পছন্দের সিরিয়াল নিশ্চিত করতে পারবেন।' },
              { icon: 'credit-card-2-front-fill', tone: 'bg-amber-50 text-amber-500', title: 'হেলথ কার্ডে ৩৫% ছাড়', text: 'শীর্ষ ডায়াগনস্টিক সেন্টারে যেকোনো ল্যাব টেস্ট ও প্যাথলজিক্যাল পরীক্ষায় সর্বোচ্চ ডিসকাউন্ট উপভোগ করুন।' },
              { icon: 'heart-pulse-fill', tone: 'bg-red-50 text-danger', title: 'জরুরী স্বাস্থ্য সহায়তা', text: 'ব্লাড ব্যাংক ডিরেক্টরি, ভেরিফাইড রক্তদাতা ও ২৪/৭ টেলিমেডিসিন হেল্পলাইন সর্বদা আপনার সেবায় প্রস্তুত।' },
            ].map((pillar, idx) => (
              <div key={idx} className="h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm hover-elevate">
                <div className={`mb-4 inline-flex rounded-xl p-3 text-3xl ${pillar.tone}`}>
                  <i className={`bi bi-${pillar.icon}`} />
                </div>
                <h5 className="mb-2 text-[1.1rem] font-bold text-slate-900">{pillar.title}</h5>
                <p className="mb-0 text-xs leading-relaxed text-slate-500">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DOCTOR ONBOARDING BANNER (ডাক্তারদের জন্য ডিজিটাল চেম্বার আহ্বান) */}
      <section className="bg-slate-50 py-5 sm:py-6">
        <div className="page-container">
          <div
            className="relative overflow-hidden rounded-2xl p-6 text-white shadow-sm sm:p-10"
            style={{
              background: 'linear-gradient(135deg, #14532D 0%, #064e3b 50%, #022c22 100%)',
            }}
          >
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="mb-4 inline-flex items-center rounded-full bg-white px-3 py-1.5 text-[0.78rem] font-bold text-emerald-700">
                  <i className="bi bi-star-fill mr-1 text-warning" />
                  ডাক্তার ও স্বাস্থ্য পেশাজীবীদের জন্য
                </span>
                <h2 className="mb-2 font-extrabold tracking-tight text-white" style={{ fontSize: 'clamp(1.4rem, 3.2vw, 2.4rem)' }}>
                  আপনার চেম্বারকে যুক্ত করুন সহযোগী স্মার্ট প্ল্যাটফর্মে
                </h2>
                <p className="mb-0 leading-relaxed text-emerald-50/80" style={{ fontSize: '1.02rem', maxWidth: '620px' }}>
                  ডিজিটাল প্রেসক্রিপশন, অনলাইন সিরিয়াল ম্যানেজমেন্ট, রোগী তালিকা ও চেম্বার স্লট নিয়ন্ত্রণ করুন একটিমাত্র সুরক্ষিত ড্যাশবোর্ড থেকে।
                </p>
              </div>
              <div className="lg:col-span-4">
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
                  <Link
                    href="/doctor-register"
                    className="btn w-full rounded-xl bg-warning px-4 py-2.5 text-[0.95rem] font-bold text-slate-900 shadow-sm hover:brightness-105 sm:w-auto"
                  >
                    <i className="bi bi-person-plus-fill mr-1" /> ডাক্তার হিসেবে যোগ দিন
                  </Link>
                  <Link
                    href="/doctor-login"
                    className="btn w-full rounded-xl border-white/70 bg-transparent px-4 py-2.5 text-[0.95rem] font-semibold text-white hover:bg-white/10 sm:w-auto"
                  >
                    <i className="bi bi-box-arrow-in-right mr-1" /> ডাক্তার পোর্টাল লগইন
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. SUB-SERVICE POPUP MODAL (EXACT SPEC FROM IMAGE 2) */}
      <Modal open={!!selectedCategoryModal} onClose={() => setSelectedCategoryModal(null)} size="sm" className="rounded-t-3xl sm:rounded-3xl">
        {selectedCategoryModal && (
          <div className="p-5 sm:p-6">
            {/* Modal Header */}
            <div className="mb-3 flex items-center justify-between pt-1">
              <div className="flex items-center">
                <span
                  className="mr-2.5 inline-block"
                  style={{
                    width: '4px',
                    height: '22px',
                    backgroundColor: '#16a34a',
                    borderRadius: '4px',
                  }}
                />
                <Link
                  href={`/services/${encodeURIComponent(selectedCategoryModal.id)}`}
                  onClick={() => setSelectedCategoryModal(null)}
                  className="m-0 text-xl font-bold text-slate-900 transition-colors hover:text-emerald-700"
                >
                  {selectedCategoryModal.title}
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                aria-label="Close"
                className="icon-btn !h-8 !w-8"
              >
                <span className="material-symbols-rounded" style={{ fontSize: 18 }}>close</span>
              </button>
            </div>

            {/* Modal Body: 3x3 Grid of Subservices */}
            <div className="grid grid-cols-3 gap-2.5 pb-1">
              {selectedCategoryModal.services.map((sub) => (
                <Link
                  key={sub.name}
                  href={sub.url}
                  onClick={() => setSelectedCategoryModal(null)}
                  className="flex flex-col items-center gap-2 rounded-xl border border-orange-300 bg-white p-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500 hover:bg-orange-50/30 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-lg text-emerald-600">
                    {sub.iconType === 'fa' ? (
                      <i className={`fa-solid fa-${sub.icon}`} />
                    ) : sub.iconType === 'bi' ? (
                      <i className={`bi bi-${sub.icon}`} />
                    ) : (
                      <span className="material-symbols-rounded">{sub.icon}</span>
                    )}
                  </div>
                  <span className="block text-[0.78rem] leading-tight font-bold text-slate-900 sm:text-[0.8rem]">
                    {sub.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
