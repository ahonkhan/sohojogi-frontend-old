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
    bnSubtitle: 'à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯ à¦¸à§‡à¦¬à¦¾',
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
    bnSubtitle: 'à¦¹à§‹à¦® à¦¸à¦¾à¦°à§à¦­à¦¿à¦¸',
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
    bnSubtitle: 'à¦Ÿà§‡à¦• à¦¸à§‡à¦¬à¦¾',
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
    bnSubtitle: 'à¦¨à¦¿à¦°à¦¾à¦ªà¦¤à§à¦¤à¦¾ à¦¸à§‡à¦¬à¦¾',
    mainIcon: 'shield',
    services: [
      { name: 'CCTV Installation', icon: 'video', iconType: 'fa', url: '/eshurokkha/cctv' },
      { name: 'Security Guard Service', icon: 'user-shield', iconType: 'fa', url: '/eshurokkha/guards' },
    ],
  },
  {
    id: 'Career',
    title: 'Career',
    bnSubtitle: 'à¦šà¦¾à¦•à¦°à¦¿ à¦“ à¦Ÿà§à¦°à§‡à¦¨à¦¿à¦‚',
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
    bnSubtitle: 'à¦¬à¦¿à¦¬à¦¾à¦¹ à¦¸à§‡à¦¬à¦¾',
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
      ? doc.specializations.map((s: any) => s.bn_name ? `${s.name} â€” ${s.bn_name}` : s.name).join(', ')
      : (doc?.department ? `${doc.department} â€” à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž` : 'Gynecology & Obstetrics â€” à¦¸à§à¦¤à§à¦°à§€à¦°à§‹à¦— à¦“ à¦ªà§à¦°à¦¸à§‚à¦¤à¦¿ à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž');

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
              {item.designation || 'à¦¬à¦¿à¦¶à§‡à¦·à¦¾à¦¯à¦¼à¦¿à¦¤ à¦¸à§‡à¦¬à¦¾'}
            </div>

            {/* Category / Subtitle */}
            <div
              className="mb-3 truncate text-[0.82rem] leading-snug text-slate-500"
              title={item.category}
            >
              {item.category || 'à¦¸à§‹à¦¸à¦¾à¦‡à¦Ÿà¦¿ à¦“ à¦œà¦¨à¦•à¦²à§à¦¯à¦¾à¦£à¦®à§‚à¦²à¦• à¦¸à§‡à¦¬à¦¾'}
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
                  âœ“
                </span>
                <span className="font-bold" style={{ color: '#14532D', fontSize: '0.82rem' }}>
                  à¦¸à¦¬ à¦¸à§‡à¦¬à¦¾ à¦à¦• à¦ªà§à¦²à¦¾à¦Ÿà¦«à¦°à§à¦®à§‡
                </span>
              </div>

              {/* Main Headline (Smaller, 1-Line, Desher Sera Smart Platform) */}
              <h1
                className="mb-2.5 font-extrabold tracking-tight text-slate-900"
                style={{ fontSize: 'clamp(1.45rem, 2.45vw, 2.15rem)', lineHeight: 1.22 }}
              >
                à¦¦à§‡à¦¶à§‡à¦° à¦¸à§‡à¦°à¦¾ à¦¸à§à¦®à¦¾à¦°à§à¦Ÿ <span style={{ color: '#16a34a' }}>à¦ªà§à¦²à§à¦¯à¦¾à¦Ÿà¦«à¦°à§à¦®</span>
              </h1>

              <p
                className="mb-4 text-slate-600 text-sm sm:text-[0.95rem] leading-relaxed max-w-[580px]"
              >
                à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°, à¦¬à§à¦²à¦¾à¦¡ à¦¡à§‹à¦¨à¦¾à¦°, à¦…à§à¦¯à¦¾à¦®à§à¦¬à§à¦²à§‡à¦¨à§à¦¸, à¦¹à§‹à¦® à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿, à¦Ÿà¦¿à¦‰à¦Ÿà¦° à¦¸à¦¹ à¦…à¦œà¦¸à§à¦° à¦¸à§‡à¦¬à¦¾ à¦à¦•à¦¦à¦® à¦¹à¦¾à¦¤à§‡à¦° à¦®à§à¦ à§‹à¦¯à¦¼à¥¤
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
                          ? 'à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à§‡à¦° à¦¨à¦¾à¦®, à¦¸à§à¦ªà§‡à¦¶à¦¾à¦²à¦¿à¦Ÿà¦¿ à¦¬à¦¾ à¦šà§‡à¦®à§à¦¬à¦¾à¦°...'
                          : searchTab === 'donor'
                            ? 'à¦°à¦•à§à¦¤à§‡à¦° à¦—à§à¦°à§à¦ª (à¦¯à§‡à¦®à¦¨: O+, A+, B+) à¦¬à¦¾ à¦à¦²à¦¾à¦•à¦¾...'
                            : searchTab === 'home-collection'
                              ? 'à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿ à¦Ÿà§‡à¦¸à§à¦Ÿà§‡à¦° à¦¨à¦¾à¦® à¦¯à§‡à¦®à¦¨ RBS, CBC, Lipid Profile...'
                              : searchTab === 'caregiver'
                                ? 'à¦•à§‡à¦¯à¦¼à¦¾à¦°à¦—à¦¿à¦­à¦¾à¦° à¦¬à¦¾ à¦¨à¦¾à¦°à§à¦¸à¦¿à¦‚ à¦¸à§‡à¦¬à¦¾ à¦–à§à¦à¦œà§à¦¨...'
                                : searchTab === 'tutor'
                                  ? 'à¦¶à§à¦°à§‡à¦£à§€, à¦¬à¦¿à¦·à¦¯à¦¼ à¦¬à¦¾ à¦à¦²à¦¾à¦•à¦¾ à¦¦à¦¿à¦¯à¦¼à§‡ à¦Ÿà¦¿à¦‰à¦Ÿà¦° à¦–à§à¦à¦œà§à¦¨...'
                                  : 'à¦¸à¦¾à¦°à§à¦š à¦•à¦°à§à¦¨ à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°, à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾, à¦•à§‡à¦¯à¦¼à¦¾à¦°à¦—à¦¿à¦­à¦¾à¦°...'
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

      {/* 4. TRENDING SPECIALISTS SECTION (à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° à¦¸à¦¿à¦°à¦¿à¦¯à¦¼à¦¾à¦² à¦“ à¦šà§‡à¦®à§à¦¬à¦¾à¦°) */}
      <section className="bg-slate-50 py-5 sm:py-6">
        <div className="page-container">
          <div className="relative mb-6 sm:mb-8">
            {/* Centered Title & Badge */}
            <div className="flex flex-col items-center justify-center text-center">
              <div className="mb-1 flex items-center justify-center gap-2">
                <span className="badge border border-emerald-200 bg-emerald-50 !px-2.5 !py-1 text-[0.72rem] font-semibold text-emerald-700">
                  <i className="bi bi-calendar2-check mr-1" />
                  à¦²à¦¾à¦‡à¦­ à¦šà§‡à¦®à§à¦¬à¦¾à¦° à¦¶à¦¿à¦¡à¦¿à¦‰à¦²
                </span>
              </div>
              <h2 className="mb-0 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
                à¦¶à§€à¦°à§à¦· à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à¦¬à§ƒà¦¨à§à¦¦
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
                <span>à¦¸à¦•à¦² à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° ({featuredDoctors.length})</span>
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

}
"use client";

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import DoctorCard from '@/components/DoctorCard';
import BloodDonorCard from '@/components/cards/BloodDonorCard';
import CaregiverCard from '@/components/cards/CaregiverCard';
import HospitalCard from '@/components/cards/HospitalCard';
import DiagnosticCard from '@/components/cards/DiagnosticCard';
import { DoctorCardSkeleton } from '@/components/common/Skeleton';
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
    bnSubtitle: 'à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯ à¦¸à§‡à¦¬à¦¾',
    mainIcon: 'ecg_heart',
    services: [
      { name: 'Doctor Appointment', icon: 'user-doctor', iconType: 'fa', url: '/doctor' },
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
    bnSubtitle: 'à¦¹à§‹à¦® à¦¸à¦¾à¦°à§à¦­à¦¿à¦¸',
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
    bnSubtitle: 'à¦Ÿà§‡à¦• à¦¸à§‡à¦¬à¦¾',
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
    bnSubtitle: 'à¦¨à¦¿à¦°à¦¾à¦ªà¦¤à§à¦¤à¦¾ à¦¸à§‡à¦¬à¦¾',
    mainIcon: 'shield',
    services: [
      { name: 'CCTV Installation', icon: 'video', iconType: 'fa', url: '/eshurokkha/cctv' },
      { name: 'Security Guard Service', icon: 'user-shield', iconType: 'fa', url: '/eshurokkha/guards' },
    ],
  },
  {
    id: 'Career',
    title: 'Career',
    bnSubtitle: 'à¦šà¦¾à¦•à¦°à¦¿ à¦“ à¦Ÿà§à¦°à§‡à¦¨à¦¿à¦‚',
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
    bnSubtitle: 'à¦¬à¦¿à¦¬à¦¾à¦¹ à¦¸à§‡à¦¬à¦¾',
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
  '/assets/images/hospital-1.jpg',
  '/assets/images/hospital-2.jpg',
  '/assets/images/hospital-3.jpg',
];

