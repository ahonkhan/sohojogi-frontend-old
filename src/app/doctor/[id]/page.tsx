"use client";

import React, { useEffect, useState, use, useRef, Suspense } from 'react';
import Link from 'next/link';
import { Skeleton } from '@/components/common/Skeleton';
import { doctorApi, publicAppointmentApi, advertisementApi } from '@/lib/api';
import DoctorCard from '@/components/DoctorCard';
import { useUIStore } from '@/store/uiStore';

function DoctorDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const doctorSlug = unwrappedParams.id;

  const openLoginModal = useUIStore((s) => s.openModal);

  const [doctor, setDoctor] = useState<any>(null);
  const [selectedChamber, setSelectedChamber] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [availability, setAvailability] = useState<any>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [loading, setLoading] = useState(true);

  // Advertisements state
  const [advertisements, setAdvertisements] = useState<any[]>([]);
  const [activeAdIndex, setActiveAdIndex] = useState(0);

  // Patient Booking form state
  const [patientSlotCategory, setPatientSlotCategory] = useState<'general' | 'new' | 'old'>('general');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientType, setPatientType] = useState<'new' | 'old'>('new');
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Similar Doctors state
  const [similarDoctors, setSimilarDoctors] = useState<any[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const similarSliderRef = useRef<HTMLDivElement>(null);

  const scrollSimilarLeft = () => {
    if (similarSliderRef.current) {
      similarSliderRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollSimilarRight = () => {
    if (similarSliderRef.current) {
      similarSliderRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const loadSimilarDoctors = async (currentDoctor: any) => {
    try {
      setLoadingSimilar(true);
      let list: any[] = [];

      // 1. First try matching doctor's specializations
      const specIds = (currentDoctor.specializations || []).map((s: any) => s.id).filter(Boolean);
      if (specIds.length > 0) {
        const res = await doctorApi.getAll({ specialization_id: specIds.join(','), per_page: 12 });
        const docs = res.data || [];
        list = docs.filter((d: any) => d.id !== currentDoctor.id && d.slug !== currentDoctor.slug);
      }

      // 2. If fewer than 4, match by department
      if (list.length < 4 && currentDoctor.department) {
        const deptRes = await doctorApi.getAll({ department: currentDoctor.department, per_page: 12 });
        const deptDocs = (deptRes.data || []).filter(
          (d: any) => d.id !== currentDoctor.id && d.slug !== currentDoctor.slug && !list.some((existing: any) => existing.id === d.id)
        );
        list = [...list, ...deptDocs];
      }

      setSimilarDoctors(list.slice(0, 8));
    } catch (err) {
      console.error("Failed to load similar doctors:", err);
    } finally {
      setLoadingSimilar(false);
    }
  };

  useEffect(() => {
    async function loadDoctor() {
      try {
        setLoading(true);
        const data = await doctorApi.getBySlug(doctorSlug);
        setDoctor(data);
        if (data.chambers && data.chambers.length > 0) {
          setSelectedChamber(data.chambers[0]);
        }
        loadSimilarDoctors(data);

        // Fetch active doctor + platform advertisements
        try {
          const ads = await advertisementApi.getForDoctor(doctorSlug);
          if (ads && ads.length > 0) {
            setAdvertisements(ads);
            // Record impressions for all visible ads in carousel
            advertisementApi.recordImpression(ads.map((a: any) => a.id));
          }
        } catch (adError) {
          console.error("Failed to load advertisements:", adError);
        }
      } catch (err) {
        console.error("Error loading doctor:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDoctor();
  }, [doctorSlug]);

  // Auto rotate advertisements every 5 seconds if multiple ads exist
  useEffect(() => {
    if (advertisements.length <= 1) return;
    const interval = setInterval(() => {
      setActiveAdIndex((prev) => (prev + 1) % advertisements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [advertisements.length]);

  const handleAdClick = (ad: any) => {
    if (ad?.id) {
      advertisementApi.recordClick(ad.id);
    }
  };

  // Set default appointment date to next valid date
  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    const tomorrow = today.toISOString().split('T')[0];
    setSelectedDate(tomorrow);
  }, []);

  // When chamber or date changes, check schedule availability
  useEffect(() => {
    if (!selectedChamber || !selectedDate) return;

    async function checkAvailability() {
      try {
        setCheckingAvailability(true);
        setBookingSuccess(null);
        setSelectedSlot(null);
        const res = await doctorApi.getChamberAvailability(selectedChamber.id, selectedDate);
        setAvailability(res);
      } catch (err) {
        console.error("Availability error:", err);
        setAvailability(null);
      } finally {
        setCheckingAvailability(false);
      }
    }

    checkAvailability();
  }, [selectedChamber, selectedDate]);

  useEffect(() => {
    if (!selectedChamber) return;
    if (selectedChamber.slot_mode === 'typed') {
      setPatientSlotCategory('new');
      setPatientType('new');
    } else {
      setPatientSlotCategory('general');
    }
    setSelectedSlot(null);
  }, [selectedChamber]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChamber || !selectedDate) return;

    try {
      setSubmittingBooking(true);
      setBookingError(null);

      // Require slot selection if slots are available
      if (availability?.slots && availability.available_count > 0 && !selectedSlot) {
        setBookingError('অনুগ্রহ করে নিচের চার্ট থেকে আপনার পছন্দের একটি ফাঁকা সিরিয়াল নির্বাচন করুন।');
        setSubmittingBooking(false);
        return;
      }

      const res = await publicAppointmentApi.book({
        chamber_id: selectedChamber.id,
        appointment_date: selectedDate,
        serial_number: selectedSlot || undefined,
        patient_name: patientName,
        patient_phone: patientPhone,
        patient_gender: 'other',
        patient_type: patientType,
      });

      setBookingSuccess({
        tracking_id: res.data?.appointment_number,
        serial_number: res.data?.serial_number,
        date: res.data?.appointment_date,
        chamber_name: res.data?.chamber_name,
        patient_name: res.data?.patient_name,
        fee: res.data?.consultation_fee,
      });
    } catch (err: any) {
      console.error('Booking failed:', err);
      const errors = err.response?.data?.errors;
      if (errors) {
        setBookingError(Object.values(errors).flat()[0] as string);
      } else {
        setBookingError(err.response?.data?.message || 'সিরিয়াল বুকিং ব্যর্থ হয়েছে।');
      }
    } finally {
      setSubmittingBooking(false);
    }
  };

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      let hours = parseInt(parts[0], 10);
      const mins = parts[1];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${hours}:${mins} ${ampm}`;
    }
    return timeStr;
  };

  const getWorkingDaysSummary = (chamber: any) => {
    if (!chamber?.schedules || chamber.schedules.length === 0) {
      return 'সরাসরি চেম্বারে যোগাযোগ করুন';
    }
    const activeSchedules = chamber.schedules.filter((s: any) => s.is_active !== false);
    if (activeSchedules.length === 0) return 'চেম্বার শিডিউল আপডেট হচ্ছে';

    // Group days by timing
    const timeGroups: Record<string, string[]> = {};
    for (const sched of activeSchedules) {
      const timeKey = sched.start_time && sched.end_time
        ? `${formatTime(sched.start_time)} - ${formatTime(sched.end_time)}`
        : 'নিয়মিত সময়';
      if (!timeGroups[timeKey]) timeGroups[timeKey] = [];
      if (!timeGroups[timeKey].includes(sched.day_of_week)) {
        timeGroups[timeKey].push(sched.day_of_week);
      }
    }

    return Object.entries(timeGroups)
      .map(([time, days]) => `${days.join(', ')} (${time})`)
      .join(' | ');
  };

  const getChamberTarget = (chamber: any) => {
    if (!chamber) return null;
    // 1. Hospital link
    if (chamber.hospital?.slug) {
      return {
        url: `/eshastho/hospitals/${chamber.hospital.slug}`,
        name: chamber.hospital.name || chamber.name,
        type: 'hospital',
        label: 'হাসপাতাল',
      };
    }
    if (chamber.hospital?.id || chamber.hospital_id) {
      const hid = chamber.hospital?.id || chamber.hospital_id;
      return {
        url: `/eshastho/hospitals/${hid}`,
        name: chamber.hospital?.name || chamber.name,
        type: 'hospital',
        label: 'হাসপাতাল',
      };
    }

    // 2. Diagnostic link
    if (chamber.diagnostic?.slug) {
      return {
        url: `/eshastho/diagnostic-centers/${chamber.diagnostic.slug}`,
        name: chamber.diagnostic.name || chamber.name,
        type: 'diagnostic',
        label: 'ডায়াগনস্টিক সেন্টার',
      };
    }
    if (chamber.diagnostic?.id || chamber.diagnostic_id) {
      const did = chamber.diagnostic?.id || chamber.diagnostic_id;
      return {
        url: `/eshastho/diagnostic-centers/${did}`,
        name: chamber.diagnostic?.name || chamber.name,
        type: 'diagnostic',
        label: 'ডায়াগনস্টিক সেন্টার',
      };
    }

    // 3. Fallback by chamber_type or name keywords
    if (chamber.chamber_type === 'hospital' || /hospital|হাসপাতাল/i.test(chamber.name)) {
      return {
        url: `/eshastho/hospitals`,
        name: chamber.name,
        type: 'hospital',
        label: 'হাসপাতাল',
      };
    }
    if (chamber.chamber_type === 'diagnostic' || /diagnostic|ডায়াগনস্টিক|lab|ল্যাব/i.test(chamber.name)) {
      return {
        url: `/eshastho/diagnostic-centers`,
        name: chamber.name,
        type: 'diagnostic',
        label: 'ডায়াগনস্টিক সেন্টার',
      };
    }

    return null;
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-5">
        <div className="card-tl mb-6 border-0 bg-white p-4 sm:p-6">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
            <div className="skeleton-circle h-[110px] w-[110px] shrink-0" />
            <div className="w-full flex-1">
              <Skeleton width="45%" height="28px" className="mb-2" />
              <Skeleton width="60%" height="16px" className="mb-2" />
              <Skeleton width="35%" height="14px" className="mb-3" />
              <Skeleton width="30%" height="28px" borderRadius="100px" />
            </div>
          </div>
        </div>
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="card-tl p-4">
              <Skeleton height="140px" borderRadius="12px" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="mx-auto w-full max-w-[1240px] px-4 py-10 text-center sm:px-5">
        <h4 className="text-xl font-bold text-slate-900">ডাক্তার খুঁজে পাওয়া যায়নি</h4>
        <Link href="/doctor" className="btn-sm btn-outline-success mt-4">
          ডাক্তারদের তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-5">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
            <li><Link href="/" className="text-slate-500 hover:text-brand">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/doctor" className="text-slate-500 hover:text-brand">Doctors</Link></li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-slate-900" aria-current="page">{doctor.name}</li>
          </ol>
        </nav>

        {/* Main 2-Column Section: Left Doctor Profile | Right Schedules & Booking */}
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT COLUMN: Doctor Profile */}
          <div className="lg:col-span-6 space-y-6">
            {/* Deep Green Gradient Profile Card matching user design */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c4a34] via-[#093c2a] to-[#05281c] p-6 sm:p-7 text-white shadow-lg">
              {/* Soft decorative glow */}
              <div className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-emerald-500/10 blur-2xl" />

              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-6">
                {/* Doctor Avatar with circular double-ring border */}
                <div className="shrink-0 text-center">
                  <div className="mx-auto flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-4 border-white/20 bg-white/10 p-1 shadow-md overflow-hidden">
                    <img
                      src={doctor.profile_photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=047857&color=ffffff&size=200&bold=true`}
                      alt={doctor.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>
                </div>

                {/* Doctor Details */}
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  {/* Name & Verified Badge */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {doctor.name}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-500/20 px-2.5 py-0.5 text-xs font-semibold text-sky-200">
                      <i className="bi bi-patch-check-fill text-sky-300" />
                      Verified
                    </span>
                  </div>

                  {/* Designation */}
                  <p className="mt-1 text-sm sm:text-base font-semibold text-emerald-100/90">
                    {doctor.designation || 'Specialist Consultant'}
                  </p>

                  {/* Degrees */}
                  <p className="mt-1 text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
                    <strong className="text-white font-semibold">Degrees:</strong>{' '}
                    {doctor.qualifications && doctor.qualifications.length > 0
                      ? doctor.qualifications.map((q: any) => `${q.degree}${q.institute ? ` (${q.institute})` : ''}`).join(', ')
                      : 'MBBS, FCPS, MD'}
                  </p>

                  {/* Badges row: Department, Exp, BMDC */}
                  <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
                    {doctor.department && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-900/40 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                        <i className="bi bi-hospital text-emerald-300" />
                        {doctor.department}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-900/40 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                      <i className="bi bi-briefcase text-emerald-300" />
                      {doctor.experience_years ? `${doctor.experience_years} Years Exp.` : '10+ Years Exp.'}
                    </span>
                    {doctor.bmdc_number && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-900/40 px-2.5 py-1 text-xs font-semibold text-emerald-100">
                        <i className="bi bi-shield-check text-emerald-300" />
                        BMDC: {doctor.bmdc_number}
                      </span>
                    )}
                  </div>

                  {/* Specialties */}
                  <p className="mt-3 text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
                    <strong className="text-white font-semibold">Specialties:</strong>{' '}
                    {doctor.specializations && doctor.specializations.length > 0
                      ? doctor.specializations.map((s: any) => s.bn_name || s.name).join(', ')
                      : 'General Healthcare, Specialized Medicine'}
                  </p>

                  {/* Fee boxes at bottom */}
                  <div className="mt-5 pt-4 border-t border-emerald-700/50 flex flex-wrap justify-center sm:justify-start gap-3">
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-2.5 min-w-[125px]">
                      <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">
                        NEW PATIENT
                      </span>
                      <strong className="text-lg sm:text-xl font-extrabold text-white">
                        ৳ {selectedChamber?.new_patient_fee ?? doctor.new_patient_visit_fee ?? '0.00'}
                      </strong>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-4 py-2.5 min-w-[125px]">
                      <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">
                        RETURN FEE
                      </span>
                      <strong className="text-lg sm:text-xl font-extrabold text-white">
                        ৳ {selectedChamber?.old_patient_fee ?? doctor.return_patient_visit_fee ?? '0.00'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Doctor Bio (About) */}
            {doctor.bio && (
              <div className="card-tl border-0 bg-white p-5 sm:p-6 shadow-sm">
                <h5 className="mb-2 text-base font-bold text-slate-900 flex items-center gap-2">
                  <i className="bi bi-info-circle-fill text-emerald-600" />
                  ডাক্তার পরিচিতি (About Doctor)
                </h5>
                <p className="mb-0 text-sm leading-relaxed text-slate-600">
                  {doctor.bio}
                </p>
              </div>
            )}

            {/* Doctor / Platform Promotional Advertisement Card */}
            {advertisements && advertisements.length > 0 && (
              <div className="card-tl overflow-hidden border-0 transition-all shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
                  <h6 className="mb-0 inline-flex items-center gap-2 text-[0.95rem] font-bold text-slate-900">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <i className="bi bi-megaphone-fill text-[0.85rem]"></i>
                    </span>
                    প্রমোশন ও স্বাস্থ্য সেবা
                  </h6>
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[0.72rem] font-semibold text-slate-600">
                    স্পন্সরড
                  </span>
                </div>

                <div className="relative">
                  {(() => {
                    const currentAd = advertisements[activeAdIndex] || advertisements[0];
                    return (
                      <div>
                        <div className="relative h-[180px] w-full overflow-hidden bg-slate-50">
                          <img
                            src={currentAd.image_url || currentAd.image}
                            alt={currentAd.title}
                            className="h-full w-full object-cover transition-transform duration-[400ms]"
                          />
                          {advertisements.length > 1 && (
                            <div className="absolute right-2 top-2 rounded-full bg-slate-900/75 px-2 py-1 text-[0.7rem] font-bold text-white">
                              {activeAdIndex + 1} / {advertisements.length}
                            </div>
                          )}
                        </div>

                        <div className="p-4">
                          <div className="mb-2">
                            <span className="inline-flex items-center rounded-md bg-brand/10 px-2.5 py-1 text-[0.72rem] font-semibold text-brand">
                              Featured Offer
                            </span>
                          </div>

                          <h5 className="mb-2 text-[1.1rem] font-bold leading-[1.35] text-slate-900">
                            {currentAd.title}
                          </h5>

                          {currentAd.description && (
                            <p className="mb-3 text-xs leading-[1.6] text-slate-500">
                              {currentAd.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                            <a
                              href={currentAd.destination_url}
                              target={currentAd.open_new_tab ? '_blank' : '_self'}
                              rel="noopener noreferrer"
                              onClick={() => handleAdClick(currentAd)}
                              className="btn-sm inline-flex items-center gap-1.5 bg-brand px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-brand-deep text-xs"
                            >
                              <span>{currentAd.cta_text || 'বিস্তারিত দেখুন'}</span>
                              <i className="bi bi-arrow-right text-[0.85rem]"></i>
                            </a>

                            {advertisements.length > 1 && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveAdIndex((prev) => (prev - 1 + advertisements.length) % advertisements.length)}
                                  className="icon-btn h-7 w-7 rounded-full p-0"
                                  aria-label="Previous Ad"
                                >
                                  <i className="bi bi-chevron-left text-[0.75rem]"></i>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveAdIndex((prev) => (prev + 1) % advertisements.length)}
                                  className="icon-btn h-7 w-7 rounded-full p-0"
                                  aria-label="Next Ad"
                                >
                                  <i className="bi bi-chevron-right text-[0.75rem]"></i>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {advertisements.length > 1 && (
                  <div className="flex justify-center gap-1.5 border-t border-slate-100 bg-slate-100 py-2">
                    {advertisements.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        onClick={() => setActiveAdIndex(dotIdx)}
                        className={`h-1.5 cursor-pointer rounded-full border-0 p-0 transition-all duration-[250ms] ${
                          activeAdIndex === dotIdx ? 'w-[18px] bg-brand' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                        }`}
                        aria-label={`Slide ${dotIdx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Appointment System & Chamber Details */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
              {/* Green Header Banner matching reference */}
              <div className="bg-gradient-to-r from-emerald-700 to-emerald-800 p-4 sm:p-5 text-white">
                <div className="flex items-center gap-2.5">
                  <i className="bi bi-calendar3 text-xl text-emerald-200" />
                  <div>
                    <h4 className="mb-0.5 text-base sm:text-lg font-bold text-white">
                      Doctor Schedules &amp; Booking
                    </h4>
                    <p className="mb-0 text-xs text-emerald-100/90">
                      {doctor.chambers && doctor.chambers.length > 0
                        ? 'অনলাইন সিরিয়াল বুকিং ও চেম্বার সময়সূচী'
                        : 'Online booking is not available. Please call to book an appointment.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chamber Details & Booking Form Body */}
              <div className="p-5 sm:p-6">
                {/* Chamber selector if multiple chambers */}
                {doctor.chambers && doctor.chambers.length > 1 && (
                  <div className="mb-4">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      চেম্বার নির্বাচন করুন:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {doctor.chambers.map((ch: any) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setSelectedChamber(ch)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                            selectedChamber?.id === ch.id
                              ? 'bg-emerald-700 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {ch.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Selected Chamber Box with Comma-Separated Working Days & Hospital/Diagnostic Link */}
                {selectedChamber ? (
                  (() => {
                    const target = getChamberTarget(selectedChamber);
                    return (
                      <div className="mb-5 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-all hover:border-emerald-200">
                        <div className="flex items-start gap-2.5">
                          {target ? (
                            <Link
                              href={target.url}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition-colors shadow-2xs"
                              title={`${target.label} প্রোফাইল দেখুন`}
                            >
                              <i className={target.type === 'diagnostic' ? 'bi bi-clipboard2-pulse-fill text-base' : 'bi bi-hospital-fill text-base'} />
                            </Link>
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                              <i className="bi bi-hospital-fill text-base" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              {target ? (
                                <Link
                                  href={target.url}
                                  className="group inline-flex items-center gap-1.5 text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                                  title={`${target.label} প্রোফাইল দেখুন`}
                                >
                                  <span className="truncate">{selectedChamber.name}</span>
                                  <i className="bi bi-box-arrow-up-right text-xs text-emerald-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </Link>
                              ) : (
                                <h5 className="mb-0 text-base font-bold text-slate-900 truncate">
                                  {selectedChamber.name}
                                </h5>
                              )}

                              {target && (
                                <Link
                                  href={target.url}
                                  className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-all shadow-2xs"
                                >
                                  <span>{target.label} প্রোফাইল</span>
                                  <i className="bi bi-arrow-right text-[10px]" />
                                </Link>
                              )}
                            </div>

                            <p className="mb-0 text-xs text-slate-500 flex items-center gap-1 mt-1">
                              <i className="bi bi-geo-alt-fill text-slate-400 text-xs" />
                              <span>{selectedChamber.address}</span>
                            </p>
                          </div>
                        </div>

                        {/* Comma-Separated Working Days (No bulky table) */}
                        <div className="mt-3.5 border-t border-slate-200/80 pt-3">
                          <div className="flex items-start gap-2">
                            <i className="bi bi-clock-history text-emerald-600 mt-0.5 text-sm" />
                            <div className="flex-1">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                                Availability:
                              </span>
                              <p className="text-xs sm:text-sm font-semibold text-slate-800 mb-0">
                                {getWorkingDaysSummary(selectedChamber)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="rounded-xl bg-amber-50 p-4 text-xs text-amber-800 mb-4">
                    কোনো চেম্বার তথ্য উপলব্ধ নেই।
                  </div>
                )}

                {selectedChamber && (
                  <>
                    {/* Date Input */}
                    <div className="mb-4">
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        <i className="bi bi-calendar-event mr-1 text-emerald-600" /> অ্যাপয়েন্টমেন্টের তারিখ নির্বাচন করুন
                      </label>
                      <input
                        type="date"
                        className="input-tl py-2 text-sm"
                        value={selectedDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setSelectedDate(e.target.value)}
                      />
                    </div>

                    {/* Availability feedback */}
                    {checkingAvailability ? (
                      <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-xs sm:text-sm">
                        <div className="spinner h-4 w-4 text-slate-500" role="status"></div>
                        <span>তারিখের প্রাপ্যতা ও স্লট তথ্য যাচাই করা হচ্ছে...</span>
                      </div>
                    ) : availability ? (
                      availability.is_open ? (
                        <div className="mb-5">
                          {/* Status summary pill */}
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
                            <div>
                              <strong className="flex items-center gap-1 text-emerald-700">
                                <i className="bi bi-check-circle-fill" /> চেম্বার খোলা
                              </strong>
                              <span className="text-[11px] text-emerald-600">
                                {availability.start_time} - {availability.end_time}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs">
                              <span className="rounded bg-emerald-700 px-2 py-0.5 text-white font-bold text-[11px]">
                                সিট: {availability.max_capacity}
                              </span>
                              <span className="rounded bg-sky-600 px-2 py-0.5 text-white font-bold text-[11px]">
                                ফাঁকা: {availability.available_count ?? (availability.max_capacity - (availability.booked_count || 0) - (availability.reserved_count || 0))}
                              </span>
                            </div>
                          </div>

                          {/* 1. SELECT PATIENT CATEGORY: General, New, Old */}
                          <div className="mb-3.5">
                            <label className="mb-1.5 block text-xs font-bold text-slate-800">
                              রোগীর ক্যাটাগরি বেছে নিন:
                            </label>
                            {(() => {
                              const isTypedMode = selectedChamber?.slot_mode === 'typed';
                              const isGeneralEnabled = !isTypedMode;
                              const isNewOldEnabled = isTypedMode;
                              return (
                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                disabled={!isGeneralEnabled}
                                onClick={() => {
                                  if (!isGeneralEnabled) return;
                                  setPatientSlotCategory('general');
                                  setSelectedSlot(null);
                                }}
                                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                                  !isGeneralEnabled
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed'
                                    : patientSlotCategory === 'general'
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500 shadow-2xs font-bold'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-xs font-bold flex items-center gap-1">
                                  <i className="bi bi-people-fill text-emerald-600" />
                                  General
                                </span>
                                <span className="text-[10px] text-slate-500 mt-0.5">সব স্লট উন্মুক্ত</span>
                              </button>

                              <button
                                type="button"
                                disabled={!isNewOldEnabled}
                                onClick={() => {
                                  if (!isNewOldEnabled) return;
                                  setPatientSlotCategory('new');
                                  setPatientType('new');
                                  setSelectedSlot(null);
                                }}
                                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                                  !isNewOldEnabled
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed'
                                    : patientSlotCategory === 'new'
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500 shadow-2xs font-bold'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-xs font-bold flex items-center gap-1">
                                  <i className="bi bi-person-plus-fill text-emerald-600" />
                                  New
                                </span>
                                <span className="text-[10px] text-slate-500 mt-0.5">নতুন রোগী</span>
                              </button>

                              <button
                                type="button"
                                disabled={!isNewOldEnabled}
                                onClick={() => {
                                  if (!isNewOldEnabled) return;
                                  setPatientSlotCategory('old');
                                  setPatientType('old');
                                  setSelectedSlot(null);
                                }}
                                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                                  !isNewOldEnabled
                                    ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 cursor-not-allowed'
                                    : patientSlotCategory === 'old'
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500 shadow-2xs font-bold'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-xs font-bold flex items-center gap-1">
                                  <i className="bi bi-person-check-fill text-emerald-600" />
                                  Old
                                </span>
                                <span className="text-[10px] text-slate-500 mt-0.5">পুরাতন রোগী</span>
                              </button>
                            </div>
                              );
                            })()}
                          </div>

                          {/* COMPACT SERIAL SLOTS BOX (Much smaller height) */}
                          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-3.5">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 pb-1.5 text-xs">
                              <div className="font-bold text-slate-800 flex items-center gap-1">
                                <i className="bi bi-ticket-perforated-fill text-emerald-600" />
                                <span>
                                  {patientSlotCategory === 'general'
                                    ? 'সকল সিরিয়াল স্লট (General)'
                                    : patientSlotCategory === 'new'
                                    ? 'নতুন রোগীর সিরিয়াল স্লট (New)'
                                    : 'পুরাতন রোগীর সিরিয়াল স্লট (Old)'}
                                </span>
                              </div>

                              {/* Tiny Legend */}
                              <div className="flex items-center gap-2.5 text-[11px] text-slate-500">
                                <span className="flex items-center gap-1">
                                  <span className="inline-block h-2 w-2 rounded-full border border-slate-300 bg-white" /> ফাঁকা
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-700" /> নির্বাচিত
                                </span>
                                <span className="flex items-center gap-1">
                                  <span className="inline-block h-2 w-2 rounded-full bg-red-400" /> বুকড
                                </span>
                              </div>
                            </div>

                            {/* Compact Slot Grid filtered by category */}
                            {(() => {
                              const rawSlots = (availability.slots && availability.slots.length > 0
                                ? availability.slots
                                : Array.from({ length: availability.max_capacity }).map((_, i) => ({
                                  serial: i + 1,
                                  status: 'available',
                                  label: 'ফাঁকা',
                                  slot_type: 'general',
                                })));

                              const displaySlots = rawSlots.filter((slot: any) => {
                                if (patientSlotCategory === 'general') return true;
                                if (patientSlotCategory === 'new') {
                                  return slot.slot_type === 'new' || slot.slot_type === 'general';
                                }
                                if (patientSlotCategory === 'old') {
                                  return slot.slot_type === 'old' || slot.slot_type === 'general';
                                }
                                return true;
                              });

                              if (displaySlots.length === 0) {
                                return (
                                  <div className="py-4 text-center text-xs text-slate-500">
                                    এই ক্যাটাগরির জন্য কোনো নির্ধারিত স্লট ফাঁকা নেই। অনুগ্রহ করে General বা অন্য ক্যাটাগরি বেছে নিন।
                                  </div>
                                );
                              }

                              return (
                                <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto p-1">
                                  {displaySlots.map((slot: any) => {
                                    const isSelected = selectedSlot === slot.serial;
                                    const isBooked = slot.status === 'booked';
                                    const isReserved = slot.status === 'reserved';
                                    const isAvailable = slot.status === 'available';

                                    return (
                                      <button
                                        key={slot.serial}
                                        type="button"
                                        disabled={!isAvailable}
                                        onClick={() => isAvailable && setSelectedSlot(isSelected ? null : slot.serial)}
                                        className={`h-7 min-w-[34px] px-1.5 rounded-lg text-xs font-bold transition-all duration-150 flex items-center justify-center ${
                                          isSelected
                                            ? 'bg-emerald-700 text-white shadow-xs scale-105 ring-2 ring-emerald-500'
                                            : isBooked
                                            ? 'border border-red-200 bg-red-50 text-red-400 cursor-not-allowed line-through'
                                            : isReserved
                                            ? 'border border-amber-200 bg-amber-50 text-amber-700 cursor-not-allowed'
                                            : 'border border-slate-300 bg-white text-slate-700 hover:border-emerald-600 hover:bg-emerald-50'
                                        } ${isAvailable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                                        title={`সিরিয়াল ${slot.serial} (${slot.label || slot.slot_type || 'ফাঁকা'})`}
                                      >
                                        {slot.serial}
                                      </button>
                                    );
                                  })}
                                </div>
                              );
                            })()}

                            {/* Selected Slot indicator */}
                            {selectedSlot ? (
                              <div className="mt-2 text-xs font-semibold text-emerald-700 flex items-center justify-between">
                                <span className="flex items-center gap-1">
                                  <i className="bi bi-patch-check-fill text-emerald-600" />
                                  নির্বাচিত সিরিয়াল: <strong className="text-slate-900 text-sm">#{selectedSlot}</strong>
                                </span>
                                <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md font-bold">
                                  নির্বাচিত
                                </span>
                              </div>
                            ) : (
                              <div className="mt-1.5 text-center text-[11px] text-slate-400">
                                পছন্দের ফাঁকা সিরিয়ালে ক্লিক করে বেছে নিন
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="alert-warning mb-5 flex items-start gap-2 text-xs sm:text-sm">
                          <i className="bi bi-exclamation-triangle-fill mt-0.5 text-amber-500"></i>
                          <span>{availability.closure_reason || 'নির্বাচিত তারিখে চেম্বার বন্ধ থাকবে। অনুগ্রহ করে অন্য দিন নির্বাচন করুন।'}</span>
                        </div>
                      )
                    ) : null}

                    {/* Booking Confirmation or Patient Form */}
                    {bookingSuccess ? (
                      <div className="rounded-2xl border border-green-300 bg-green-50 p-6 text-center">
                        <i className="bi bi-check-circle-fill mb-2 block text-4xl text-emerald-600"></i>
                        <h4 className="mb-1 text-lg font-bold text-emerald-700">সিরিয়াল বুকিং নিশ্চিত হয়েছে!</h4>
                        <p className="mb-3 text-xs text-slate-500">
                          ট্র্যাকিং আইডি: <strong className="text-slate-900">{bookingSuccess.tracking_id}</strong>
                        </p>

                        <div className="mx-auto mb-4 w-full max-w-[320px] rounded-xl border border-slate-200 bg-white p-4 text-left shadow-2xs text-xs">
                          <div className="mb-1.5 flex justify-between">
                            <span className="text-slate-500">টোকেন নং:</span>
                            <strong className="text-base font-bold text-emerald-600">{bookingSuccess.serial_number}</strong>
                          </div>
                          <div className="mb-1.5 flex justify-between">
                            <span className="text-slate-500">তারিখ:</span>
                            <strong className="text-slate-900">{bookingSuccess.date}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ফি (কাউন্টারে প্রদেয়):</span>
                            <strong className="text-slate-900">৳ {bookingSuccess.fee}</strong>
                          </div>
                        </div>

                        <button
                          className="btn-outline-success text-xs font-bold px-4 py-2"
                          onClick={() => setBookingSuccess(null)}
                        >
                          আরেকটি বুকিং করুন
                        </button>
                      </div>
                    ) : (
                      availability?.is_open && (
                        <form onSubmit={handleBooking} className="space-y-3.5">
                          {bookingError && (
                            <div className="alert-danger mb-2 text-xs">
                              {bookingError}
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-800">রোগীর নাম *</label>
                              <input
                                type="text"
                                required
                                className="input-tl py-2 text-xs sm:text-sm"
                                placeholder="রোগীর পূর্ণ নাম"
                                value={patientName}
                                onChange={(e) => setPatientName(e.target.value)}
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-bold text-slate-800">মোবাইল নম্বর *</label>
                              <input
                                type="tel"
                                required
                                pattern="01[3-9][0-9]{8}"
                                className="input-tl py-2 text-xs sm:text-sm"
                                placeholder="01XXXXXXXXX"
                                value={patientPhone}
                                onChange={(e) => setPatientPhone(e.target.value)}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-800">রোগীর ধরণ</label>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <div
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 ${
                                  patientType === 'new' ? 'border-brand bg-green-50/70' : 'border-slate-200 bg-white'
                                }`}
                                onClick={() => setPatientType('new')}
                              >
                                <input
                                  className="h-3.5 w-3.5 accent-emerald-600"
                                  type="radio"
                                  name="patientType"
                                  id="pTypeNew"
                                  checked={patientType === 'new'}
                                  onChange={() => setPatientType('new')}
                                />
                                <label className="cursor-pointer text-xs font-semibold text-slate-800 mb-0" htmlFor="pTypeNew">
                                  নতুন রোগী (৳ {selectedChamber.new_patient_fee})
                                </label>
                              </div>

                              <div
                                className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 ${
                                  patientType === 'old' ? 'border-brand bg-green-50/70' : 'border-slate-200 bg-white'
                                }`}
                                onClick={() => setPatientType('old')}
                              >
                                <input
                                  className="h-3.5 w-3.5 accent-emerald-600"
                                  type="radio"
                                  name="patientType"
                                  id="pTypeOld"
                                  checked={patientType === 'old'}
                                  onChange={() => setPatientType('old')}
                                />
                                <label className="cursor-pointer text-xs font-semibold text-slate-800 mb-0" htmlFor="pTypeOld">
                                  পুরাতন রোগী (৳ {selectedChamber.old_patient_fee})
                                </label>
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[11px] leading-relaxed text-slate-600">
                            <i className="bi bi-wallet2 mr-1 text-emerald-600" />
                            <strong>পেমেন্ট নিয়ম:</strong> কোনো অগ্রিম ফি নেই। চেম্বারের সিরিয়াল কাউন্টারে সরাসরি ফি পরিশোধ করবেন।
                          </div>

                          <button
                            type="submit"
                            disabled={submittingBooking}
                            className="btn-primary w-full py-2.5 text-sm font-bold shadow-sm"
                          >
                            {submittingBooking ? (
                              <>
                                <span className="spinner mr-2 h-4 w-4" role="status"></span>
                                বুকিং প্রসেস হচ্ছে...
                              </>
                            ) : (
                              'সিরিয়াল নিশ্চিত করুন'
                            )}
                          </button>
                        </form>
                      )
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 4. PATIENT REVIEWS & RATINGS CARD */}
        <div className="card-tl mb-10 border-0 p-5 sm:p-7 md:p-8">
          <div className="mb-4 flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <i className="bi bi-star-fill"></i>
            </span>
            <h4 className="mb-0 text-xl font-bold text-slate-900">
              Patient Reviews &amp; Ratings (0)
            </h4>
          </div>

          <div className="mb-4 grid grid-cols-1 items-center gap-5 border-b border-slate-200 pb-4 md:grid-cols-12">
            {/* Left: Overall Score & Star Icons */}
            <div className="text-center md:col-span-4 md:border-r md:border-slate-200">
              <div className="mb-1 text-5xl font-extrabold tracking-tighter text-slate-900">0.0</div>
              <div className="mb-2 flex justify-center gap-1.5 text-[1.3rem] text-gray-300">
                <i className="bi bi-star"></i>
                <i className="bi bi-star"></i>
                <i className="bi bi-star"></i>
                <i className="bi bi-star"></i>
                <i className="bi bi-star"></i>
              </div>
              <small className="font-semibold text-slate-500">Out of 5 Stars</small>
            </div>

            {/* Right: Star Bar Breakdown */}
            <div className="md:col-span-8">
              <div className="flex flex-col gap-2 text-sm">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <div key={stars} className="flex items-center gap-3">
                    <span className="w-[48px] shrink-0 whitespace-nowrap text-slate-500">{stars} star</span>
                    <div className="h-[7px] flex-1 overflow-hidden rounded bg-slate-200">
                      <div className="h-full w-0 rounded bg-amber-400" role="progressbar"></div>
                    </div>
                    <span className="w-[20px] shrink-0 text-right text-slate-500">0</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Share Your Experience Subcard */}
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h6 className="mb-1 font-bold text-slate-900">Share Your Experience</h6>
            <p className="mb-3 text-sm text-slate-500">You must be logged in as a patient to write a review.</p>
            <button
              type="button"
              onClick={() => openLoginModal('login')}
              className="btn-sm btn-outline-success rounded-full px-4"
            >
              Login to Write a Review
            </button>
          </div>

          {/* Empty Reviews State */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-9 text-center">
            <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white p-3 shadow-sm">
              <i className="bi bi-chat-square-text text-lg text-slate-500"></i>
            </div>
            <div className="text-sm text-slate-500">No reviews yet for this doctor.</div>
          </div>
        </div>

        {/* 5. SIMILAR DOCTORS SECTION */}
        <div className="mt-10 border-t border-slate-200 pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  <i className="bi bi-heart-pulse-fill mr-1"></i>
                  {doctor.specializations?.[0]?.name ? `${doctor.specializations[0].name} বিশেষজ্ঞ` : 'সম্পর্কিত বিশেষজ্ঞ'}
                </span>
              </div>
              <h3 className="mb-1 text-[1.4rem] font-bold tracking-tight text-slate-900">
                অনুরূপ অন্যান্য বিশেষজ্ঞ ডাক্তার (Similar Doctors)
              </h3>
              <p className="mb-0 text-sm text-slate-500">
                একই বিভাগের অন্যান্য অভিজ্ঞ ও ভেরিফাইড ডাক্তারদের প্রোফাইল ও চেম্বার শিডিউল দেখুন
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Carousel navigation buttons */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={scrollSimilarLeft}
                  className="icon-btn h-9 w-9 rounded-full border-slate-300 bg-white text-slate-700 transition-all duration-150 hover:border-brand hover:bg-brand hover:text-white"
                  aria-label="Previous specialist"
                >
                  <i className="bi bi-chevron-left text-[0.85rem]"></i>
                </button>

                <button
                  type="button"
                  onClick={scrollSimilarRight}
                  className="icon-btn h-9 w-9 rounded-full border-slate-300 bg-white text-slate-700 transition-all duration-150 hover:border-brand hover:bg-brand hover:text-white"
                  aria-label="Next specialist"
                >
                  <i className="bi bi-chevron-right text-[0.85rem]"></i>
                </button>
              </div>

              <Link
                href="/doctor"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand transition-all"
              >
                <span>সকল ডাক্তার</span>
                <span className="font-extrabold">&gt;</span>
              </Link>
            </div>
          </div>

          {/* Scrollable Doctors Row */}
          <div className="relative">
            <div
              ref={similarSliderRef}
              className="snap-x-row scroll-smooth pt-1 px-1 pb-4"
            >
              {loadingSimilar ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-[300px] min-w-[280px] max-w-[310px]"
                  >
                    <div className="card-tl flex h-full flex-col items-center p-3">
                      <div className="mb-3 flex w-full flex-col items-center">
                        <Skeleton width="64px" height="64px" borderRadius="50%" className="mb-2" />
                        <Skeleton width="140px" height="18px" className="mb-1" />
                        <Skeleton width="100px" height="14px" />
                      </div>
                      <Skeleton height="14px" className="mb-2" />
                      <Skeleton height="14px" className="mb-2" />
                      <Skeleton height="36px" borderRadius="8px" className="mt-3 w-full" />
                    </div>
                  </div>
                ))
              ) : similarDoctors.length > 0 ? (
                similarDoctors.map((simDoc) => (
                  <div
                    key={simDoc.id}
                    className="w-[300px] min-w-[280px] max-w-[310px]"
                  >
                    <DoctorCard doctor={simDoc} />
                  </div>
                ))
              ) : (
                <div className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-8 text-center text-sm text-slate-500">
                  <i className="bi bi-person-x mb-2 block text-3xl text-slate-500"></i>
                  এই মুহূর্তে একই বিষয়ের আর কোনো সক্রিয় ডাক্তার পাওয়া যায়নি।
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1240px] px-4 py-10 text-center"><div className="spinner text-blue-600" role="status"></div></div>}>
      <DoctorDetailContent params={params} />
    </Suspense>
  );
}
