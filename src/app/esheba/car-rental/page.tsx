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
      alert(err?.response?.data?.message || 'Failed to submit booking. Please try again.');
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
            <FiArrowLeft /> Back to Home
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
                <FaCar className="text-amber-300" />
                <span>eSheba Car Rental & Microbus Service</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
                Professional Rent-a-Car Service
              </h1>
              <p className="mt-2 text-emerald-100 text-sm md:text-base max-w-2xl leading-relaxed">
                AC private cars & microbuses with licensed, experienced drivers for family trips, office tours, weddings & VIP travel across Rangpur and Bangladesh.
              </p>
            </div>

            <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15 backdrop-blur-sm shrink-0">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-300">20+</div>
                <div className="text-[11px] text-emerald-100 font-medium">Verified Vehicles</div>
              </div>
              <div className="w-[1px] h-9 bg-white/20"></div>
              <div className="text-center px-2">
                <div className="text-2xl font-black text-white">24/7</div>
                <div className="text-[11px] text-emerald-100 font-medium">Emergency Support</div>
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
            { id: 'all', label: 'All Vehicles' },
            { id: 'sedan', label: 'Private Car / Sedan' },
            { id: 'microbus', label: 'Microbus (7–12 Seats)' },
            { id: 'suv', label: 'Premium SUV' },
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
              Booking Ref: #{bookingSuccess.booking_id}
            </span>
            <h2 className="text-2xl font-black text-slate-800 mb-2">
              Car Rental Booking Submitted!
            </h2>
            <p className="text-slate-600 text-sm mb-6 leading-relaxed">
              Our rental coordinator will call you shortly to finalize the vehicle, driver, and pickup details.
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Car Model:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.car_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trip Type:</span>
                <span className="font-bold text-slate-800">
                  {bookingSuccess.trip_type === 'inside_city'
                    ? 'Inside City Ride'
                    : bookingSuccess.trip_type === 'outside_city'
                    ? 'Outside City Tour'
                    : 'Airport Drop/Pickup'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pickup Date:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.pickup_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pickup Location:</span>
                <span className="font-bold text-slate-800">{bookingSuccess.pickup_location}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base">
                <span className="text-slate-700">Estimated Fare:</span>
                <span className="text-emerald-700">৳ {Number(bookingSuccess.estimated_cost).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 text-sm transition"
              >
                Book Another Car
              </button>
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-[#14532D] text-white font-semibold text-sm hover:bg-emerald-900 transition"
              >
                Back to Home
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
                <h3 className="font-extrabold text-slate-900 text-base">Popular Inter-City & Airport Routes</h3>
              </div>
              <span className="text-xs text-slate-500">Fixed & affordable fares</span>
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
                      <div>Sedan Car: <b className="text-emerald-700">৳ {r.sedan_fare.toLocaleString()}</b></div>
                      <div>Microbus: <b className="text-emerald-700">৳ {r.microbus_fare.toLocaleString()}</b></div>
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
                    Book This Route →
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
              <h3 className="font-extrabold text-slate-900 text-lg">Available Rental Cars & Microbus Fleet</h3>
              <span className="text-xs text-slate-500">{cars.length} vehicles ready</span>
            </div>

            {loading ? (
              <div className="py-16 text-center text-slate-400">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading vehicles...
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
                            <span>{car.seating_capacity} Seats</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaSnowflake className="text-blue-500" />
                            <span>Chilled AC</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaGasPump className="text-amber-500" />
                            <span>{car.fuel_type}</span>
                          </div>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <FaSuitcase className="text-slate-500" />
                            <span className="truncate">{car.luggage_capacity || 'Luggage Space'}</span>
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
                        <div className="text-[11px] text-slate-400">Inside City Rate</div>
                        <div className="text-lg font-black text-emerald-800">
                          ৳ {Number(car.daily_rate_inside_city).toLocaleString()}
                          <span className="text-[10px] text-slate-400 font-normal"> / day</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenBooking(car)}
                        className="px-5 py-2.5 rounded-xl bg-[#14532D] text-white font-bold text-xs hover:bg-emerald-900 transition shadow-xs"
                      >
                        Book Now →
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
                Why Choose Sohojogi Car Rental?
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
                <h3 className="font-extrabold text-slate-900 text-base">Book a Car Rental</h3>
                <p className="text-xs text-slate-500">Enter your trip plan to confirm a car with driver</p>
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
                  <div className="text-[11px] text-emerald-700">{selectedCar.seating_capacity} Seats • With Driver</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-emerald-800">Estimated Fare</div>
                  <span className="text-base font-black text-emerald-950">
                    ৳ {estimatedCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Trip Type Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Trip Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'inside_city', label: 'Inside City' },
                    { id: 'outside_city', label: 'Outside City' },
                    { id: 'airport_transfer', label: 'Airport Drop' },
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Trip Duration (Days)</label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={1}>1 Day (Full Day)</option>
                    <option value={2}>2 Days</option>
                    <option value={3}>3 Days</option>
                    <option value={4}>4 Days</option>
                    <option value={5}>5 Days or More</option>
                  </select>
                </div>
              )}

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Date *</label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Time</label>
                  <input
                    type="text"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    placeholder="e.g. 08:00 AM"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Locations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Address *</label>
                  <input
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder="e.g. RDRS Mor, Rangpur"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destination / Drop Location</label>
                  <input
                    type="text"
                    value={dropLocation}
                    onChange={(e) => setDropLocation(e.target.value)}
                    placeholder="e.g. Saidpur Airport or Rangpur City"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Customer Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Md. Sakib Hasan"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 017xxxxxxxx"
                    className="w-full h-11 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Additional Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Traveling with kids, luggage count..."
                  className="w-full h-10 px-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-[#14532D] text-white font-bold text-xs hover:bg-emerald-900 transition disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Confirm Booking →'}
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
          Loading...
        </div>
      }
    >
      <CarRentalContent />
    </Suspense>
  );
}

