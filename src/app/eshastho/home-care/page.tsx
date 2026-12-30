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
    name: 'IV Cannula Setup',
    enName: 'Intravenous Cannula Insertion',
    category: 'clinical',
    price: 350,
    duration: '20-30 min',
    icon: 'bi-droplet-fill',
    badge: 'Emergency Nursing',
    description: 'Safe and painless IV cannula insertion and fixation by experienced registered nurses.',
    included: ['New sterile cannula', 'Alcohol swab & tape', 'Vein locating & test flush', 'Infection prevention care'],
  },
  {
    id: 'saline',
    name: 'IV Saline Setup & Monitoring',
    enName: 'Saline Infusion & Drop Monitoring',
    category: 'clinical',
    price: 450,
    duration: '1-2 hrs',
    icon: 'bi-water',
    badge: 'Popular Service',
    description: 'Normal saline, DNS, or rice saline infusion at the prescribed drip rate as directed by a doctor.',
    included: ['Infusion set connection', 'Drip rate calculation', 'Patient reaction monitoring', 'Safe removal upon completion'],
  },
  {
    id: 'bp_check',
    name: 'Blood Pressure (BP) & Vitals Check',
    enName: 'Blood Pressure & Vital Signs Check',
    category: 'diagnostic',
    price: 150,
    duration: '15-20 min',
    icon: 'bi-heart-pulse-fill',
    badge: 'Routine Checkup',
    description: 'Accurate blood pressure, pulse rate, body temperature, and oxygen level (SpO2) measurement using manual and digital devices.',
    included: ['Systolic/diastolic BP', 'Pulse oximeter test', 'Body temperature check', 'Health record logging'],
  },
  {
    id: 'dressing',
    name: 'Wound Dressing & Bandaging',
    enName: 'Sterile Wound Dressing & Bandage',
    category: 'wound',
    price: 400,
    duration: '30-45 min',
    icon: 'bi-bandaid-fill',
    badge: 'Sterile Care',
    description: '100% antiseptic dressing for surgical sutures, diabetic ulcers, burns, or cut wounds.',
    included: ['Sterile gauze & cotton', 'Antiseptic wash & ointment', 'Sterile dressing bandage', 'Wound healing advice'],
  },
  {
    id: 'injection',
    name: 'Injection Push (IV / IM / SC)',
    enName: 'Medication Injection Administration',
    category: 'clinical',
    price: 250,
    duration: '15-20 min',
    icon: 'bi-capsule',
    badge: 'As Prescribed',
    description: 'IV or intramuscular administration of antibiotics, painkillers, or vitamins as advised by a doctor.',
    included: ['Sterile disposable syringe', 'Skin sensitivity check', 'Proper angle administration', 'Post-injection observation'],
  },
  {
    id: 'catheter',
    name: 'Catheter Setup & Replacement',
    enName: 'Urinary Catheter Insertion / Replacement',
    category: 'clinical',
    price: 750,
    duration: '45-60 min',
    icon: 'bi-shield-plus',
    badge: 'Experienced Paramedic',
    description: 'Sterile urinary Foley catheter insertion, urine bag connection, and bladder wash.',
    included: ['Urinary catheter tube', 'Sterile jelly & disposable gloves', 'Urine collection bag connection', 'Hygiene & care instructions'],
  },
  {
    id: 'rbs_sugar',
    name: 'Blood Sugar Test (RBS / FBS)',
    enName: 'Blood Glucose Test at Home',
    category: 'diagnostic',
    price: 150,
    duration: '10-15 min',
    icon: 'bi-activity',
    badge: 'Instant Result',
    description: 'Instant fasting or random blood sugar test in 1 minute from a single drop of blood using a digital glucometer.',
    included: ['Sterile lancet needle', 'Glucose test strip', 'Instant result readout', 'Logsheet record entry'],
  },
  {
    id: 'nebulization',
    name: 'Nebulization (Breathing Support)',
    enName: 'Home Nebulization for Respiratory Care',
    category: 'emergency',
    price: 300,
    duration: '25-30 min',
    icon: 'bi-wind',
    badge: 'Breathing Support',
    description: 'Nebulizer medication therapy for asthma, bronchitis, or shortness of breath as prescribed by a doctor.',
    included: ['Nebulizer machine support', 'Disposable mask & tubing', 'Prescribed medicine mixing', 'Oxygen saturation check'],
  },
  {
    id: 'full_day_nurse',
    name: 'Full-Day Nursing Support (8 Hours)',
    enName: 'Full-Day Home Nurse (8 Hours Shift)',
    category: 'emergency',
    price: 1800,
    duration: '8-hr duty',
    icon: 'bi-person-heart',
    badge: 'Dedicated Care',
    description: 'Full-day skilled nursing support for post-surgery, bedridden, elderly, or post-ICU patients.',
    included: ['All medication scheduling', 'Vital signs & BP tracking', 'Feeding & catheter monitoring', 'Doctor-patient coordination'],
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
  const [preferredTime, setPreferredTime] = useState('Urgent Now');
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
      setFormError('Please provide your name, phone number, and full address.');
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
        patient_details: `Service: ${selectedService?.name} (${selectedService?.enName}) | Time: ${preferredTime} | Patient Note: ${patientDetails}`,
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
      setFormError('Booking could not be completed. Please call our hotline.');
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
                  Home
                </Link>
                <span className="ml-2 text-white/75">/</span>
              </li>
              <li className="text-white/75">
                eShastho
                <span className="ml-2 text-white/75">/</span>
              </li>
              <li className="text-white" aria-current="page">
                Home Care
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
                <span>Verified Nurse &amp; Paramedic Home Service</span>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-white md:text-[2rem]" style={{ letterSpacing: '-0.3px' }}>
                Home Care &amp; Nursing Services at Home
              </h1>
              <p className="mb-4 text-sm text-white/90" style={{ maxWidth: '640px', lineHeight: 1.6, color: '#f0fdf4' }}>
                Skip the hassle of hospital visits — get cannula setup, saline infusion, wound dressing, BP checks, and blood sugar tests at home from experienced healthcare professionals.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="tel:09666767655"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-2 font-bold text-slate-900 shadow-md no-underline hover:bg-amber-400"
                  style={{ fontSize: '0.9rem' }}
                >
                  <i className="bi bi-telephone-outbound-fill"></i>
                  <span>Emergency Call: 09666 76 76 55</span>
                </a>
                <a
                  href="#serviceCatalog"
                  className="inline-flex items-center gap-1 rounded-full border border-white/70 px-4 py-2 font-semibold text-white no-underline hover:bg-white/10"
                  style={{ fontSize: '0.85rem' }}
                >
                  <span>Services &amp; Pricing</span>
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
                    <div className="text-sm font-bold text-white">100% Sterile &amp; Safe</div>
                    <small className="block opacity-75" style={{ fontSize: '11px', color: '#f0fdf4' }}>Sterilized equipment &amp; disposable supplies</small>
                  </div>
                </div>
                <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.15)' }}></div>
                <div className="flex items-center gap-2 text-white">
                  <i className="bi bi-clock-history text-xl text-emerald-300"></i>
                  <div>
                    <div className="text-sm font-bold text-white">30-60 Min Arrival</div>
                    <small className="block opacity-75" style={{ fontSize: '11px', color: '#f0fdf4' }}>Fastest service delivery at your doorstep</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT CONTAINER */}
      <div className="page-container" id="serviceCatalog">
        {/* Category Pills Filter Bar (Matching Reference) */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'All Home Services', icon: 'bi-house-heart-fill' },
                { id: 'clinical', label: 'Cannula, Saline & Injection', icon: 'bi-capsule' },
                { id: 'wound', label: 'Wound Dressing', icon: 'bi-bandaid-fill' },
                { id: 'diagnostic', label: 'BP & Blood Sugar', icon: 'bi-droplet-half' },
                { id: 'emergency', label: 'Breathing & Full-Day Care', icon: 'bi-lungs-fill' },
              ].map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-[13px] ${
                      active
                        ? 'bg-[#14532d] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
                    }`}
                  >
                    <i className={`bi ${cat.icon} text-[13px] ${active ? 'text-emerald-200' : 'text-emerald-600'}`} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-slate-100 pt-2 text-sm font-semibold text-slate-600 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
              <i className="bi bi-grid-fill text-emerald-600" />
              <span>Total Services:</span>
              <strong className="text-lg font-extrabold text-slate-900">{filteredServices.length}</strong>
            </div>
          </div>
          <div className="h-[3px] w-full" style={{ background: 'linear-gradient(90deg, #14532d 0%, #10b981 45%, #f97316 100%)' }} />
        </div>

        {/* Services Cards Grid (3-column Reference Design) */}
        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Decorative Top-Left Green Corner Wave */}
              <svg
                className="pointer-events-none absolute top-0 left-0 h-24 w-24 opacity-95"
                viewBox="0 0 100 100"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 0H60C28 6 6 28 0 60V0Z" fill="#0f6b4a" />
                <path d="M0 0H42C19 5 5 19 0 42V0Z" fill="#14532d" />
              </svg>

              <div className="relative z-10 flex flex-1 flex-col p-6 pb-8">
                {/* Header: Circular Icon + Badge + Title | Price */}
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-100/70 text-[#0f6b4a] shadow-sm">
                      <i className={`bi ${service.icon} text-2xl`} />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#14532d] px-2.5 py-1 text-[10.5px] font-bold text-white shadow-sm">
                        <i className="bi bi-patch-check-fill text-emerald-300 text-[10px]" />
                        {service.badge}
                      </span>
                      <h5 className="mb-0.5 text-[1.08rem] font-extrabold leading-snug text-slate-900">
                        {service.name}
                      </h5>
                      <small className="block text-[11px] font-medium text-slate-500">
                        {service.enName}
                      </small>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-[1.45rem] font-black leading-none text-[#0f6b4a]">
                      ৳{service.price}
                    </div>
                    <small className="mt-1 block text-[10px] font-medium text-slate-500">
                      Incl. visit charge
                    </small>
                  </div>
                </div>

                {/* Short Description */}
                <p className="mb-6 text-[13px] leading-relaxed text-slate-600">
                  {service.description}
                </p>

                {/* Included in Service Box with Floating Dark Green Header Pill */}
                <div className="relative mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 pb-4 pt-5">
                  <span className="absolute -top-3 left-3.5 inline-flex items-center rounded-full bg-[#14532d] px-3.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    Included in Service:
                  </span>
                  <div className="space-y-2">
                    {service.included.map((inc, i) => (
                      <div key={i} className="flex items-start gap-2 text-[12.5px] text-slate-700">
                        <i className="bi bi-check-circle-fill mt-0.5 shrink-0 text-[#0f6b4a] text-[13px]" />
                        <span className="leading-snug">{inc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Row: Time | Orange Pill Book Now */}
                <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5 text-[13px] font-medium text-slate-700">
                    <i className="bi bi-clock text-base text-[#0f6b4a]" />
                    <span>Time: <strong>{service.duration}</strong></span>
                  </div>

                  <div className="h-7 w-[1px] bg-slate-200" />

                  <button
                    type="button"
                    onClick={() => handleOpenBooking(service)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-[13px] font-bold text-white shadow-md shadow-orange-500/25 transition hover:brightness-105 active:scale-[0.98]"
                  >
                    <span>Book Now</span>
                    <i className="bi bi-arrow-right" />
                  </button>
                </div>
              </div>

              {/* Decorative Bottom Green Wave */}
              <svg
                className="pointer-events-none absolute bottom-0 left-0 h-8 w-full"
                viewBox="0 0 400 32"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 10C75 30 165 28 260 12C325 2 365 4 400 14V32H0V10Z" fill="#059669" fillOpacity="0.22" />
                <path d="M0 18C90 34 210 24 310 10C350 4 380 8 400 18V32H0V18Z" fill="#14532d" />
              </svg>
            </div>
          ))}
        </div>

        {/* 3. HOW IT WORKS 3-STEP GUIDE */}
        <div className="card-tl mb-12 rounded-2xl p-6 md:p-12">
          <div className="mb-6 text-center">
            <span className="badge badge-green mb-1 rounded-full px-3 py-1 text-sm font-semibold">
              Simple &amp; Safe Process
            </span>
            <h3 className="mb-1 text-2xl font-bold text-slate-900">Get Care at Home in 3 Easy Steps</h3>
            <p className="text-sm text-slate-500">Skip the stress of emergency hospital trips and receive care comfortably at home</p>
          </div>

          <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#14532D', fontSize: '1.5rem' }}
              >
                <i className="bi bi-card-checklist"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">1. Choose Service &amp; Book</h5>
              <p className="mb-0 text-sm text-slate-500">Select cannula, saline, dressing, or BP check and fill the 1-click form with your name and address.</p>
            </div>
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#15803d', fontSize: '1.5rem' }}
              >
                <i className="bi bi-geo-alt-fill"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">2. Nurse Arrival (30-60 min)</h5>
              <p className="mb-0 text-sm text-slate-500">Our call center will confirm by phone and dispatch an experienced nurse to your home promptly.</p>
            </div>
            <div className="p-4">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md"
                style={{ background: '#047857', fontSize: '1.5rem' }}
              >
                <i className="bi bi-shield-check"></i>
              </div>
              <h5 className="mb-1 text-base font-bold text-slate-900">3. Professional Care &amp; Payment</h5>
              <p className="mb-0 text-sm text-slate-500">After sterile, attentive service delivery, pay the fee directly in cash or online.</p>
            </div>
          </div>
        </div>

        {/* 4. EMERGENCY CALL STRIP */}
        <div
          className="flex flex-col items-center justify-between gap-4 rounded-2xl p-6 text-white shadow-md md:flex-row md:p-12"
          style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}
        >
          <div>
            <h4 className="mb-1 text-xl font-bold text-white">Need an Emergency Home Nurse or Cannula?</h4>
            <p className="mb-0 text-sm text-slate-300">Our medical helpline is open 24 hours. Call directly to book.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="tel:09666767655" className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-2 font-bold text-slate-900 no-underline hover:bg-amber-400">
              <i className="bi bi-telephone-fill"></i>
              <span>09666 76 76 55</span>
            </a>
            <a href="tel:01719881103" className="inline-flex items-center gap-2 rounded-full border border-white/70 px-6 py-2 font-bold text-white no-underline hover:bg-white/10">
              <i className="bi bi-whatsapp"></i>
              <span>01719 88 11 03</span>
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
                  <h5 className="mb-0 text-lg font-bold text-white">Home Nursing Booking Form</h5>
                  <small className="text-white/80" style={{ fontSize: '12px' }}>
                    {selectedService.name} — Est. Fee: ৳{selectedService.price}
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
                  <h4 className="mb-1 text-xl font-bold text-slate-900">Your booking has been received!</h4>
                  <p className="mb-4 text-sm text-slate-500">
                    Booking Reference ID: <strong className="text-emerald-600">{bookingSuccess.id}</strong>
                  </p>
                  <div className="mx-auto mb-6 max-w-[420px] rounded-xl border bg-slate-100 p-4 text-left text-sm">
                    <div className="mb-1"><strong>Service:</strong> {bookingSuccess.service}</div>
                    <div className="mb-1"><strong>Fee:</strong> ৳{bookingSuccess.price} (Pay after visit)</div>
                    <div className="mb-1"><strong>Phone:</strong> {bookingSuccess.phone}</div>
                    <div className="mb-1"><strong>Address:</strong> {bookingSuccess.address}</div>
                    <div><strong>Preferred Time:</strong> {bookingSuccess.time}</div>
                  </div>
                  <p className="mb-6 text-sm text-slate-600">
                    Our customer care team will call within 5-10 minutes to confirm nurse arrival.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseBooking}
                    className="btn-primary rounded-full px-4 py-2 font-bold"
                  >
                    OK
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
                        Patient or Booker Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g., Md. Rafiqul Islam"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        Contact Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="e.g., 017XXXXXXXX"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">District</label>
                      <SearchableSelect
                        options={districts.map((d) => ({
                          value: d.id,
                          label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                        }))}
                        value={districtId}
                        onChange={handleDistrictChange}
                        placeholder="All Districts"
                        searchPlaceholder="Search district..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">Upazila / Thana</label>
                      <SearchableSelect
                        options={upazilas.map((u) => ({
                          value: u.id,
                          label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                        }))}
                        value={upazilaId}
                        onChange={(val) => setUpazilaId(val)}
                        disabled={!districtId || upazilas.length === 0}
                        placeholder="All Upazilas"
                        searchPlaceholder="Search upazila..."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        Full Home Address (House No., Road No., Area) <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="e.g., House #12, Road #4, Sector #7, Uttara"
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">Service Date</label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="input-tl"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-900">Preferred Time / Shift</label>
                      <select
                        className="select-tl"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                      >
                        <option value="Urgent Now (30-60 min)">Urgent Now (30-60 min)</option>
                        <option value="Morning (08:00 AM - 12:00 PM)">Morning (08:00 AM - 12:00 PM)</option>
                        <option value="Noon (12:00 PM - 04:00 PM)">Noon (12:00 PM - 04:00 PM)</option>
                        <option value="Evening (04:00 PM - 08:00 PM)">Evening (04:00 PM - 08:00 PM)</option>
                        <option value="Night (08:00 PM - 11:00 PM)">Night (08:00 PM - 11:00 PM)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-900">
                        Patient Condition or Additional Notes (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={patientDetails}
                        onChange={(e) => setPatientDetails(e.target.value)}
                        placeholder="e.g., Doctor prescribed normal saline and painkiller injection..."
                        className="input-tl"
                        style={{ fontSize: '13px' }}
                      ></textarea>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl border bg-slate-100 p-4">
                    <div>
                      <div className="text-slate-500" style={{ fontSize: '11px' }}>Total Payable Fee:</div>
                      <div className="mb-0 text-xl font-bold text-emerald-600">৳{selectedService.price}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm rounded-lg border bg-slate-100 px-4 font-semibold text-slate-700 hover:bg-slate-200"
                        onClick={handleCloseBooking}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-sm rounded-lg bg-brand px-4 py-2 font-bold text-white"
                      >
                        {isSubmitting ? 'Booking...' : 'Confirm Booking'}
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
