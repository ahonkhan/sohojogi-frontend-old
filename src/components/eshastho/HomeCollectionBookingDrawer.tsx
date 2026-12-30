'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { homeCollectionApi, locationApi } from '@/lib/api';
import {
  DiagnosticTest,
  LocationItem,
  TRUSTED_LAB_PARTNERS,
} from '@/lib/homeCollectionData';
import {
  FiCheck,
  FiX,
  FiClock,
  FiShield,
  FiArrowRight,
  FiDroplet,
  FiTrash2,
  FiHome,
  FiCheckCircle,
} from 'react-icons/fi';
import { MdOutlineScience, MdLocalHospital } from 'react-icons/md';

interface HomeCollectionBookingDrawerProps {
  selectedTests: DiagnosticTest[];
  removeSelectedTest: (testId: number) => void;
  clearCart: () => void;
  selectedLabName: string;
  setSelectedLabName: (name: string) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

export default function HomeCollectionBookingDrawer({
  selectedTests,
  removeSelectedTest,
  clearCart,
  selectedLabName,
  setSelectedLabName,
  isCheckoutOpen,
  setIsCheckoutOpen,
}: HomeCollectionBookingDrawerProps) {
  const [hasHomeCollection, setHasHomeCollection] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const [minDate, setMinDate] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    requested_date: '',
    time_slot: 'Morning (8:00 AM - 11:00 AM)',
    patient_notes: '',
  });

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [upazilas, setUpazilas] = useState<LocationItem[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | ''>('');
  const [selectedUpazilaId, setSelectedUpazilaId] = useState<number | ''>('');
  const [selectedUpazila, setSelectedUpazila] = useState<LocationItem | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    setMinDate(today);
    setFormData((prev) => ({ ...prev, requested_date: tomorrow }));
    locationApi.getDistricts().then((res) => {
      if (Array.isArray(res)) setDistricts(res);
    }).catch(() => null);
  }, []);

  useEffect(() => {
    if (!selectedDistrictId) {
      setUpazilas([]);
      setSelectedUpazilaId('');
      setSelectedUpazila(null);
      return;
    }
    locationApi.getUpazilas(Number(selectedDistrictId))
      .then((res) => {
        if (Array.isArray(res)) setUpazilas(res);
      })
      .catch(() => null);
  }, [selectedDistrictId]);

  const testsSubtotal = useMemo(() => {
    return selectedTests.reduce((sum, t) => sum + (Number(t.rate) || 0), 0);
  }, [selectedTests]);

  const homeCharge = hasHomeCollection ? (selectedUpazila?.home_collection_charge ?? 100) : 0;
  const grandTotal = testsSubtotal + homeCharge;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (selectedTests.length === 0) {
      setBookingError('Please select at least one test.');
      return;
    }
    if (!formData.name.trim()) {
      setBookingError('Please provide the patient\'s full name.');
      return;
    }
    const cleanPhone = formData.phone.trim().replace(/\D/g, '');
    const phoneRegex = /^01[3-9]\d{8}$/;
    if (!phoneRegex.test(cleanPhone)) {
      setBookingError('Please enter a valid 11-digit mobile number (e.g. 017XXXXXXXX).');
      return;
    }
    if (hasHomeCollection && !formData.address.trim()) {
      setBookingError('Please enter the full address for home sample collection.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        phone: cleanPhone,
        address: formData.address.trim() || 'Laboratory Walk-in',
        district_id: selectedDistrictId ? Number(selectedDistrictId) : null,
        upazila_id: selectedUpazilaId ? Number(selectedUpazilaId) : null,
        requested_date: formData.requested_date,
        time_slot: formData.time_slot,
        patient_notes: formData.patient_notes.trim() || null,
        has_home_collection: hasHomeCollection,
        home_collection_charge: homeCharge,
        diagnostic_id: null,
        tests: selectedTests.map((t) => ({
          id: t.id,
          name: t.name,
          price: Number(t.rate) || 0,
          specimen: t.specimen || 'Blood Sample',
        })),
      };

      const res = await homeCollectionApi.book(payload);
      if (res?.data?.booking_number || res?.success) {
        setBookingSuccess({
          booking_number: res.data?.booking_number || 'SHJ-DG-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
          name: formData.name.trim(),
          phone: cleanPhone,
          tests: [...selectedTests],
          total: grandTotal,
          date: formData.requested_date,
          time_slot: formData.time_slot,
          type: hasHomeCollection ? 'home' : 'center',
          lab_name: selectedLabName,
        });
      } else {
        throw new Error(res?.message || 'Failed to complete booking.');
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || 'Could not submit booking. Please try again.';
      setBookingError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* STICKY FLOATING CART BAR */}
      {selectedTests.length > 0 && !isCheckoutOpen && (
        <div className="fixed bottom-0 inset-x-0 z-40 border-t border-emerald-200 bg-white/95 backdrop-blur-md shadow-[0_-8px_30px_-10px_rgba(15,23,42,0.15)] animate-in slide-in-from-bottom duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#00796B] text-white font-black text-sm shadow-sm shrink-0">
                {selectedTests.length}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 mb-0">
                  {selectedTests.length} {selectedTests.length === 1 ? 'test' : 'tests'} selected
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-base sm:text-lg font-black text-slate-900">
                    Total: ৳{testsSubtotal.toLocaleString()}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    (+ ৳{homeCharge} home collection charge applicable)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-bold text-slate-500 hover:text-rose-600 px-3 py-2 cursor-pointer transition hidden sm:block"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookingSuccess(null);
                  setBookingError(null);
                  setIsCheckoutOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00796B] hover:bg-[#00695c] text-white px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-extrabold shadow-md transition cursor-pointer"
              >
                <span>Complete Booking</span>
                <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AROGGA STYLE CHECKOUT & BOOKING MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold text-lg">
                  <MdOutlineScience className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="mb-0 text-base font-black text-slate-900">
                    Lab Test & Home Collection Booking
                  </h4>
                  <p className="mb-0 text-xs text-slate-500">
                    {selectedLabName} • {selectedTests.length} {selectedTests.length === 1 ? 'test' : 'tests'} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
              >
                <FiX className="text-base" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
              {bookingSuccess ? (
                <div className="py-4 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
                    <FiCheckCircle className="text-4xl" />
                  </div>

                  <div>
                    <h4 className="text-xl font-extrabold text-slate-900 mb-1">
                      Your test booking is successful!
                    </h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Our medical representative will call shortly to confirm your sample collection schedule.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/80 p-4 text-center">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Booking Tracking Number
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-emerald-800 tracking-wider">
                      {bookingSuccess.booking_number}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-700 space-y-2">
                    <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                      <span className="text-slate-500">Patient Name & Phone:</span>
                      <span className="font-bold text-slate-900">{bookingSuccess.name} ({bookingSuccess.phone})</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                      <span className="text-slate-500">Selected Lab:</span>
                      <span className="font-bold text-slate-900">{bookingSuccess.lab_name}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                      <span className="text-slate-500">Service Type:</span>
                      <span className="font-bold text-emerald-700">
                        {bookingSuccess.type === 'home' ? 'Home Sample Collection' : 'Walk-in Lab Visit'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                      <span className="text-slate-500">Date & Shift:</span>
                      <span className="font-bold text-slate-900">{bookingSuccess.date} ({bookingSuccess.time_slot})</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200/80 pb-1.5">
                      <span className="text-slate-500">Booked Tests ({bookingSuccess.tests.length}):</span>
                      <span className="font-semibold text-slate-800 text-right">
                        {bookingSuccess.tests.map((t: any) => t.name).join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 text-sm font-extrabold text-slate-900">
                      <span>Total Bill:</span>
                      <span className="text-emerald-700">৳{Number(bookingSuccess.total).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                    <Link
                      href={`/eshastho/diagnostic-centers/track?id=${encodeURIComponent(bookingSuccess.booking_number)}&phone=${encodeURIComponent(bookingSuccess.phone)}&success=1`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition"
                    >
                      <FiClock />
                      <span>Track Order & View Receipt</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setBookingSuccess(null);
                        setIsCheckoutOpen(false);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition"
                    >
                      Done & Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {bookingError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2 animate-in fade-in">
                      <FiShield className="text-rose-500 shrink-0" />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Selected Tests ({selectedTests.length}):
                    </label>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {selectedTests.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="font-bold text-slate-900 block truncate">{t.name}</span>
                            <span className="text-[10.5px] text-slate-500 flex items-center gap-1">
                              <FiDroplet className="w-2.5 h-2.5 text-rose-500" />
                              <span>{t.specimen || 'Sample'}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-extrabold text-emerald-800 text-xs sm:text-sm">
                              ৳{Number(t.rate).toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSelectedTest(t.id)}
                              className="text-slate-400 hover:text-red-500 p-1"
                              title="Remove test"
                            >
                              <FiTrash2 className="text-xs" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Select Lab Partner:
                    </label>
                    <select
                      value={selectedLabName}
                      onChange={(e) => setSelectedLabName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                    >
                      <option value="Sohojogi Best Lab">Sohojogi Best Lab (Verified Network)</option>
                      {TRUSTED_LAB_PARTNERS.map((lab) => (
                        <option key={lab.slug} value={lab.name}>
                          {lab.name} (★ {lab.rating})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Select Sample Collection Method:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label
                        className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition ${
                          hasHomeCollection
                            ? 'border-emerald-500 bg-emerald-50/50 shadow-2xs ring-1 ring-emerald-500'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="coll_mode"
                          checked={hasHomeCollection}
                          onChange={() => setHasHomeCollection(true)}
                          className="mt-1 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <span className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                            <FiHome className="text-emerald-700 text-sm" />
                            <span>Home Sample Collection</span>
                          </span>
                          <span className="block text-[11px] text-slate-500 mt-0.5">
                            A lab technician will visit your home to collect the sample
                          </span>
                          <span className="inline-block mt-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            Charge: ৳{homeCharge}
                          </span>
                        </div>
                      </label>

                      <label
                        className={`flex items-start gap-3 rounded-2xl border p-3 cursor-pointer transition ${
                          !hasHomeCollection
                            ? 'border-sky-500 bg-sky-50/50 shadow-2xs ring-1 ring-sky-500'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="coll_mode"
                          checked={!hasHomeCollection}
                          onChange={() => setHasHomeCollection(false)}
                          className="mt-1 text-sky-600 focus:ring-sky-500"
                        />
                        <div>
                          <span className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                            <MdLocalHospital className="text-sky-700 text-sm" />
                            <span>Walk-in Lab Visit</span>
                          </span>
                          <span className="block text-[11px] text-slate-500 mt-0.5">
                            Provide your sample directly at the diagnostic center
                          </span>
                          <span className="inline-block mt-1 text-[10.5px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                            Fee: ৳0 (Free)
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Patient Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Md. Sakib Hasan"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="017XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Test Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        min={minDate}
                        value={formData.requested_date}
                        onChange={(e) => setFormData({ ...formData, requested_date: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Preferred Shift <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.time_slot}
                        onChange={(e) => setFormData({ ...formData, time_slot: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                      >
                        <option value="Morning (8:00 AM - 11:00 AM)">Morning (8:00 AM - 11:00 AM)</option>
                        <option value="Noon (11:00 AM - 02:00 PM)">Noon (11:00 AM - 02:00 PM)</option>
                        <option value="Afternoon (02:00 PM - 05:00 PM)">Afternoon (02:00 PM - 05:00 PM)</option>
                        <option value="Evening (05:00 PM - 08:00 PM)">Evening (05:00 PM - 08:00 PM)</option>
                      </select>
                    </div>
                  </div>

                  {districts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                        <select
                          value={selectedDistrictId}
                          onChange={(e) => setSelectedDistrictId(e.target.value ? Number(e.target.value) : '')}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                        >
                          <option value="">All Districts (Dhaka / Rangpur / etc.)</option>
                          {districts.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.bn_name || d.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Upazila / Thana</label>
                        <select
                          value={selectedUpazilaId}
                          disabled={!selectedDistrictId}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : '';
                            setSelectedUpazilaId(val);
                            const found = upazilas.find((u) => u.id === val);
                            setSelectedUpazila(found || null);
                          }}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white disabled:opacity-50"
                        >
                          <option value="">Select Upazila</option>
                          {upazilas.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.bn_name || u.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Address {hasHomeCollection && <span className="text-red-500">* (Required for home collection)</span>}
                    </label>
                    <input
                      type="text"
                      placeholder={
                        hasHomeCollection
                          ? 'Full home address (House No., Flat, Road No., Area)'
                          : 'Current area / city'
                      }
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Patient or Prescription Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Add any special instructions (e.g. fasting test, diabetic patient, etc.)"
                      value={formData.patient_notes}
                      onChange={(e) => setFormData({ ...formData, patient_notes: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1.5">
                    <div className="flex justify-between">
                      <span>Total Test Fee:</span>
                      <span className="font-bold text-slate-900">৳{testsSubtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Home Collection Charge:</span>
                      <span className="font-bold text-slate-900">
                        {homeCharge > 0 ? `৳${homeCharge}` : '৳0 (Free)'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/80 pt-1.5 text-sm font-black text-slate-900">
                      <span>Total Payable:</span>
                      <span className="text-emerald-800">৳{grandTotal.toLocaleString()}</span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 mb-0 pt-0.5">
                      * Bill can be paid at the time of sample collection or directly at the center.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(false)}
                      className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#00796B] hover:bg-[#00695c] px-6 py-2.5 text-xs font-bold text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <span>Processing booking...</span>
                      ) : (
                        <>
                          <FiCheck className="text-sm" />
                          <span>Confirm Booking</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
