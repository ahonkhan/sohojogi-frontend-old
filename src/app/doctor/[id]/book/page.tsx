"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { doctorApi, publicAppointmentApi } from '@/lib/api';

export default function DoctorBookAppointmentPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.id as string;

  const [doctor, setDoctor] = useState<any>(null);
  const [selectedChamber, setSelectedChamber] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [availability, setAvailability] = useState<any>(null);
  const [availLoading, setAvailLoading] = useState(false);

  const [patientSlotCategory, setPatientSlotCategory] = useState<'general' | 'new' | 'old'>('general');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('male');
  const [patientType, setPatientType] = useState('new');
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    doctorApi
      .getBySlug(slug)
      .then((data) => {
        setDoctor(data);
        if (data?.chambers && data.chambers.length > 0) {
          setSelectedChamber(data.chambers[0]);
        }
      })
      .catch(() => setDoctor(null))
      .finally(() => setLoading(false));
  }, [slug]);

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

  useEffect(() => {
    if (!selectedChamber || !selectedDate) return;
    const fetchAvail = async () => {
      setAvailLoading(true);
      setSelectedSlot(null);
      try {
        const res = await doctorApi.getChamberAvailability(selectedChamber.id, selectedDate);
        setAvailability(res);
      } catch {
        setAvailability(null);
      } finally {
        setAvailLoading(false);
      }
    };
    fetchAvail();
  }, [selectedChamber, selectedDate]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChamber || !selectedDate || !doctor) return;
    if (!patientName.trim() || !patientPhone.trim()) {
      setBookingError('অনুগ্রহ করে রোগীর নাম এবং মোবাইল নম্বর লিখুন।');
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    try {
      const res = await publicAppointmentApi.book({
        chamber_id: selectedChamber.id,
        appointment_date: selectedDate,
        serial_number: selectedSlot ? parseInt(selectedSlot, 10) : undefined,
        patient_name: patientName.trim(),
        patient_phone: patientPhone.trim(),
        patient_gender: patientGender,
        patient_type: patientType as 'new' | 'old',
        notes: notes.trim() || undefined,
      });
      setBookingSuccess(res);
    } catch (err: any) {
      setBookingError(err?.response?.data?.message || 'অ্যাপয়েন্টমেন্ট বুকিং করতে সমস্যা হয়েছে।');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 py-8">
        <div className="page-container max-w-4xl">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="min-h-screen bg-slate-50 py-12">
        <div className="page-container max-w-xl text-center">
          <h1 className="text-xl font-bold text-slate-900">ডাক্তার পাওয়া যায়নি</h1>
          <Link href="/doctor" className="mt-4 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
            সকল ডাক্তার দেখুন
          </Link>
        </div>
      </main>
    );
  }

  const chambers = doctor.chambers || [];
  const isTypedMode = selectedChamber?.slot_mode === 'typed';

  return (
    <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="page-container max-w-4xl">
        {/* Compact Doctor Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <img
              src={doctor.avatar_url || '/assets/images/logo.jpg'}
              alt={doctor.name}
              className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
            />
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">{doctor.name}</h1>
              <p className="text-xs font-semibold text-emerald-700">{doctor.specialty}</p>
            </div>
          </div>
          <Link
            href={`/doctor/${doctor.slug}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            প্রোফাইল দেখুন
          </Link>
        </div>

        {/* Appointment Booking Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <h2 className="mb-4 text-lg font-extrabold text-slate-900">অ্যাপয়েন্টমেন্ট বুক করুন</h2>

          {bookingSuccess ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
                <i className="bi bi-check-lg text-2xl" />
              </div>
              <h3 className="text-lg font-extrabold text-emerald-900">অ্যাপয়েন্টমেন্ট সফলভাবে বুক হয়েছে!</h3>
              <p className="mt-1 text-sm text-emerald-800">
                সিরিয়াল নম্বর: <span className="font-bold">{bookingSuccess.serial_number ?? selectedSlot ?? 'Confirmed'}</span>
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setBookingSuccess(null)}
                  className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  আরেকটি বুক করুন
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/doctor/${doctor.slug}`)}
                  className="rounded-xl border border-emerald-300 bg-white px-5 py-2 text-sm font-bold text-emerald-800"
                >
                  প্রোফাইলে ফিরুন
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookAppointment} className="space-y-4">
              {/* Chamber Selection */}
              {chambers.length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-800">চেম্বার নির্বাচন করুন:</label>
                  <div className="flex flex-wrap gap-2">
                    {chambers.map((ch: any) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setSelectedChamber(ch)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                          selectedChamber?.id === ch.id
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {ch.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Date Selection */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-800">তারিখ নির্বাচন করুন:</label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 sm:w-64"
                />
              </div>

              {/* Patient Category (General / New / Old) */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-800">রোগীর ক্যাটাগরি বেছে নিন:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={isTypedMode}
                    onClick={() => {
                      if (isTypedMode) return;
                      setPatientSlotCategory('general');
                      setSelectedSlot(null);
                    }}
                    className={`rounded-xl border p-2 text-center text-xs font-bold transition ${
                      isTypedMode
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-50'
                        : patientSlotCategory === 'general'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    General
                  </button>
                  <button
                    type="button"
                    disabled={!isTypedMode}
                    onClick={() => {
                      if (!isTypedMode) return;
                      setPatientSlotCategory('new');
                      setPatientType('new');
                      setSelectedSlot(null);
                    }}
                    className={`rounded-xl border p-2 text-center text-xs font-bold transition ${
                      !isTypedMode
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-50'
                        : patientSlotCategory === 'new'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    New
                  </button>
                  <button
                    type="button"
                    disabled={!isTypedMode}
                    onClick={() => {
                      if (!isTypedMode) return;
                      setPatientSlotCategory('old');
                      setPatientType('old');
                      setSelectedSlot(null);
                    }}
                    className={`rounded-xl border p-2 text-center text-xs font-bold transition ${
                      !isTypedMode
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-50'
                        : patientSlotCategory === 'old'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Old
                  </button>
                </div>
              </div>

              {/* Slots */}
              {availLoading ? (
                <div className="text-xs text-slate-500">স্লট লোড হচ্ছে...</div>
              ) : availability?.slots?.length > 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-3.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 pb-1.5 text-xs">
                    <div className="flex items-center gap-1 font-bold text-slate-800">
                      <i className="bi bi-ticket-perforated-fill text-emerald-600" />
                      <span>সিরিয়াল স্লট বেছে নিন</span>
                    </div>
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
                  <div className="flex flex-wrap gap-2">
                    {availability.slots.map((slot: any, idx: number) => {
                      const num = slot.serial ?? slot.serial_number ?? idx + 1;
                      const isBooked = slot.is_booked || (slot.status && slot.status !== 'available');
                      return (
                        <button
                          key={num}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedSlot(String(num))}
                          className={`min-w-[44px] rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                            isBooked
                              ? 'cursor-not-allowed border-red-200 bg-red-50 text-red-400 line-through'
                              : selectedSlot === String(num)
                                ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          #{num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Patient Info */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">রোগীর নাম *</label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="রোগীর পূর্ণ নাম"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">বয়স</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="যেমন: ৩২"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">লিঙ্গ</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="male">পুরুষ (Male)</option>
                    <option value="female">মহিলা (Female)</option>
                    <option value="other">অন্যান্য</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">সমস্যা / নোট (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="সংক্ষেপে সমস্যার কথা লিখুন..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {bookingError && <p className="text-xs font-semibold text-red-600">{bookingError}</p>}

              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {bookingLoading ? 'বুকিং হচ্ছে...' : 'অ্যাপয়েন্টমেন্ট কনফার্ম করুন'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
