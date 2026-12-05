"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { eshebaApi } from '@/lib/api';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiClock,
  FiUsers,
  FiShield,
  FiAward,
  FiCheck,
  FiX,
  FiZap,
  FiNavigation,
} from 'react-icons/fi';
import { FaCar, FaGasPump, FaSuitcase, FaSnowflake } from 'react-icons/fa';

function CarRentalContent() {
  const [cars, setCars] = useState<any[]>([]);
  const [popularRoutes, setPopularRoutes] = useState<any[]>([]);
  const [features, setFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter category: 'all' | 'sedan' | 'microbus' | 'suv'
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<any | null>(null);

  // Booking Form State
  const [tripType, setTripType] = useState<'inside_city' | 'outside_city' | 'airport_transfer'>('inside_city');
  const [durationDays, setDurationDays] = useState<number>(1);
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('08:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const loadData = async (cat?: string) => {
    try {
      setLoading(true);
      const res = await eshebaApi.getCarRentals({ category: cat && cat !== 'all' ? cat : undefined });
      setCars(res.data || []);
      setPopularRoutes(res.popular_routes || []);
      setFeatures(res.features || []);
    } catch (err) {
      console.error('Failed to load cars:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(selectedCategory);
  }, [selectedCategory]);

  // Real-time Estimated Fare Calculation
  const estimatedCost = React.useMemo(() => {
    if (!selectedCar) return 0;
    if (tripType === 'airport_transfer') {
      return selectedCar.category === 'microbus' ? 3200 : 2200;
    }
    const ratePerDay = tripType === 'outside_city'
      ? (selectedCar.daily_rate_outside_city || 4800)
      : (selectedCar.daily_rate_inside_city || 3500);
    return ratePerDay * durationDays;
  }, [selectedCar, tripType, durationDays]);

  const handleOpenBooking = (car: any, preRoute?: { route: string; fare: number }) => {
    setSelectedCar(car);
    if (preRoute) {
      setTripType('airport_transfer');
      setDropLocation(preRoute.route);
    }
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCar) return;

    try {
      setSubmitting(true);
      const res = await eshebaApi.bookCarRental({
        car_id: selectedCar.id,
        car_name: selectedCar.name,
        trip_type: tripType,
        duration_type: 'full_day',
        duration_value: durationDays,
        pickup_location: pickupLocation,
        drop_location: dropLocation,
        pickup_date: pickupDate,
        pickup_time: pickupTime,
        customer_name: customerName,
        phone,
        estimated_cost: estimatedCost,
        driver_mode: 'with_driver',
        notes,
      });

      setBookingSuccess({
        booking_id: res.booking_id,
        car_name: selectedCar.name,
        trip_type: tripType,
        duration_days: durationDays,
        estimated_cost: estimatedCost,
        pickup_location: pickupLocation,
        pickup_date: pickupDate,
      });
      setShowBookingModal(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'বুকিং জমা দিতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-20">
      {/* Top Banner Header */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 50%, #047857 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
                <FaCar className="text-amber-300" />
                <span>ই-সেবা কার রেন্টাল ও মাইক্রোবাস সার্ভিস</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                পেশাদার রেন্ট-এ-কার ও গাড়ি ভাড়া সার্ভিস
              </h1>
              <p className="mt-2 text-emerald-100 text-sm md:text-base max-w-2xl leading-relaxed">
                রংপুর ও সমগ্র বাংলাদেশে পরিবার, অফিস ট্যুর, বিয়ে ও ভিআইপি ভ্রমণের জন্য
                ১০০% লাইসেন্সধারী দক্ষ ড্রাইভার সহ এসি প্রাইভেট কার ও মাইক্রোবাস ভাড়া।
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-300">২০+</div>
                <div className="text-[11px] text-emerald-100 font-medium">ভেরিফাইড যানবাহন</div>
              </div>
              <div className="w-[1px] h-9 bg-white/20"></div>
              <div className="text-center px-2">
                <div className="text-2xl font-black text-white">২৪/৭</div>
                <div className="text-[11px] text-emerald-100 font-medium">জরুরি সাপোর্ট</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 -mt-6">
        {/* Category Filters Bar */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-white border border-slate-200 rounded-full shadow-sm mb-6 max-w-xl">
          {[
            { id: 'all', label: 'সকল গাড়ি' },
            { id: 'sedan', label: 'প্রাইভেট কার / সেডান' },
            { id: 'microbus', label: 'মাইক্রোবাস (৭-১২ সিট)' },
            { id: 'suv', label: 'প্রিমিয়াম এসইউভি' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition-all text-center whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Success Modal Confirmation */}
        {bookingSuccess && (
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-xl p-8 max-w-xl mx-auto my-8 text-center animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-black">
              ✓
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
              বুকিং রেফারেন্স: #{bookingSuccess.booking_id}
            </span>
            <h2 className="text-2xl font-black text-slate-800 mb-2">
              গাড়ি ভাড়ার বুকিং সফলভাবে জমা হয়েছে!
            </h2>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              আমাদের রেন্টাল প্রতিনিধি গাড়ি ও ড্রাইভার চূড়ান্ত করতে এবং পিকআপ নিশ্চিত করতে অতি দ্রুত আপনার সাথে ফোনে যোগাযোগ করবেন।
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">গাড়ির মডেল:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.car_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ভ্রমণের ধরন:</span>
                <span className="font-bold text-slate-800">
                  {bookingSuccess.trip_type === 'inside_city'
                    ? 'ইনসাইড সিটি রাইড'
                    : bookingSuccess.trip_type === 'outside_city'
                    ? 'আউটসাইড সিটি ট্যুর'
                    : 'এয়ারপোর্ট ড্রপ/পিকআপ'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">পিকআপ তারিখ:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.pickup_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">পিকআপ লোকেশন:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.pickup_location}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base">
                <span className="text-slate-700">আনুমানিক ভাড়া:</span>
                <span className="text-emerald-700">৳ {Number(bookingSuccess.estimated_cost).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 text-sm transition"
              >
                নতুন গাড়ি বুক করুন
              </button>
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-[#14532D] text-white font-semibold text-sm hover:bg-emerald-900 transition"
              >
                হোমপেজে ফিরুন
              </Link>
            </div>
          </div>
        )}

        {/* Popular Inter-City Fixed Routes */}
        {!bookingSuccess && popularRoutes.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <FiNavigation className="text-emerald-700 text-lg" />
                <h3 className="font-extrabold text-slate-900 text-base">জনপ্রিয় ইন্টার-সিটি ও এয়ারপোর্ট রুট</h3>
              </div>
              <span className="text-xs text-slate-500">ফিক্সড ও সাশ্রয়ী ভাড়া</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {popularRoutes.map((r, i) => (
                <div
                  key={i}
                  className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {r.duration}
                    </span>
                    <h4 className="font-bold text-xs text-slate-900 mt-2 line-clamp-1">{r.route}</h4>
                    <div className="mt-2 text-xs text-slate-500 space-y-1">
                      <div>সেডান কার: <b className="text-emerald-700">৳ {r.sedan_fare.toLocaleString()}</b></div>
                      <div>মাইক্রোবাস: <b className="text-emerald-700">৳ {r.microbus_fare.toLocaleString()}</b></div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const carToUse = cars[0];
                      if (carToUse) handleOpenBooking(carToUse, { route: r.route, fare: r.sedan_fare });
                    }}
                    className="mt-3 w-full py-1.5 rounded-xl border border-emerald-600 text-emerald-800 text-[11px] font-bold hover:bg-emerald-50 transition text-center"
                  >
                    এই রুটে গাড়ি নিন →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fleet Grid */}
        {!bookingSuccess && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-lg">উপলব্ধ রেন্টাল গাড়ি ও মাইক্রোবাস বহর</h3>
              <span className="text-xs text-slate-500">{cars.length}টি গাড়ি প্রস্তুত</span>
            </div>

            {loading ? (
              <div className="py-16 text-center text-slate-400">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                গাড়ি লোড হচ্ছে...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cars.map((car) => (
                  <div
                    key={car.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Car Image with Badge */}
                      <div className="relative h-48 w-full bg-slate-100">
                        <Image
                          src={car.image || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&q=80'}
                          alt={car.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                        {car.badge && (
                          <span className="absolute top-3 left-3 bg-[#14532D] text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                            {car.badge}
                          </span>
                        )}
                        <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-slate-200">
                          {car.category_label || car.category}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="p-5">
                        <h4 className="font-extrabold text-slate-900 text-base leading-snug">{car.name}</h4>

                        {/* Specs Pills */}
                        <div className="grid grid-cols-2 gap-2 my-3 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FiUsers className="text-emerald-600" />
                            <span>{car.seating_capacity} জন যাত্রী</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaSnowflake className="text-blue-500" />
                            <span>চিল্ড এসি (AC)</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaGasPump className="text-amber-500" />
                            <span>{car.fuel_type}</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaSuitcase className="text-slate-500" />
                            <span className="truncate">{car.luggage_capacity || 'লাগেজ স্পেস'}</span>
                          </div>
                        </div>

                        {/* Features List */}
                        {car.features && Array.isArray(car.features) && (
                          <div className="space-y-1 text-xs text-slate-500 mb-4">
                            {car.features.slice(0, 3).map((f: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-1.5">
                                <FiCheck className="text-emerald-600 shrink-0 text-xs" />
                                <span>{f}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Pricing & Booking CTA */}
                    <div className="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-2">
                      <div>
                        <div className="text-[11px] text-slate-400">ইনসাইড সিটি ভাড়া</div>
                        <div className="text-lg font-black text-emerald-800">
                          ৳ {Number(car.daily_rate_inside_city).toLocaleString()}
                          <span className="text-[10px] text-slate-400 font-normal"> / দিন</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenBooking(car)}
                        className="px-5 py-2.5 rounded-xl bg-[#14532D] text-white font-bold text-xs hover:bg-emerald-900 transition shadow-xs"
                      >
                        ভাড়া বুক করুন →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Why Choose Sohojogi Rental Features */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 mt-8">
              <h4 className="font-extrabold text-slate-900 text-sm mb-4 flex items-center gap-2">
                <FiAward className="text-emerald-600 text-base" />
                কেন সহযোগীর কার রেন্টাল সেবা বেছে নেবেন?
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-600">
                {features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <FiCheckCircle className="text-emerald-600 mt-0.5 shrink-0" />
                    <span className="leading-relaxed">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">গাড়ি ভাড়া বুকিং</h3>
                <p className="text-xs text-slate-500">আপনার ভ্রমণ পরিকল্পনা দিন, ড্রাইভার সহ গাড়ি কনফার্ম হবে</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmitBooking} className="space-y-4">
              {/* Selected Car Bar */}
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs flex justify-between items-center">
                <div>
                  <span className="text-emerald-900 font-bold">{selectedCar.name}</span>
                  <div className="text-[11px] text-emerald-700">{selectedCar.seating_capacity} সিট • ড্রাইভার সহ</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-emerald-800">প্রাক্কলিত ভাড়া</div>
                  <span className="text-base font-black text-emerald-950">
                    ৳ {estimatedCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Trip Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">ভ্রমণের ধরন (Trip Type)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'inside_city', label: 'ইনসাইড সিটি' },
                    { id: 'outside_city', label: 'আউটসাইড সিটি' },
                    { id: 'airport_transfer', label: 'এয়ারপোর্ট ড্রপ' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTripType(t.id as any)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition text-center ${
                        tripType === t.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/30'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Days */}
              {tripType !== 'airport_transfer' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ভ্রমণের মেয়াদ (দিন)</label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={1}>১ দিন (Full Day)</option>
                    <option value={2}>২ দিন</option>
                    <option value={3}>৩ দিন</option>
                    <option value={4}>৪ দিন</option>
                    <option value={5}>৫ দিন বা ততোধিক</option>
                  </select>
                </div>
              )}

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">পিকআপের তারিখ *</label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">পিকআপের সময়</label>
                  <input
                    type="text"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    placeholder="যেমন: সকাল ৮:০০ টা"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Locations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">পিকআপের ঠিকানা *</label>
                  <input
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder="যেমন: আরডিআরএস মোড়, রংপুর"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">গন্তব্য / ড্রপ লোকেশন</label>
                  <input
                    type="text"
                    value={dropLocation}
                    onChange={(e) => setDropLocation(e.target.value)}
                    placeholder="যেমন: সৈয়দপুর এয়ারপোর্ট বা পুরো রংপুর"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নাম *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="যেমন: মোঃ সাকিব হাসান"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="যেমন: 017xxxxxxxx"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">অতিরিক্ত নোট (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="যেমন: শিশু সহ ভ্রমণ, লাগেজ সংখ্যা..."
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#14532D] text-white font-bold text-xs hover:bg-emerald-900 transition disabled:opacity-50"
                >
                  {submitting ? 'বুকিং জমা হচ্ছে...' : 'বুকিং নিশ্চিত করুন →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CarRentalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
          লোড হচ্ছে...
        </div>
      }
    >
      <CarRentalContent />
    </Suspense>
  );
}

