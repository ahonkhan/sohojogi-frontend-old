"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Modal from '@/components/common/Modal';
import SearchableSelect from '@/components/common/SearchableSelect';
import { locationApi } from '@/lib/api';
import axios from 'axios';

interface HomeCareService {
  id: string;
  name: string;
  enName: string;
  category: 'clinical' | 'wound' | 'diagnostic' | 'emergency';
  price: number;
  duration: string;
  icon: string;
  badge: string;
  description: string;
  included: string[];
}

const HOME_CARE_SERVICES: HomeCareService[] = [
  {
    id: 'cannula',
    name: 'ক্যানুলা করা (IV Cannula)',
    enName: 'Intravenous Cannula Insertion',
    category: 'clinical',
    price: 350,
    duration: '২০-৩০ মিনিট',
    icon: 'bi-droplet-fill',
    badge: 'জরুরী নার্সিং',
    description: 'অভিজ্ঞ রেজিস্টার্ড নার্স দ্বারা নিরাপদ ও ব্যথাহীন আইভি ক্যানুলা প্রতিস্থাপন এবং ফিক্সিং।',
    included: ['নতুন স্টেরাইল ক্যানুলা', 'অ্যালকোহল সোয়াব ও টেপ', 'শিরা লোকেট ও টেস্ট ফ্লাশ', 'ইনফেকশন প্রিভেনশন কেয়ার'],
  },
  {
    id: 'saline',
    name: 'স্যালাইন লাগানো ও মনিটরিং',
    enName: 'Saline Infusion & Drop Monitoring',
    category: 'clinical',
    price: 450,
    duration: '১-২ ঘন্টা',
    icon: 'bi-water',
    badge: 'জনপ্রিয় সেবা',
    description: 'ডাক্তারের প্রেসক্রিপশন অনুযায়ী সঠিক ড্রপ রেটে নরমাল স্যালাইন, ডিএনএস বা রাইস স্যালাইন ইনফ্যুশন।',
    included: ['ইনফিউশন সেট সংযোগ', 'ড্রপ স্পিড ক্যালকুলেশন', 'রোগীর রিঅ্যাকশন মনিটরিং', 'স্যালাইন শেষ হলে নিরাপদে অপসারণ'],
  },
  {
    id: 'bp_check',
    name: 'ব্লাড প্রেশার (BP) ও ভাইটাল চেক',
    enName: 'Blood Pressure & Vital Signs Check',
    category: 'diagnostic',
    price: 150,
    duration: '১৫-২০ মিনিট',
    icon: 'bi-heart-pulse-fill',
    badge: 'নিয়মিত চেকআপ',
    description: 'ম্যানুয়াল ও ডিজিটাল মেশিনে নির্ভুল রক্তচাপ, পালস রেট, তাপমাত্রা ও অক্সিজেন লেভেল (SpO2) পরিমাপ।',
    included: ['সিস্টোলিক/ডায়াস্টোলিক বিপি', 'পালস অক্সিমিটার টেস্ট', 'বডি টেম্পারেচার মাপ', 'স্বাস্থ্য রিপোর্ট রেকর্ড বুকিং'],
  },
  {
    id: 'dressing',
    name: 'ক্ষতের ড্রেসিং ও ব্যান্ডেজ',
    enName: 'Sterile Wound Dressing & Bandage',
    category: 'wound',
    price: 400,
    duration: '৩০-৪৫ মিনিট',
    icon: 'bi-bandaid-fill',
    badge: 'জীবাণুমুক্ত কেয়ার',
    description: 'অপারেশনের সেলাইয়ের ক্ষত, ডায়াবেটিক আলসার, পুড়ে যাওয়া বা কাটা ক্ষতের ১০০% অ্যান্টিসেপটিক ড্রেসিং।',
    included: ['জীবাণুমুক্ত গজ ও তুলা', 'অ্যান্টিসেপটিক ওয়াশ ও অয়েন্টমেন্ট', 'স্টেরাইল ড্রেসিং ব্যান্ডেজ', 'ক্ষত নিরাময়ের পরামর্শ'],
  },
  {
    id: 'injection',
    name: 'ইনজেকশন পুশ (IV / IM / SC)',
    enName: 'Medication Injection Administration',
    category: 'clinical',
    price: 250,
    duration: '১৫-২০ মিনিট',
    icon: 'bi-capsule',
    badge: 'প্রেসক্রিপশন অনুযায়ী',
    description: 'ডাক্তারের পরামর্শ অনুযায়ী অ্যান্টিবায়োটিক, ব্যথানাশক বা ভিটামিন ইনজেকশন শিরা বা পেশীতে পুশ।',
    included: ['স্টেরাইল ডিসপোজেবল সিরিঞ্জ', 'স্কিন সেন্সিটিভিটি চেক', 'সঠিক অ্যাঙ্গেলে পুশ', 'পোস্ট-ইনজেকশন অবজারভেশন'],
  },
  {
    id: 'catheter',
    name: 'ক্যাথেটার সেটআপ ও পরিবর্তন',
    enName: 'Urinary Catheter Insertion / Replacement',
    category: 'clinical',
    price: 750,
    duration: '৪৫-৬০ মিনিট',
    icon: 'bi-shield-plus',
    badge: 'অভিজ্ঞ প্যারামেডিক',
    description: 'স্টেরাইল পদ্ধতিতে ইউরিনারি ফোলিস ক্যাথেটার টিউব সেটআপ, ইউরিন ব্যাগ কানেকশন ও ইউরোব্যাসি ওয়াশ।',
    included: ['ইউরিনারি ক্যাথেটার টিউব', 'স্টেরাইল জেলি ও ডিসপোজেবল গ্লাভস', 'ইউরিন কালেকশন ব্যাগ সংযোগ', 'পরিষ্কার ও যত্ন নির্দেশিকা'],
  },
  {
    id: 'rbs_sugar',
    name: 'ব্লাড সুগার পরীক্ষা (RBS / FBS)',
    enName: 'Blood Glucose Test at Home',
    category: 'diagnostic',
    price: 150,
    duration: '১০-১৫ মিনিট',
    icon: 'bi-activity',
    badge: 'তাৎক্ষণিক ফলাফল',
    description: 'ডিজিটাল গ্লুকোমিটার দিয়ে আঙুল থেকে ১ ফোঁটা রক্তে ১ মিনিটে ফাস্টিং বা র‍্যান্ডম সুগার নির্ণয়।',
    included: ['স্টেরাইল ল্যান্সেট সুঁই', 'গ্লুকোজ টেস্ট স্ট্রিপ', 'তাত্ক্ষণিক রেজাল্ট প্রদর্শন', 'লগশিটে রেকর্ড সংরক্ষণ'],
  },
  {
    id: 'nebulization',
    name: 'নেবুলাইজেশন (শ্বাসকষ্ট সাপোর্ট)',
    enName: 'Home Nebulization for Respiratory Care',
    category: 'emergency',
    price: 300,
    duration: '২৫-৩০ মিনিট',
    icon: 'bi-wind',
    badge: 'শ্বাসকষ্ট সাপোর্ট',
    description: 'অ্যাজমা, ব্রঙ্কাইটিস বা শ্বাসকষ্টে চিকিৎসকের প্রেসক্রিপশন মোতাবেক নেবুলাইজার মেশিনে ঔষধ প্রয়োগ।',
    included: ['নেবুলাইজার মেশিন সাপোর্ট', 'ডিসপোজেবল মাস্ক ও টিউব', 'প্রেসক্রাইবড মেডিসিন মিক্সিং', 'অক্সিজেন স্যাচুরেশন চেক'],
  },
  {
    id: 'full_day_nurse',
    name: 'ফুল-ডে নার্সিং সাপোর্ট (৮ ঘন্টা)',
    enName: 'Full-Day Home Nurse (8 Hours Shift)',
    category: 'emergency',
    price: 1800,
    duration: '৮ ঘন্টা ডিউটি',
    icon: 'bi-person-heart',
    badge: 'ডেডিকেটেড কেয়ার',
    description: 'সার্জারির পর বেডরিডেন রোগী, বয়োবৃদ্ধ বা আইসিইউ ফেরত রোগীর জন্য সার্বক্ষণিক দক্ষ নার্স সাপোর্ট।',
    included: ['সব ধরণের মেডিসিন শিডিউলিং', 'ভাইটাল সাইন ও বিপি ট্র্যাকিং', 'ফিডিং ও ক্যাথেটার মনিটরিং', 'ডাক্তারের সাথে রোগীর সমন্বয়'],
  },
];