const DEFAULT_DIAGNOSTIC_IMAGES = [
  '/assets/images/diagnostic-1.jpg',
  '/assets/images/diagnostic-2.jpg',
  '/assets/images/diagnostic-3.jpg',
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
  const [categorySwiper, setCategorySwiper] = useState<SwiperType | null>(null);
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
          bloodDonorApi.getAll({ page: 1, per_page: 50 }),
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
    categorySwiper?.slidePrev();
  };

  const scrollCategoryRight = () => {
    categorySwiper?.slideNext();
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
      ? doc.specializations.map((s: any) => s.bn_name ? `${s.name} â€” ${s.bn_name}` : s.name).join(', ')
      : (doc?.department ? `${doc.department} â€” à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž` : 'Gynecology & Obstetrics â€” à¦¸à§à¦¤à§à¦°à§€à¦°à§‹à¦— à¦“ à¦ªà§à¦°à¦¸à§‚à¦¤à¦¿ à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž');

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
    const badgeColor = item.badge_color || '#0F6B4A';
    const initials = getInitials(item.name || '');

    return (
      <div className="p-3.5 sm:p-5">
        {/* Top: Title & Service Badge */}
        <div className="mb-3 flex items-center justify-between gap-2.5 border-b border-slate-100 pb-2">
          <h4
            className="truncate text-base sm:text-[1.2rem] font-extrabold tracking-tight text-navy"
            title={item.name}
          >
            {item.name}
          </h4>
          <span
            className="shrink-0 rounded-full border px-2.5 py-0.5 text-[0.72rem] sm:text-[0.76rem] font-bold tracking-[0.2px]"
            style={{
              color: badgeColor,
              backgroundColor: `${badgeColor}14`,
              borderColor: `${badgeColor}30`,
            }}
          >
            {badgeText}
          </span>
        </div>

        {/* Card Body: Left Photo & Right Details (compact horizontal layout on mobile too) */}
        <div className="flex flex-row items-center gap-3.5 sm:gap-5">
          {/* Left: Photo Container */}
          <div className="relative shrink-0">
            <div className="relative flex h-[126px] w-[100px] sm:h-[185px] sm:w-[150px] items-center justify-center overflow-hidden rounded-xl border border-emerald-900/10 bg-[#F2F9F6] shadow-xs">
              {/* Fallback Doctor / Service Identity Block */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-2 sm:p-3 text-center">
                <div className="mb-1.5 sm:mb-2 flex h-10 w-10 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-[#0F6B4A]/12 text-base sm:text-xl font-black tracking-wider text-[#0F6B4A]">
                  {initials}
                </div>
                <div className="text-[0.68rem] sm:text-[0.75rem] font-bold text-[#0F6B4A]">
                  <i className={`bi ${item.service_type === 'doctor' ? 'bi-heart-pulse-fill' : item.service_type === 'blood_donor' ? 'bi-droplet-fill' : 'bi-shield-check'} mr-1`} />
                  {item.badge_text || 'Specialist'}
                </div>
              </div>

              {/* Real Photo if available */}
              {resolvedImage && (
                <img
                  src={resolvedImage}
                  alt={item.name || ''}
                  className="relative z-10 h-full w-full object-cover transition-opacity duration-300"
                  onError={(e: any) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
          </div>

          {/* Right: Info & Details */}
          <div className="min-w-0 flex-1 text-left">
            {/* Primary Tagline in Brand Green */}
            <div className="mb-0.5 sm:mb-1 truncate text-sm sm:text-[0.95rem] font-bold text-[#0F6B4A]">
              {item.designation || 'à¦¬à¦¿à¦¶à§‡à¦·à¦¾à¦¯à¦¼à¦¿à¦¤ à¦¸à§‡à¦¬à¦¾'}
            </div>

            {/* Category / Subtitle */}
            <div
              className="mb-2 sm:mb-3 truncate text-[0.76rem] sm:text-[0.82rem] leading-snug text-bodytext"
              title={item.category}
            >
              {item.category || 'à¦¸à§‹à¦¸à¦¾à¦‡à¦Ÿà¦¿ à¦“ à¦œà¦¨à¦•à¦²à§à¦¯à¦¾à¦£à¦®à§‚à¦²à¦• à¦¸à§‡à¦¬à¦¾'}
            </div>

            {/* Meta Rows with Icons */}
            <div className="mb-2.5 sm:mb-3.5 flex flex-col gap-1 sm:gap-1.5 text-[11px] sm:text-[0.84rem]">
              {/* 1. Meta 1 */}
              <div className="flex items-center justify-start gap-1.5 sm:gap-2">
                <i className={`bi ${item.meta_1_icon || 'bi-star-fill'} shrink-0 text-[#F26D0D]`} style={{ fontSize: '0.84rem' }} />
                <span className="truncate text-bodytext">{item.meta_1_text || 'Verified Member'}</span>
              </div>

              {/* 2. Meta 2 */}
              <div className="flex items-center justify-start gap-1.5 sm:gap-2">
                <i className={`bi ${item.meta_2_icon || 'bi-hospital'} shrink-0 text-[#0F6B4A]`} style={{ fontSize: '0.84rem' }} />
                <span className="truncate text-bodytext" title={item.meta_2_text}>
                  {item.meta_2_text || 'Available on Sohojogi'}
                </span>
              </div>

              {/* 3. Meta 3 */}
              <div className="flex items-center justify-start gap-1.5 sm:gap-2">
                <i className={`bi ${item.meta_3_icon || 'bi-geo-alt-fill'} shrink-0 text-[#0F6B4A]`} style={{ fontSize: '0.84rem' }} />
                <span className="truncate text-bodytext">{item.meta_3_text || 'Bangladesh'}</span>
              </div>
            </div>

            {/* Action Button */}
            <Link
              href={item.action_url || '#'}
              className="btn w-full rounded-xl bg-[#0F6B4A] py-2 sm:py-2.5 text-xs sm:text-[0.92rem] font-bold text-white transition-colors hover:bg-[#0B4F37] active:scale-[0.98]"
            >
              {item.action_text || 'View Profile'}
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="overflow-x-clip bg-white">
      {/* 1. HERO SECTION (EDITORIAL SPLIT + 2D PANORAMIC BACKDROP + DOUBLE-BEZEL SPOTLIGHT) */}
      <section
        id="home"
        className="relative overflow-hidden bg-[#F7FBF9] pt-10 pb-20 lg:pt-16 lg:pb-28"
      >
        {/* 2D Bangladeshi Community & Healthcare Landscape Backdrop */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <img
            src="/assets/images/hero-bg-2d.png"
            alt=""
            className="h-full w-full object-cover object-bottom opacity-45 sm:opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/25 to-transparent lg:w-3/4" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Typography + Unified Command Search */}
            <div className="space-y-6 lg:col-span-6">
              {/* Editorial Eyebrow Badge */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E5EFEA] bg-white pl-2 pr-4 py-1.5 shadow-[0_6px_20px_-4px_rgba(11,53,39,0.1)]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F6B4A] text-white text-xs font-bold">
                  âœ“
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#0B3527]">à¦¸à¦¬ à¦¸à§‡à¦¬à¦¾ à¦à¦• à¦ªà§à¦²à¦¾à¦Ÿà¦«à¦°à§à¦®à§‡</span>
              </div>

              {/* Display Headline */}
              <h1 className="text-4xl font-bold leading-[1.2] tracking-normal text-[#0B3527] sm:text-5xl lg:text-[3.4rem]">
                à¦¦à§‡à¦¶à§‡à¦° à¦¸à§‡à¦°à¦¾ <span className="text-[#0F6B4A]">à¦¸à§à¦®à¦¾à¦°à§à¦Ÿ à¦ªà§à¦²à§à¦¯à¦¾à¦Ÿà¦«à¦°à§à¦®</span>
              </h1>

              {/* Lead Description */}
              <p className="max-w-xl text-base leading-relaxed text-[#4B635B] sm:text-lg mb-0">
                à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°, à¦¬à§à¦²à¦¾à¦¡ à¦¡à§‹à¦¨à¦¾à¦°, à¦…à§à¦¯à¦¾à¦®à§à¦¬à§à¦²à§‡à¦¨à§à¦¸, à¦¹à§‹à¦® à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿, à¦Ÿà¦¿à¦‰à¦Ÿà¦° à¦¸à¦¹ à¦…à¦œà¦¸à§à¦° à¦¸à§‡à¦¬à¦¾ à¦à¦•à¦¦à¦® à¦¹à¦¾à¦¤à§‡à¦° à¦®à§à¦ à§‹à¦¯à¦¼à¥¤
              </p>

              {/* Unified Command Search Dock */}
              <div className="pt-1">
                <div className="rounded-[1.5rem] bg-[#E3EFEA]/75 p-1.5 ring-1 ring-[#0F6B4A]/10">
                  <div className="space-y-3 rounded-[calc(1.5rem-0.375rem)] bg-white p-3.5 shadow-[0_18px_44px_-12px_rgba(11,53,39,0.1)] sm:p-4">
                    {/* 5-Service Search Mode Pills */}
                    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="à¦…à¦¨à§à¦¸à¦¨à§à¦§à¦¾à¦¨à§‡à¦° à¦§à¦°à¦¨">
                      {[
                        { id: 'all', label: 'à¦¸à¦¬à¦—à§à¦²à§‹', icon: 'grid-fill' },
                        { id: 'doctor', label: 'à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°', icon: 'person-badge-fill' },
                        { id: 'donor', label: 'à¦¬à§à¦²à¦¾à¦¡ à¦¡à§‹à¦¨à¦¾à¦°', icon: 'droplet-fill' },
                        { id: 'home-collection', label: 'à¦¹à§‹à¦® à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿', icon: 'clipboard2-pulse-fill' },
                        { id: 'tutor', label: 'à¦Ÿà¦¿à¦‰à¦Ÿà¦°', icon: 'mortarboard-fill' },
                      ].map((tab) => {
                        const isActive = searchTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setSearchTab(tab.id as any)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm cursor-pointer ${
                              isActive
                                ? 'border-[#0F6B4A] bg-[#0F6B4A] text-white shadow-[0_2px_8px_-1px_rgba(8,126,131,0.3)]'
                                : 'border-[#DCEBE4] bg-transparent text-[#4B635B] hover:border-[#0F6B4A]/40 hover:text-[#0B3527]'
                            }`}
                          >
                            <i className={`bi bi-${tab.icon} text-xs`} />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Unified Search Input + CTA */}
                    <form
                      onSubmit={handleSearchSubmit}
                      className="flex flex-col items-stretch gap-2 rounded-2xl border border-[#DCEBE4] bg-[#F2F9F6]/60 p-1.5 transition-colors focus-within:border-[#0F6B4A]/50 focus-within:bg-white sm:flex-row sm:items-center"
                    >
                      <div className="relative flex min-w-0 flex-1 items-center">
                        <i className="bi bi-search pointer-events-none ml-3 shrink-0 text-[#4B635B]/70" />
                        <input
                          type="text"
                          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#0B3527] placeholder:text-[#4B635B]/70 focus:outline-none border-0"
                          placeholder={
                            searchTab === 'doctor'
                              ? 'à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à§‡à¦° à¦¨à¦¾à¦®, à¦¸à§à¦ªà§‡à¦¶à¦¾à¦²à¦¿à¦Ÿà¦¿ à¦¬à¦¾ à¦šà§‡à¦®à§à¦¬à¦¾à¦°...'
                              : searchTab === 'donor'
                                ? 'à¦°à¦•à§à¦¤à§‡à¦° à¦—à§à¦°à§à¦ª (à¦¯à§‡à¦®à¦¨: O+, A+, B+) à¦¬à¦¾ à¦à¦²à¦¾à¦•à¦¾...'
                                : searchTab === 'home-collection'
                                  ? 'à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿ à¦Ÿà§‡à¦¸à§à¦Ÿà§‡à¦° à¦¨à¦¾à¦® à¦¯à§‡à¦®à¦¨ RBS, CBC, Lipid Profile...'
                                  : searchTab === 'tutor'
                                    ? 'à¦¶à§à¦°à§‡à¦£à§€, à¦¬à¦¿à¦·à¦¯à¦¼ à¦¬à¦¾ à¦à¦²à¦¾à¦•à¦¾ à¦¦à¦¿à¦¯à¦¼à§‡ à¦Ÿà¦¿à¦‰à¦Ÿà¦° à¦–à§à¦à¦œà§à¦¨...'
                                    : 'à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°, à¦¬à§à¦²à¦¾à¦¡ à¦¡à§‹à¦¨à¦¾à¦°, à¦¹à§‹à¦® à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿ à¦¬à¦¾ à¦Ÿà¦¿à¦‰à¦Ÿà¦° à¦–à§à¦à¦œà§à¦¨...'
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
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F26D0D] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#D95C04] cursor-pointer"
                      >
                        <i className="bi bi-search" />
                        <span>à¦–à§à¦à¦œà§à¦¨</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#categories"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#0F6B4A] pl-5 pr-2 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_-6px_rgba(15,107,74,0.32)] transition-all duration-300 hover:bg-[#0B4F37] sm:text-base"
                >
                  <span>à¦¸à§‡à¦¬à¦¾ à¦–à§à¦à¦œà§à¦¨</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <i className="bi bi-arrow-up-right" />
                  </span>
                </a>

                <a
                  href="#about-us"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCEBE4] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B3527] transition-all duration-300 hover:border-[#0F6B4A]/40 hover:bg-[#F2F9F6] sm:text-base"
                >
                  <span>à¦†à¦®à¦¾à¦¦à§‡à¦° à¦¸à¦®à§à¦ªà¦°à§à¦•à§‡ à¦œà¦¾à¦¨à§à¦¨</span>
                </a>
              </div>
            </div>

            {/* Right Column: Double-Bezel Hero Spotlight Swiper Slider */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-[540px] lg:ml-auto">
                {/* Double-Bezel Outer Frame */}
                <div className="rounded-[2rem] bg-white/75 p-2 shadow-[0_24px_60px_-14px_rgba(11,53,39,0.16)] ring-1 ring-[#0F6B4A]/10">
                  <div className="relative overflow-hidden rounded-[calc(2rem-0.5rem)] border border-[#EDF4F1] bg-white">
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
                          <SwiperSlide key={item?.id || idx}>{renderHeroCard(item)}</SwiperSlide>
                        ))}
                      </Swiper>
                    ) : (
                      renderHeroCard(currentHeroItem)
                    )}

                    {/* Pagination Dots */}
                    {effectiveHeroItems.length > 1 && (
                      <div className="flex items-center justify-center gap-2 border-t border-[#EDF4F1] py-3.5">
                        {effectiveHeroItems.map((_, dotIdx) => {
                          const isActive = (activeHeroDoctorIndex % effectiveHeroItems.length) === dotIdx;
                          return (
                            <button
                              key={dotIdx}
                              type="button"
                              onClick={() => heroSwiper && heroSwiper.slideToLoop(dotIdx)}
                              className="h-2 rounded-full border-0 p-0 transition-all cursor-pointer"
                              style={{
                                width: isActive ? '1.65rem' : '0.5rem',
                                backgroundColor: isActive ? '#0F6B4A' : '#CFE0D8',
                              }}
                              aria-label={`Slide ${dotIdx + 1}`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Floating Prev / Next Circular Buttons */}
                {effectiveHeroItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevHeroDoctor}
                      className="absolute top-1/2 -left-2 sm:-left-4 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCEBE4] bg-white text-[#0B3527] shadow-md transition-all hover:border-[#0F6B4A] hover:text-[#0F6B4A] cursor-pointer"
                      aria-label="à¦ªà§‚à¦°à§à¦¬à¦¬à¦°à§à¦¤à§€"
                    >
                      <i className="bi bi-chevron-left" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextHeroDoctor}
                      className="absolute top-1/2 -right-2 sm:-right-4 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#DCEBE4] bg-white text-[#0B3527] shadow-md transition-all hover:border-[#0F6B4A] hover:text-[#0F6B4A] cursor-pointer"
                      aria-label="à¦ªà¦°à¦¬à¦°à§à¦¤à§€"
                    >
                      <i className="bi bi-chevron-right" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HEALTHCARE & DIGITAL SERVICES CATEGORY BAR */}
      <section id="categories" className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="text-2xl font-bold text-[#0B3527] sm:text-3xl mb-0">à¦†à¦ªà¦¨à¦¾à¦° à¦ªà§à¦°à¦¯à¦¼à§‹à¦œà¦¨à§€à¦¯à¦¼ à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯à¦¸à§‡à¦¬à¦¾</h2>
            <div className="flex items-center gap-2 xl:hidden">
              <button
                type="button"
                onClick={scrollCategoryLeft}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEBE4] bg-white text-[#0B3527] hover:border-[#0F6B4A] hover:text-[#0F6B4A]"
                aria-label="à¦ªà§‚à¦°à§à¦¬à¦¬à¦°à§à¦¤à§€ à¦¸à§‡à¦¬à¦¾"
              >
                <i className="bi bi-chevron-left" />
              </button>
              <button
                type="button"
                onClick={scrollCategoryRight}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCEBE4] bg-white text-[#0B3527] hover:border-[#0F6B4A] hover:text-[#0F6B4A]"
                aria-label="à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦¸à§‡à¦¬à¦¾"
              >
                <i className="bi bi-chevron-right" />
              </button>
            </div>
          </div>

          {isMounted ? (
            <Swiper
              onSwiper={setCategorySwiper}
              spaceBetween={16}
              slidesPerView={1}
              breakpoints={{
                520: { slidesPerView: 2 },
                768: { slidesPerView: 3 },
                1024: { slidesPerView: 6 },
              }}
              className="!py-1"
            >
              {MAIN_CATEGORIES.map((cat) => (
                <SwiperSlide key={cat.id} className="!h-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryModal(cat)}
                    className="group flex h-full w-full flex-col justify-between gap-4 rounded-2xl border border-[#F7D7BF] bg-[#F2F9F6]/70 p-5 text-left transition-colors duration-75 hover:border-[#F26D0D]/70 hover:bg-white cursor-pointer"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DCEBE4] bg-white text-[#0F6B4A] transition-colors duration-75 group-hover:border-[#0F6B4A] group-hover:bg-[#0F6B4A] group-hover:text-white">
                      <span className="material-symbols-rounded" style={{ fontSize: '24px' }}>
                        {cat.mainIcon}
                      </span>
                    </span>

                    <div>
                      <h3 className="text-lg font-bold text-[#0B3527] group-hover:text-[#0F6B4A] mb-0">
                        {cat.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4B635B] mb-0">{cat.bnSubtitle}</p>
                    </div>

                    <div className="flex w-full items-center justify-between border-t border-[#E3EFEA] pt-3 text-xs font-semibold text-[#0F6B4A]">
                      <span>à¦¸à§‡à¦¬à¦¾ à¦¦à§‡à¦–à§à¦¨</span>
                      <i className="bi bi-arrow-up-right" />
                    </div>
                  </button>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {MAIN_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#F7D7BF] bg-[#F2F9F6]/70 p-5"
                >
                  <div className="h-12 w-12 rounded-2xl border border-[#DCEBE4] bg-white" />
                  <div className="h-10" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. TRENDING SPECIALISTS SECTION (à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° à¦¸à¦¿à¦°à¦¿à¦¯à¦¼à¦¾à¦² à¦“ à¦šà§‡à¦®à§à¦¬à¦¾à¦°) */}
      <section className="bg-slate-50 py-10 sm:py-12">
        <div className="page-container">
          <div className="relative mb-6 sm:mb-8">
            {/* Centered Title & Badge */}
            <div className="flex flex-col items-center justify-center text-center">
              <div className="mb-1 flex items-center justify-center gap-2">
                <span className="badge border border-emerald-200 bg-emerald-50 !px-2.5 !py-1 text-[0.72rem] font-semibold text-emerald-700">
                  <i className="bi bi-calendar2-check mr-1" />
                  à¦²à¦¾à¦‡à¦­ à¦šà§‡à¦®à§à¦¬à¦¾à¦° à¦¶à¦¿à¦¡à¦¿à¦‰à¦²
                </span>
              </div>
              <h2 className="mb-0 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.75rem]">
                à¦¶à§€à¦°à§à¦· à¦¬à¦¿à¦¶à§‡à¦·à¦œà§à¦ž à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à¦¬à§ƒà¦¨à§à¦¦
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
                <span>à¦¸à¦•à¦² à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° ({featuredDoctors.length})</span>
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

      {/* 5. à¦°à¦•à§à¦¤ à¦¦à¦¿à¦¨, à¦œà§€à¦¬à¦¨ à¦¬à¦¾à¦à¦šà¦¾à¦¨ (BLOOD DONATION FINDER SHOWCASE) */}
      <section id="blood-donation" className="section-padding bg-white relative overflow-hidden">
        {/* Background Waves, Botanical Leaves, Medical Crosses & IV Bag Graphic */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <svg className="w-full h-full" viewBox="0 0 1440 760" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="bloodWave1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#EBF7F1" />
                <stop offset="100%" stopColor="#DCF1E7" />
              </linearGradient>
              <linearGradient id="bloodWave2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E2F4EB" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#CBE9DA" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Flowing Mint Waves */}
            <path d="M0 190 C220 265, 380 340, 720 275 C1060 210, 1260 155, 1440 210 L1440 760 L0 760 Z" fill="url(#bloodWave1)" />
            <path d="M0 595 C320 535, 620 650, 980 615 C1200 592, 1340 555, 1440 580 L1440 760 L0 760 Z" fill="url(#bloodWave2)" />

            {/* Soft Translucent Heart Silhouette (Top Right) */}
            <path d="M1115 80 C1115 52 1076 44 1062 72 C1048 44 1009 52 1009 80 C1009 116 1062 146 1062 146 C1062 146 1115 116 1115 80 Z" fill="#D5EDE2" opacity="0.65" />

            {/* Botanical Leaves (Left Edge) */}
            <g fill="#D5ECE1" opacity="0.85">
              <path d="M22 210 Q48 165 62 125 Q40 155 22 210 Z" />
              <path d="M36 185 Q12 152 4 134 Q28 148 36 185 Z" />
              <path d="M44 168 Q72 148 88 136 Q66 158 44 168 Z" />
              <path d="M28 202 Q62 192 78 182 Q54 202 28 202 Z" />
            </g>

            {/* Botanical Leaves (Bottom Right Edge) */}
            <g fill="#C6E6D7" opacity="0.85">
              <path d="M1412 710 Q1385 660 1372 615 Q1396 648 1412 710 Z" />
              <path d="M1398 680 Q1425 650 1434 630 Q1408 646 1398 680 Z" />
              <path d="M1386 658 Q1358 638 1344 624 Q1368 648 1386 658 Z" />
            </g>

            {/* Subtle Medical Crosses */}
            <path d="M24 445 H48 M36 433 V457" stroke="#D5ECE1" strokeWidth="8" strokeLinecap="round" />
            <path d="M1392 435 H1416 M1404 423 V447" stroke="#D5ECE1" strokeWidth="8" strokeLinecap="round" />
          </svg>

          {/* Top-Right IV Blood Bag & Heart-Loop Tube Illustration */}
          <svg className="hidden md:block absolute top-3 right-3 lg:right-10 w-[230px] lg:w-[270px] h-auto" viewBox="0 0 280 210" fill="none">
            <path d="M255 8 V165" stroke="#9AAFA6" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M255 12 H196 V30" stroke="#9AAFA6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="164" y="30" width="64" height="88" rx="14" fill="#FFFFFF" stroke="#DCEBE4" strokeWidth="2.5" />
            <path d="M170 62 C182 56, 210 66, 222 60 V104 C222 109, 218 113, 213 113 H179 C174 113, 170 109, 170 104 Z" fill="#DC2626" />
            <path d="M196 76 V96 M186 86 H206" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <rect x="188" y="24" width="16" height="8" rx="3" fill="#CBD5E1" />
            <rect x="191" y="116" width="10" height="10" rx="2" fill="#CBD5E1" />
            <path d="M196 126 C196 165, 145 190, 96 170 C62 156, 62 122, 82 120 C96 118, 102 132, 98 144 C94 132, 102 118, 116 122 C132 126, 126 156, 94 168 C64 178, 28 168, 8 152" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </svg>
        </div>

        <div className="page-container relative z-10">
          {/* Centered Header with Blood Drop Visual */}
          <div className="mb-8 text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <span className="hidden sm:inline-flex shrink-0" aria-hidden="true">
                <svg width="48" height="56" viewBox="0 0 48 56" fill="none">
                  <path d="M24 4 C24 4 7 23.5 7 35 C7 44.4 14.6 52 24 52 C33.4 52 41 44.4 41 35 C41 23.5 24 4 24 4 Z" fill="#DC2626" />
                  <path d="M24 22 V38 M16 30 H32" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  <path d="M11 40 C15 47, 24 50, 34 45" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
                </svg>
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-navy">
                à¦°à¦•à§à¦¤ à¦¦à¦¿à¦¨, <span className="text-[#C81E32]">à¦œà§€à¦¬à¦¨ à¦¬à¦¾à¦à¦šà¦¾à¦¨</span>
              </h2>
            </div>

            <p className="text-base sm:text-lg text-bodytext mt-3">
              à¦†à¦ªà¦¨à¦¾à¦° à¦à¦• à¦¬à§à¦¯à¦¾à¦— à¦°à¦•à§à¦¤ à¦¹à¦¤à§‡ à¦ªà¦¾à¦°à§‡ à¦•à¦¾à¦°à¦“ à¦¨à¦¤à§à¦¨ à¦œà§€à¦¬à¦¨à§‡à¦° à¦†à¦¶à¦¾à¥¤ à¦•à¦¾à¦›à¦¾à¦•à¦¾à¦›à¦¿ à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦¸à¦¹à¦œà§‡à¦‡ à¦–à§à¦à¦œà§‡ à¦¨à¦¿à¦¨à¥¤
            </p>
          </div>

          {/* Blood Group Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-9" role="tablist" aria-label="à¦°à¦•à§à¦¤à§‡à¦° à¦—à§à¦°à§à¦ª à¦…à¦¨à§à¦¯à¦¾à¦¯à¦¼à§€ à¦–à§à¦à¦œà§à¦¨">
            <button
              type="button"
              onClick={() => setSelectedBloodGroup('all')}
              className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                selectedBloodGroup === 'all'
                  ? 'border-[#0F6B4A] bg-[#0F6B4A] text-white shadow-sm'
                  : 'border-[#DCEBE4] bg-white text-navy hover:border-[#0F6B4A]/50'
              }`}
            >
              <i className="bi bi-people-fill text-xs" />
              <span>à¦¸à¦¬à¦—à§à¦²à§‹</span>
            </button>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setSelectedBloodGroup(bg)}
                className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                  selectedBloodGroup === bg
                    ? 'border-[#C81E32] bg-[#C81E32] text-white shadow-sm'
                    : 'border-[#DCEBE4] bg-white hover:border-[#C81E32]/50 text-navy'
                }`}
              >
                <i className={`bi bi-droplet-fill text-xs ${selectedBloodGroup === bg ? 'text-white' : 'text-[#C81E32]'}`} />
                <span>{bg}</span>
              </button>
            ))}
          </div>

          {/* 4-Column Blood Donor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {(() => {
              if (loading) {
                return Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-64 rounded-2xl border border-[#DCEBE4] bg-white p-4 animate-pulse" />
                ));
              }

              const filteredList =
                selectedBloodGroup === 'all'
                  ? bloodDonors
                  : bloodDonors.filter((d) => d.blood_group === selectedBloodGroup);

              const displayList = filteredList.slice(0, 4);

              if (displayList.length === 0) {
                return (
                  <div className="col-span-full text-center py-8 px-4 rounded-2xl bg-[#F2F9F6] border border-[#DCEBE4]">
                    <p className="text-sm font-semibold text-navy">
                      {selectedBloodGroup === 'all'
                        ? 'à¦à¦‡ à¦®à§à¦¹à§‚à¦°à§à¦¤à§‡ à¦•à§‹à¦¨à§‹ à¦¨à¦¿à¦¬à¦¨à§à¦§à¦¿à¦¤ à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦ªà¦¾à¦“à§Ÿà¦¾ à¦¯à¦¾à§Ÿà¦¨à¦¿à¥¤'
                        : `à¦à¦‡ à¦®à§à¦¹à§‚à¦°à§à¦¤à§‡ à¦¨à¦¿à¦°à§à¦¬à¦¾à¦šà¦¿à¦¤ à¦°à¦•à§à¦¤à§‡à¦° à¦—à§à¦°à§à¦ªà§‡à¦° (${selectedBloodGroup}) à¦•à§‹à¦¨à§‹ à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦ªà¦¾à¦“à§Ÿà¦¾ à¦¯à¦¾à§Ÿà¦¨à¦¿à¥¤`}
                    </p>
                    <p className="text-xs text-bodytext mt-1">
                      à¦…à¦¨à§à¦¯ à¦—à§à¦°à§à¦ª à¦¨à¦¿à¦°à§à¦¬à¦¾à¦šà¦¨ à¦•à¦°à§à¦¨ à¦…à¦¥à¦¬à¦¾ à¦œà¦°à§à¦°à¦¿ à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦¹à¦¿à¦¸à§‡à¦¬à§‡ à¦¨à¦¿à¦¬à¦¨à§à¦§à¦¨ à¦•à¦°à§à¦¨à¥¤
                    </p>
                  </div>
                );
              }

              return displayList.map((donor, idx) => (
                <BloodDonorCard key={donor.id || idx} donor={donor} index={idx} />
              ));
            })()}
          </div>

          {/* Bottom Dual CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-10">
            <Link
              href="/eshastho/blood-donors/join"
              className="btn bg-[#C81E32] hover:bg-[#A61829] text-white rounded-xl px-6 py-3 text-sm sm:text-base font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <i className="bi bi-droplet-fill" />
              <span>à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦¹à¦¿à¦¸à§‡à¦¬à§‡ à¦¨à¦¿à¦¬à¦¨à§à¦§à¦¨ à¦•à¦°à§à¦¨</span>
            </Link>
            <Link
              href={selectedBloodGroup === 'all' ? '/eshastho/blood-donors' : `/eshastho/blood-donors?blood_group=${encodeURIComponent(selectedBloodGroup)}`}
              className="btn border border-[#C81E32]/40 bg-white hover:bg-[#FDF2F3] text-[#C81E32] rounded-xl px-6 py-3 text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-colors"
            >
              <i className="bi bi-search" />
              <span>à¦¸à¦•à¦² à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦–à§à¦à¦œà§à¦¨</span>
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
          title: t.name || 'à¦¶à¦¿à¦•à§à¦·à¦•',
          subtitle: t.qualification || undefined,
          meta: [t.class_levels ? String(t.class_levels) : null, t.medium ? `à¦®à¦¾à¦§à§à¦¯à¦®: ${t.medium}` : null].filter(Boolean) as string[],
          badge: 'Available',
        }))}
      />

      {/* 5.8 SECURITY GUARD PACKAGES STRIP */}
      <ServiceStripSection
        id="security-guards"
        icon="shield_person"
        title="Security Guard Service"
        subtitle="à¦¸à¦°à§à¦¬à§‹à¦šà§à¦š à¦¨à¦¿à¦°à¦¾à¦ªà¦¤à§à¦¤à¦¾ à¦¨à¦¿à¦¶à§à¦šà¦¿à¦¤ à¦•à¦°à§à¦¨"
        seeAllUrl="/eshurokkha/guards"
        bg="white"
        fallbackIcon="shield_person"
        cards={guardPackages.slice(0, 10).map((p: any) => ({
          id: p.id,
          image: p.image || null,
          title: p.name,
          subtitle: p.description || undefined,
          price: p.starts_from_price ? `à§³ ${Number(p.starts_from_price).toLocaleString('en-US')} à¦¥à§‡à¦•à§‡ à¦¶à§à¦°à§` : undefined,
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
          meta: [g.district ? `à¦œà§‡à¦²à¦¾: ${g.district?.name || g.district}` : null, g.experience_years ? `à¦…à¦­à¦¿à¦œà§à¦žà¦¤à¦¾: ${g.experience_years} à¦¬à¦›à¦°` : null].filter(Boolean) as string[],
          badge: 'Available',
        }))}
      />

      {/* 5.10 EVENT BOY PACKAGES STRIP */}
      <ServiceStripSection
        id="event-boys"
        icon="celebration"
        title="à¦‡à¦­à§‡à¦¨à§à¦Ÿ à¦¬à¦¯à¦¼ à¦¸à¦¾à¦°à§à¦­à¦¿à¦¸"
        subtitle="à¦¬à¦¿à¦¯à¦¼à§‡à¦¤à¦¾à¦¦à¦°, à¦•à§à¦¯à¦¾à¦Ÿà¦¾à¦°à¦¿à¦‚ à¦“ à¦‡à¦­à§‡à¦¨à§à¦Ÿà§‡à¦° à¦œà¦¨à§à¦¯ à¦¦à¦•à§à¦· à¦¸à¦¹à¦¾à¦¯à¦¼à¦•"
        seeAllUrl="/esheba/event-boy"
        bg="white"
        fallbackIcon="celebration"
        cards={eventBoys.slice(0, 10).map((p: any) => ({
          id: p.id,
          image: p.image || null,
          title: p.name,
          subtitle: p.description || undefined,
          price: p.starts_from_price ? `à§³ ${Number(p.starts_from_price).toLocaleString('en-US')} à¦¥à§‡à¦•à§‡ à¦¶à§à¦°à§` : undefined,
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
                    Quality healthcare, always within your reach â€” with Sohojogi
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {displayedHospitals.map((hosp: any, idx: number) => {
                    const defaultImg = DEFAULT_HOSPITAL_IMAGES[idx % DEFAULT_HOSPITAL_IMAGES.length];
                    const imgSrc = hosp.image || hosp.logo || defaultImg;
                    const rating = hosp.rating || (4.6 + (idx % 3) * 0.1).toFixed(1);
                    const reviewsCount = hosp.reviews_count || (250 + idx * 70);

                    const defaultTags = [
                      { icon: 'ðŸ©º', label: 'General' },
                      { icon: 'ðŸ§ª', label: 'Pathology' },
                      { icon: 'ðŸ›ï¸', label: '24/7' },
                    ];
                    const tags = hosp.facilities && hosp.facilities.length > 0
                      ? hosp.facilities.slice(0, 3).map((f: string, i: number) => ({
                          icon: i === 0 ? 'ðŸ©º' : i === 1 ? 'ðŸ§ª' : 'ðŸ›ï¸',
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
                                à§¨à§ª/à§­ à¦œà¦°à§à¦°à§€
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
                                <span className="truncate">{hosp.address || 'à¦¢à¦¾à¦•à¦¾'}</span>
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
                              <span>Book Appointment â†’</span>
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
                      { icon: 'ðŸ”¬', label: 'Digital Lab' },
                      { icon: 'ðŸ§ª', label: 'Blood Test' },
                      { icon: 'ðŸ©»', label: 'X-Ray & USG' },
                    ];
                    const tags = diag.services && diag.services.length > 0
                      ? diag.services.slice(0, 3).map((s: string, i: number) => ({
                          icon: i === 0 ? 'ðŸ”¬' : i === 1 ? 'ðŸ§ª' : 'ðŸ©»',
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
                                à¦–à§‹à¦²à¦¾ à¦†à¦›à§‡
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
                                <span className="truncate">{diag.address || 'à¦§à¦¾à¦¨à¦®à¦¨à§à¦¡à¦¿, à¦¢à¦¾à¦•à¦¾'}</span>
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
                              <span>View Tests & Book â†’</span>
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
                <span>à¦¹à§‡à¦²à¦¥ à¦•à¦¾à¦°à§à¦¡ à¦†à¦¬à§‡à¦¦à¦¨ à¦“ à¦¬à¦¿à¦¸à§à¦¤à¦¾à¦°à¦¿à¦¤</span>
                <i className="bi bi-arrow-right text-xs" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100 p-6 shadow-sm sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h3 className="mb-2 text-xl font-bold text-emerald-950 sm:text-2xl">
                  à¦¸à¦¹à¦¯à§‹à¦—à§€ à¦¹à§‡à¦²à¦¥ à¦•à¦¾à¦°à§à¦¡ à¦®à§‡à¦®à§à¦¬à¦¾à¦°à¦¶à¦¿à¦ª
                </h3>
                <p className="mb-4 text-sm text-slate-700 sm:text-base">
                  à¦¦à§‡à¦¶à¦œà§à¦¡à¦¼à§‡ à¦ªà¦¾à¦°à§à¦Ÿà¦¨à¦¾à¦° à¦¹à¦¾à¦¸à¦ªà¦¾à¦¤à¦¾à¦² à¦“ à¦¡à¦¾à¦¯à¦¼à¦¾à¦—à¦¨à¦¸à§à¦Ÿà¦¿à¦• à¦¸à§‡à¦¨à§à¦Ÿà¦¾à¦°à§‡ à¦†à¦•à¦°à§à¦·à¦¨à§€à¦¯à¦¼ à¦›à¦¾à¦¡à¦¼ à¦à¦¬à¦‚ à¦…à¦—à§à¦°à¦¾à¦§à¦¿à¦•à¦¾à¦° à¦¸à¦¿à¦°à¦¿à¦¯à¦¼à¦¾à¦² à¦¸à§à¦¬à¦¿à¦§à¦¾ à¦—à§à¦°à¦¹à¦£ à¦•à¦°à§à¦¨à¥¤
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/eshastho/health-card?tab=apply"
                    className="btn rounded-xl bg-emerald-700 px-5 py-2.5 font-bold text-white shadow-sm hover:bg-emerald-800"
                  >
                    <i className="bi bi-card-checklist mr-2" />
                    à¦•à¦¾à¦°à§à¦¡à§‡à¦° à¦œà¦¨à§à¦¯ à¦†à¦¬à§‡à¦¦à¦¨ à¦•à¦°à§à¦¨
                  </Link>
                  <Link
                    href="/eshastho/health-card"
                    className="btn rounded-xl border border-emerald-300 bg-white px-5 py-2.5 font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
                  >
                    à¦¸à§à¦¬à¦¿à¦§à¦¾à¦¸à¦®à§‚à¦¹ à¦œà¦¾à¦¨à§à¦¨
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
            à¦¸à¦¹à¦¯à§‹à¦—à§€ à¦•à§‡à¦¨ à¦†à¦ªà¦¨à¦¾à¦° à¦†à¦¸à§à¦¥à¦¾à¦° à¦ à¦¿à¦•à¦¾à¦¨à¦¾
          </h2>
          <p className="mx-auto mb-8 text-slate-500 sm:mb-12" style={{ maxWidth: '600px', fontSize: '0.95rem' }}>
            à¦¸à¦¾à¦§à¦¾à¦°à¦£ à¦°à§‹à¦— à¦¨à¦¿à¦°à§à¦£à¦¯à¦¼ à¦¥à§‡à¦•à§‡ à¦¶à§à¦°à§ à¦•à¦°à§‡ à¦œà¦Ÿà¦¿à¦² à¦šà¦¿à¦•à¦¿à§Žà¦¸à¦¾à¦° à¦ªà¦°à¦¾à¦®à¦°à§à¦¶ â€” à¦ªà§à¦°à¦¤à¦¿à¦Ÿà¦¿ à¦¸à§‡à¦¬à¦¾à¦¯à¦¼ à¦†à¦®à¦°à¦¾ à¦¨à¦¿à¦¶à§à¦šà¦¿à¦¤ à¦•à¦°à¦¿ à¦¸à§à¦¬à¦šà§à¦›à¦¤à¦¾, à¦—à¦¤à¦¿ à¦“ à¦®à¦¾à¦¨à¥¤
          </p>

          <div className="grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: 'patch-check-fill', tone: 'bg-emerald-50 text-emerald-600', title: 'à§§à§¦à§¦% à¦­à§‡à¦°à¦¿à¦«à¦¾à¦‡à¦¡ à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°', text: 'à¦ªà§à¦°à¦¤à¦¿à¦Ÿà¦¿ à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à§‡à¦° à¦¬à¦¿à¦à¦®à¦¡à¦¿à¦¸à¦¿ à¦¸à¦¨à¦¦ à¦¯à¦¾à¦šà¦¾à¦‡ à¦•à¦°à§‡ à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦…à¦¨à§à¦®à§‹à¦¦à¦¨ à¦•à¦°à¦¾ à¦¹à¦¯à¦¼à¥¤ à¦•à§‹à¦¨à§‹ à¦ªà§à¦°à¦•à¦¾à¦° à¦­à§à¦¯à¦¼à¦¾ à¦¤à¦¥à§à¦¯à§‡à¦° à¦¸à§à¦¯à§‹à¦— à¦¨à§‡à¦‡à¥¤' },
              { icon: 'ticket-perforated-fill', tone: 'bg-sky-50 text-primary', title: 'à¦¸à§à¦®à¦¾à¦°à§à¦Ÿ à¦¸à§à¦²à¦Ÿ à¦¬à§à¦•à¦¿à¦‚', text: 'à¦ªà§à¦°à¦¤à¦¿à¦Ÿà¦¿ à¦šà§‡à¦®à§à¦¬à¦¾à¦°à§‡à¦° à¦–à¦¾à¦²à¦¿ à¦¸à§à¦²à¦Ÿ à¦¸à¦°à¦¾à¦¸à¦°à¦¿ à¦¦à§‡à¦–à§‡ à¦¤à¦¾à§Žà¦•à§à¦·à¦£à¦¿à¦• à¦ªà¦›à¦¨à§à¦¦à§‡à¦° à¦¸à¦¿à¦°à¦¿à¦¯à¦¼à¦¾à¦² à¦¨à¦¿à¦¶à§à¦šà¦¿à¦¤ à¦•à¦°à¦¤à§‡ à¦ªà¦¾à¦°à¦¬à§‡à¦¨à¥¤' },
              { icon: 'credit-card-2-front-fill', tone: 'bg-amber-50 text-amber-500', title: 'à¦¹à§‡à¦²à¦¥ à¦•à¦¾à¦°à§à¦¡à§‡ à§©à§«% à¦›à¦¾à¦¡à¦¼', text: 'à¦¶à§€à¦°à§à¦· à¦¡à¦¾à¦¯à¦¼à¦¾à¦—à¦¨à¦¸à§à¦Ÿà¦¿à¦• à¦¸à§‡à¦¨à§à¦Ÿà¦¾à¦°à§‡ à¦¯à§‡à¦•à§‹à¦¨à§‹ à¦²à§à¦¯à¦¾à¦¬ à¦Ÿà§‡à¦¸à§à¦Ÿ à¦“ à¦ªà§à¦¯à¦¾à¦¥à¦²à¦œà¦¿à¦•à§à¦¯à¦¾à¦² à¦ªà¦°à§€à¦•à§à¦·à¦¾à¦¯à¦¼ à¦¸à¦°à§à¦¬à§‹à¦šà§à¦š à¦¡à¦¿à¦¸à¦•à¦¾à¦‰à¦¨à§à¦Ÿ à¦‰à¦ªà¦­à§‹à¦— à¦•à¦°à§à¦¨à¥¤' },
              { icon: 'heart-pulse-fill', tone: 'bg-red-50 text-danger', title: 'à¦œà¦°à§à¦°à§€ à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯ à¦¸à¦¹à¦¾à¦¯à¦¼à¦¤à¦¾', text: 'à¦¬à§à¦²à¦¾à¦¡ à¦¬à§à¦¯à¦¾à¦‚à¦• à¦¡à¦¿à¦°à§‡à¦•à§à¦Ÿà¦°à¦¿, à¦­à§‡à¦°à¦¿à¦«à¦¾à¦‡à¦¡ à¦°à¦•à§à¦¤à¦¦à¦¾à¦¤à¦¾ à¦“ à§¨à§ª/à§­ à¦Ÿà§‡à¦²à¦¿à¦®à§‡à¦¡à¦¿à¦¸à¦¿à¦¨ à¦¹à§‡à¦²à§à¦ªà¦²à¦¾à¦‡à¦¨ à¦¸à¦°à§à¦¬à¦¦à¦¾ à¦†à¦ªà¦¨à¦¾à¦° à¦¸à§‡à¦¬à¦¾à¦¯à¦¼ à¦ªà§à¦°à¦¸à§à¦¤à§à¦¤à¥¤' },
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

      {/* 8. DOCTOR ONBOARDING BANNER (à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°à¦¦à§‡à¦° à¦œà¦¨à§à¦¯ à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦² à¦šà§‡à¦®à§à¦¬à¦¾à¦° à¦†à¦¹à§à¦¬à¦¾à¦¨) */}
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
                  à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° à¦“ à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯ à¦ªà§‡à¦¶à¦¾à¦œà§€à¦¬à§€à¦¦à§‡à¦° à¦œà¦¨à§à¦¯
                </span>
                <h2 className="mb-2 font-extrabold tracking-tight text-white" style={{ fontSize: 'clamp(1.4rem, 3.2vw, 2.4rem)' }}>
                  à¦†à¦ªà¦¨à¦¾à¦° à¦šà§‡à¦®à§à¦¬à¦¾à¦°à¦•à§‡ à¦¯à§à¦•à§à¦¤ à¦•à¦°à§à¦¨ à¦¸à¦¹à¦¯à§‹à¦—à§€ à¦¸à§à¦®à¦¾à¦°à§à¦Ÿ à¦ªà§à¦²à§à¦¯à¦¾à¦Ÿà¦«à¦°à§à¦®à§‡
                </h2>
                <p className="mb-0 leading-relaxed text-emerald-50/80" style={{ fontSize: '1.02rem', maxWidth: '620px' }}>
                  à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦² à¦ªà§à¦°à§‡à¦¸à¦•à§à¦°à¦¿à¦ªà¦¶à¦¨, à¦…à¦¨à¦²à¦¾à¦‡à¦¨ à¦¸à¦¿à¦°à¦¿à¦¯à¦¼à¦¾à¦² à¦®à§à¦¯à¦¾à¦¨à§‡à¦œà¦®à§‡à¦¨à§à¦Ÿ, à¦°à§‹à¦—à§€ à¦¤à¦¾à¦²à¦¿à¦•à¦¾ à¦“ à¦šà§‡à¦®à§à¦¬à¦¾à¦° à¦¸à§à¦²à¦Ÿ à¦¨à¦¿à¦¯à¦¼à¦¨à§à¦¤à§à¦°à¦£ à¦•à¦°à§à¦¨ à¦à¦•à¦Ÿà¦¿à¦®à¦¾à¦¤à§à¦° à¦¸à§à¦°à¦•à§à¦·à¦¿à¦¤ à¦¡à§à¦¯à¦¾à¦¶à¦¬à§‹à¦°à§à¦¡ à¦¥à§‡à¦•à§‡à¥¤
                </p>
              </div>
              <div className="lg:col-span-4">
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
                  <Link
                    href="/doctor-register"
                    className="btn w-full rounded-xl bg-warning px-4 py-2.5 text-[0.95rem] font-bold text-slate-900 shadow-sm hover:brightness-105 sm:w-auto"
                  >
                    <i className="bi bi-person-plus-fill mr-1" /> à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° à¦¹à¦¿à¦¸à§‡à¦¬à§‡ à¦¯à§‹à¦— à¦¦à¦¿à¦¨
                  </Link>
                  <Link
                    href="/doctor-login"
                    className="btn w-full rounded-xl border-white/70 bg-transparent px-4 py-2.5 text-[0.95rem] font-semibold text-white hover:bg-white/10 sm:w-auto"
                  >
                    <i className="bi bi-box-arrow-in-right mr-1" /> à¦¡à¦¾à¦•à§à¦¤à¦¾à¦° à¦ªà§‹à¦°à§à¦Ÿà¦¾à¦² à¦²à¦—à¦‡à¦¨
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