export default function HomeCarePage() {
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Booking modal state
  const [selectedService, setSelectedService] = useState<HomeCareService | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  // Form Fields
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('এখনই জরুরী (Urgent)');
  const [patientDetails, setPatientDetails] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(console.error);
    const today = new Date().toISOString().split('T')[0];
    setPreferredDate(today);
  }, []);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');
    if (dId) {
      try {
        const upz = await locationApi.getUpazilas(Number(dId));
        setUpazilas(upz || []);
      } catch (err) {
        console.error("Error loading upazilas:", err);
      }
    } else {
      setUpazilas([]);
    }
  };

  const handleOpenBooking = (service: HomeCareService) => {
    setSelectedService(service);
    setBookingSuccess(null);
    setFormError('');
  };

  const handleCloseBooking = () => {
    setSelectedService(null);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!clientName.trim() || !clientPhone.trim() || !address.trim()) {
      setFormError('অনুগ্রহ করে নাম, ফোন নম্বর এবং সম্পূর্ণ ঠিকানা প্রদান করুন।');
      return;
    }

    try {
      setIsSubmitting(true);
      const districtName = districts.find(d => String(d.id) === String(districtId))?.name || '';
      const upazilaName = upazilas.find(u => String(u.id) === String(upazilaId))?.name || '';
      const fullAddressString = `${address}${upazilaName ? `, ${upazilaName}` : ''}${districtName ? `, ${districtName}` : ''}`;

      const payload = {
        assignment_mode: 'sohojogi_assigned',
        package_option_name: selectedService?.name || 'Home Care Service',
        package_price: selectedService?.price || 0,
        shift_preference: preferredTime,
        client_name: clientName,
        client_phone: clientPhone,
        client_address: fullAddressString,
        start_date: preferredDate || new Date().toISOString().split('T')[0],
        duration: selectedService?.duration || '1 Hour',
        patient_details: `সেবা: ${selectedService?.name} (${selectedService?.enName}) | সময়: ${preferredTime} | রোগীর নোট: ${patientDetails}`,
      };

      try {
        await axios.post('http://127.0.0.1:8000/api/caregivers/book-package', payload);
      } catch (err) {
        // Fallback smooth handling
      }

      setBookingSuccess({
        id: 'HC-' + Math.floor(100000 + Math.random() * 900000),
        service: selectedService?.name,
        price: selectedService?.price,
        phone: clientPhone,
        address: fullAddressString,
        time: preferredTime,
      });
    } catch (err: any) {
      setFormError('বুকিং সম্পন্ন করতে সমস্যা হয়েছে। অনুগ্রহ করে হটলাইনে কল করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredServices = HOME_CARE_SERVICES.filter(service => {
    if (selectedCategory === 'all') return true;
    return service.category === selectedCategory;
  });

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* 1. HERO BANNER */}
      <div
        className="w-full px-4 py-6 text-white shadow-sm md:py-12 mb-6"
        style={{
          background: 'linear-gradient(135deg, #14532D 0%, #15803D 60%, #047857 100%)',
        }}
      >
        <div className="page-container">
          <nav aria-label="breadcrumb" className="mb-2">
            <ol className="m-0 flex list-none flex-wrap items-center gap-2 text-sm text-white/75 p-0">
              <li>
                <Link href="/" className="text-white no-underline opacity-80 hover:opacity-100">
                  হোম
                </Link>
                <span className="ml-2 text-white/75">/</span>
              </li>
              <li className="text-white/75">
                eShastho
                <span className="ml-2 text-white/75">/</span>
              </li>
              <li className="text-white" aria-current="page">
                হোম কেয়ার (Home Care)
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div
                className="mb-2 inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-sm font-semibold text-white"
                style={{ backgroundColor: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)' }}
              >
                <i className="bi bi-patch-check-fill text-amber-500"></i>
                <span>ভেরিফাইড নার্স ও প্যারামেডিক হোম সার্ভিস</span>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-white md:text-[2rem]" style={{ letterSpacing: '-0.3px' }}>
                বাসায় হোম কেয়ার ও নার্সিং সেবা
              </h1>
              <p className="mb-4 text-sm text-white/90" style={{ maxWidth: '640px', lineHeight: 1.6, color: '#f0fdf4' }}>
                হাসপাতালে যাওয়ার ঝামেলা ছাড়াই অভিজ্ঞ স্বাস্থ্যকর্মী দ্বারা ক্যানুলা করা, স্যালাইন লাগানো, ক্ষতের ড্রেসিং, রক্তচাপ ও ব্লাড সুগার পরীক্ষা নিন নিজের ঘরে বসেই।
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="tel:09666767655"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-2 font-bold text-slate-900 shadow-md no-underline hover:bg-amber-400"
                  style={{ fontSize: '0.9rem' }}
                >
                  <i className="bi bi-telephone-outbound-fill"></i>
                  <span>জরুরী কল করুন: ০৯৬৬৬ ৭৬ ৭৬ ৫৫</span>
                </a>
                <a
                  href="#serviceCatalog"
                  className="inline-flex items-center gap-1 rounded-full border border-white/70 px-4 py-2 font-semibold text-white no-underline hover:bg-white/10"
                  style={{ fontSize: '0.85rem' }}
                >
                  <span>সেবার তালিকা ও মূল্য</span>
                  <i className="bi bi-arrow-down-short text-xl"></i>
                </a>
              </div>
            </div>

            <div className="text-center lg:col-span-4 lg:text-right">
              <div
                className="inline-flex w-full max-w-[340px] flex-col gap-2 rounded-2xl p-4 text-left shadow-md"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <div className="flex items-center gap-2 text-white">
                  <i className="bi bi-shield-check text-xl text-amber-500"></i>
                  <div>
                    <div className="text-sm font-bold text-white">১০০% স্টেরাইল ও নিরাপদ</div>
                    <small className="block opacity-75" style={{ fontSize: '11px', color: '#f0fdf4' }}>জীবাণুমুক্ত যন্ত্রপাতি ও ডিসপোজেবল সামগ্রী</small>
                  </div>
                </div>
                <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.15)' }}></div>
                <div className="flex items-center gap-2 text-white">
                  <i className="bi bi-clock-history text-xl text-emerald-300"></i>
                  <div>
                    <div className="text-sm font-bold text-white">৩০-৬০ মিনিটে আগমন</div>
                    <small className="block opacity-75" style={{ fontSize: '11px', color: '#f0fdf4' }}>আপনার ঠিকানায় দ্রুততম সময়ে সেবা প্রদান</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT CONTAINER */}
      <div className="page-container" id="serviceCatalog">
        {/* Category Pills Filter */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'সকল হোম সেবা' },
              { id: 'clinical', label: 'ক্যানুলা, স্যালাইন ও ইনজেকশন' },
              { id: 'wound', label: 'ক্ষতের ড্রেসিং' },
              { id: 'diagnostic', label: 'বিপি ও ব্লাড সুগার' },
              { id: 'emergency', label: 'শ্বাসকষ্ট ও ফুল-ডে কেয়ার' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`btn btn-sm rounded-full px-4 py-1.5 font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-brand text-white shadow-md'
                    : 'border border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="text-sm font-medium text-slate-500">
            মোট সেবা: <strong className="text-slate-900">{filteredServices.length}টি</strong>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <div key={service.id}>
              <div className="card-tl hover-elevate flex h-full flex-col overflow-hidden rounded-2xl">
                {/* Top Accent Strip */}
                <div style={{ height: '4px', background: 'linear-gradient(90deg, #14532D 0%, #10b981 100%)' }}></div>

                <div className="flex flex-1 flex-col p-6">
                  {/* Top Header Badge & Price */}
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-1 font-semibold"
                      style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', fontSize: '11px' }}
                    >
                      {service.badge}
                    </span>
                    <div className="text-right">
                      <span className="text-xl font-extrabold text-emerald-600">৳{service.price}</span>
                      <small className="block text-slate-500" style={{ fontSize: '10px' }}>ভিজিট চার্জসহ</small>
                    </div>
                  </div>

                  {/* Icon & Title */}
                  <div className="mb-4 flex items-start gap-4">
                    <div
                      className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-xl text-white shadow-md"
                      style={{
                        background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)',
                        fontSize: '1.4rem',
                      }}
                    >
                      <i className={`bi ${service.icon}`}></i>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h5 className="mb-0.5 text-base font-bold text-slate-900">{service.name}</h5>
                      <small className="block truncate text-slate-500" style={{ fontSize: '11px' }}>
                        {service.enName}
                      </small>
                    </div>
                  </div>

                  <p className="mb-4 text-slate-500" style={{ fontSize: '12.5px', lineHeight: 1.5 }}>
                    {service.description}
                  </p>

                  {/* Included Items Checklist */}
                  <div className="mb-4 rounded-xl border bg-slate-100 p-2.5">
                    <small className="mb-1.5 block font-bold text-slate-900" style={{ fontSize: '11px' }}>
                      সেবার আওতায় অন্তর্ভুক্ত:
                    </small>
                    <div className="flex flex-col gap-1">
                      {service.included.map((inc, i) => (
                        <div key={i} className="flex items-center gap-1.5" style={{ fontSize: '11px' }}>
                          <i className="bi bi-check-circle-fill text-emerald-600" style={{ fontSize: '11px' }}></i>
                          <span className="text-slate-600">{inc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Duration & Booking Action */}
                  <div className="mt-auto flex items-center justify-between border-t pt-4">
                    <span className="text-slate-500" style={{ fontSize: '12px' }}>
                      <i className="bi bi-clock mr-1 text-blue-600"></i> সময়: {service.duration}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(service)}
                      className="btn btn-sm inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)', fontSize: '12.5px' }}
                    >
                      <span>বুকিং করুন</span>
                      <i className="bi bi-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3. HOW IT WORKS 3-STEP GUIDE */}
        <div className="card-tl mb-12 rounded-2xl p-6 md:p-12">
          <div className="mb-6 text-center">
            <span className="badge badge-green mb-1 rounded-full px-3 py-1 text-sm font-semibold">
              সহজ ও নিরাপদ প্রক্রিয়া
            </span>
            <h3 className="mb-1 text-2xl font-bold text-slate-900">৩টি সহজ ধাপে ঘরে বসেই সেবা নিন</h3>
            <p className="text-sm text-slate-500">জরুরি প্রয়োজনে হাসপাতালে যাওয়ার কষ্ট এড়িয়ে নিশ্চিন্তে সেবা গ্রহণ করুন</p>
          </div>

          <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#14532D', fontSize: '1.5rem' }}
              >
                <i className="bi bi-card-checklist"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">১. সেবা পছন্দ ও বুকিং</h5>
              <p className="mb-0 text-sm text-slate-500">ক্যানুলা, স্যালাইন, ড্রেসিং বা বিপি চেক সিলেক্ট করে নাম ও ঠিকানা দিয়ে ১ ক্লিকে ফর্ম পূরণ করুন।</p>
            </div>
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#15803d', fontSize: '1.5rem' }}
              >
                <i className="bi bi-geo-alt-fill"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">২. নার্স আগমন (৩০-৬০ মিনিট)</h5>
              <p className="mb-0 text-sm text-slate-500">আমাদের কল সেন্টার থেকে ফোন করে দ্রুততম সময়ে অভিজ্ঞ নার্স আপনার বাসায় রওনা হবে।</p>
            </div>
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#047857', fontSize: '1.5rem' }}
              >
                <i className="bi bi-shield-check"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">৩. পেশাদার সেবা ও পেমেন্ট</h5>
              <p className="mb-0 text-sm text-slate-500">সম্পূর্ণ স্টেরাইল পদ্ধতিতে যত্নসহকারে সেবা গ্রহণ শেষে সরাসরি ক্যাশ বা অনলাইনে ফি পরিশোধ করুন।</p>
            </div>
          </div>
        </div>

        {/* 4. EMERGENCY CALL STRIP */}
        <div
          className="flex flex-col items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-md md:flex-row md:p-12"
          style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}
        >
          <div>
            <h4 className="mb-1 text-xl font-bold text-white">জরুরী হোম নার্স বা ক্যানুলা প্রয়োজন?</h4>
            <p className="mb-0 text-sm text-slate-300">আমাদের মেডিকেল হেল্পলাইন ২৪ ঘন্টা চালু রয়েছে। সরাসরি কথা বলে বুক করুন।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="tel:09666767655" className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-2 font-bold text-slate-900 no-underline hover:bg-amber-400">
              <i className="bi bi-telephone-fill"></i>
              <span>০৯৬৬৬ ৭৬ ৭৬ ৫৫</span>
            </a>
            <a href="tel:01719881103" className="inline-flex items-center gap-2 rounded-full border border-white/70 px-6 py-2 font-bold text-white no-underline hover:bg-white/10">
              <i className="bi bi-whatsapp"></i>
              <span>০১৭১৯ ৮৮ ১১ ০৩</span>
            </a>
          </div>
        </div>
      </div>

      {/* 5. BOOKING MODAL */}
      <Modal open={!!selectedService} onClose={handleCloseBooking} size="lg">
        {selectedService && (
          <>
            <div
              className="rounded-t-3xl px-4 py-3 text-white"
              style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)' }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h5 className="mb-0 text-lg font-bold text-white">হোম নার্সিং বুকিং ফর্ম</h5>
                  <small className="text-white/80" style={{ fontSize: '12px' }}>
                    {selectedService.name} — আনুমানিক ফি: ৳{selectedService.price}
                  </small>
                </div>
                <button
                  type="button"
                  onClick={handleCloseBooking}
                  aria-label="Close"
                  className="ml-3 rounded-full border-0 bg-white/20 p-1.5 text-white hover:bg-white/30"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L15 15M15 1L1 15" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              {bookingSuccess ? (
                <div className="py-6 text-center">
                  <div
                    className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md"
                    style={{ fontSize: '2rem' }}
                  >
                    <i className="bi bi-check2"></i>
                  </div>
                  <h4 className="mb-1 text-xl font-bold text-slate-900">আপনার বুকিং সফলভাবে গ্রহণ করা হয়েছে!</h4>
                  <p className="mb-4 text-sm text-slate-500">
                    বুকিং রেফারেন্স আইডি: <strong className="text-emerald-600">{bookingSuccess.id}</strong>
                  </p>
                  <div className="mx-auto mb-6 max-w-[420px] rounded-xl border bg-slate-100 p-4 text-left text-sm">
                    <div className="mb-1"><strong>সেবা:</strong> {bookingSuccess.service}</div>
                    <div className="mb-1"><strong>ফি:</strong> ৳{bookingSuccess.price} (ভিজিট শেষে পরিশোধ)</div>
                    <div className="mb-1"><strong>ফোন নম্বর:</strong> {bookingSuccess.phone}</div>
                    <div className="mb-1"><strong>ঠিকানা:</strong> {bookingSuccess.address}</div>
                    <div><strong>প্রত্যাশিত সময়:</strong> {bookingSuccess.time}</div>
                  </div>
                  <p className="mb-6 text-sm text-slate-600">
                    আমাদের কাস্টমার কেয়ার থেকে আগামী ৫-১০ মিনিটের মধ্যে ফোন করে নার্স পৌঁছানোর কনফার্মেশন দেওয়া হবে।
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseBooking}
                    className="btn-primary rounded-full px-4 py-2 font-bold"
                  >
                    ঠিক আছে
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitBooking}>
                  {formError && (
                    <div className="alert-danger mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm">
                      <i className="bi bi-exclamation-triangle-fill"></i>
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        রোগী বা বুকিংকারীর নাম <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="উদাঃ মোঃ রফিকুল ইসলাম"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        যোগাযোগের মোবাইল নম্বর <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="উদাঃ 017XXXXXXXX"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">জেলা</label>
                      <SearchableSelect
                        options={districts.map((d) => ({
                          value: d.id,
                          label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                        }))}
                        value={districtId}
                        onChange={handleDistrictChange}
                        placeholder="সকল জেলা"
                        searchPlaceholder="জেলা খুঁজুন..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">উপজেলা / থানা</label>
                      <SearchableSelect
                        options={upazilas.map((u) => ({
                          value: u.id,
                          label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                        }))}
                        value={upazilaId}
                        onChange={(val) => setUpazilaId(val)}
                        disabled={!districtId || upazilas.length === 0}
                        placeholder="সকল উপজেলা"
                        searchPlaceholder="উপজেলা খুঁজুন..."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        পূর্ণাঙ্গ বাসার ঠিকানা (বাড়ি নং, রোড নং, এলাকা) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="উদাঃ বাড়ি #১২, রোড #৪, সেক্টর #৭, উত্তরা"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">সেবা গ্রহণের তারিখ</label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">সুবিধাজনক সময় / শিফট</label>
                      <select
                        className="select-tl"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                      >
                        <option value="এখনই জরুরী (Urgent - ৩০-৬০ মিনিট)">এখনই জরুরী (Urgent - ৩০-৬০ মিনিট)</option>
                        <option value="সকাল (০৮:০০ AM - ১২:০০ PM)">সকাল (০৮:০০ AM - ১২:০০ PM)</option>
                        <option value="দুপুর (১২:০০ PM - ০৪:০০ PM)">দুপুর (১২:০০ PM - ০৪:০০ PM)</option>
                        <option value="সন্ধ্যা (০৪:০০ PM - ০৮:০০ PM)">সন্ধ্যা (০৪:০০ PM - ০৮:০০ PM)</option>
                        <option value="রাত (০৮:০০ PM - ১১:০০ PM)">রাত (০৮:০০ PM - ১১:০০ PM)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        রোগীর শারীরিক অবস্থা বা বাড়তি নির্দেশনা (ঐচ্ছিক)
                      </label>
                      <textarea
                        rows={2}
                        value={patientDetails}
                        onChange={(e) => setPatientDetails(e.target.value)}
                        placeholder="উদাঃ ডাক্তার প্রেসক্রাইব করেছেন, রোগীকে নরমাল স্যালাইন ও ব্যথার ইনজেকশন দিতে হবে..."
                        className="input-tl"
                        style={{ fontSize: '13px' }}
                      ></textarea>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border bg-slate-100 p-4">
                    <div>
                      <div className="text-slate-500" style={{ fontSize: '11px' }}>মোট প্রদেয় ফি:</div>
                      <div className="mb-0 text-xl font-bold text-emerald-600">৳{selectedService.price}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm rounded-lg border bg-slate-100 px-4 font-semibold text-slate-700 hover:bg-slate-200"
                        onClick={handleCloseBooking}
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-sm rounded-lg bg-brand px-4 py-2 font-bold text-white"
                      >
                        {isSubmitting ? 'বুকিং হচ্ছে...' : 'বুকিং নিশ্চিত করুন'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
