"use client";

import React, { useEffect, useState } from 'react';
import { caregiverApi } from '@/lib/api';

interface PackageOption {
  id: string;
  category: 'weekly' | 'monthly';
  title: string;
  price: number;
  image: string;
}

interface CartItem {
  pkg: PackageOption;
  quantity: number;
  scheduleDate: string;
  scheduleTime: string;
  selected: boolean;
}

const PACKAGES: PackageOption[] = [
  {
    id: 'weekly-12h',
    category: 'weekly',
    title: '7 Days - 12 Hours',
    price: 8778,
    image: '/assets/images/doctor-1.jpg',
  },
  {
    id: 'weekly-24h',
    category: 'weekly',
    title: '7 Days - 24 Hours',
    price: 10972.5,
    image: '/assets/images/doctor-2.jpg',
  },
  {
    id: 'monthly-12h',
    category: 'monthly',
    title: 'Monthly - 12 Hours',
    price: 31350,
    image: '/assets/images/doctor-3.jpg',
  },
  {
    id: 'monthly-24h',
    category: 'monthly',
    title: 'Monthly - 24 Hours',
    price: 37620,
    image: '/assets/images/blood-donation.jpg',
  },
];

const TIME_SLOTS = [
  '9 - 10 am',
  '10 - 11 am',
  '11 - 12 pm',
  '12 - 1 pm',
  '1 - 2 pm',
  '2 - 3 pm',
  '3 - 4 pm',
  '4 - 5 pm',
  '5 - 6 pm',
  '6 - 7 pm',
  '7 - 8 pm',
];

const FAQS = [
  {
    q: 'What does in-home care giving?',
    a: 'We provide compassionate, trained caregivers for elderly, post-operative, and bedridden patients at home—covering hygiene, feeding, medication reminders, mobility support, and vital monitoring.',
  },
  {
    q: 'What qualifies a Caregiver to join our platform?',
    a: 'All caregivers undergo NID verification, police clearance, background checks, and practical nursing/caregiving training.',
  },
  {
    q: 'Are our caregivers trained and experienced?',
    a: 'Yes, every caregiver has verified clinical or home-care experience.',
  },
  {
    q: 'Are caregivers allowed to administer injections and IV therapy?',
    a: 'Basic caregiving covers vitals, oral medication reminders, and hygiene. Specialized nursing procedures can be requested separately.',
  },
];

function getUpcomingDates(days = 10) {
  const list: { iso: string; dayNum: string; dayName: string; fullLabel: string }[] = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const dayNum = String(d.getDate());
    const dayName = i === 0 ? 'TODAY' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const fullLabel = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    list.push({ iso, dayNum, dayName, fullLabel });
  }
  return list;
}

export default function CaregiversPage() {
  const [selectedCategory, setSelectedCategory] = useState<'weekly' | 'monthly'>('weekly');
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'weekly-12h': 1,
    'weekly-24h': 1,
    'monthly-12h': 1,
    'monthly-24h': 1,
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'faq' | 'how' | 'reviews' | 'details'>('overview');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Schedule Modal state
  const [upcomingDates, setUpcomingDates] = useState<{ iso: string; dayNum: string; dayName: string; fullLabel: string }[]>([]);
  const [pendingPkg, setPendingPkg] = useState<PackageOption | null>(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [confirmScheduleOpen, setConfirmScheduleOpen] = useState(false);
  const [selectedDateIso, setSelectedDateIso] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('10 - 11 am');

  useEffect(() => {
    const dates = getUpcomingDates(10);
    setUpcomingDates(dates);
    if (dates[0]) {
      setSelectedDateIso((prev) => prev || dates[0].iso);
    }
  }, []);

  // Cart & Checkout state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState(false);

  // Customer info
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState('');

  const visiblePackages = PACKAGES.filter((p) => p.category === selectedCategory);
  const selectedDateObj = upcomingDates.find((d) => d.iso === selectedDateIso) || upcomingDates[0];

  const handleOpenSchedule = (pkg: PackageOption) => {
    setPendingPkg(pkg);
    setScheduleModalOpen(true);
  };

  const handleConfirmScheduleStep1 = () => {
    setScheduleModalOpen(false);
    setConfirmScheduleOpen(true);
  };

  const handleFinalAddToCart = () => {
    if (!pendingPkg) return;
    const qty = quantities[pendingPkg.id] || 1;
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (c) =>
          c.pkg.id === pendingPkg.id &&
          c.scheduleDate === selectedDateIso &&
          c.scheduleTime === selectedTimeSlot
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], quantity: copy[existingIdx].quantity + qty };
        return copy;
      }
      return [
        ...prev,
        {
          pkg: pendingPkg,
          quantity: qty,
          scheduleDate: selectedDateIso,
          scheduleTime: selectedTimeSlot,
          selected: true,
        },
      ];
    });
    setConfirmScheduleOpen(false);
    setToastMsg(`${qty} item${qty > 1 ? 's' : ''} added successfully`);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const totalSelectedAmount = cart
    .filter((i) => i.selected)
    .reduce((sum, i) => sum + i.pkg.price * i.quantity, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setOrderError('Please enter your name and mobile number.');
      return;
    }
    const selectedItems = cart.filter((i) => i.selected);
    if (selectedItems.length === 0) {
      setOrderError('Please select at least one service.');
      return;
    }
    setSubmitting(true);
    setOrderError('');
    try {
      const first = selectedItems[0];
      await (caregiverApi as any).book({
        patient_name: customerName.trim(),
        phone: customerPhone.trim(),
        address: customerAddress.trim() || 'Dhaka',
        service_type: selectedItems.map((i) => `${i.pkg.title} x${i.quantity}`).join(', '),
        start_date: first.scheduleDate,
        notes: `${first.scheduleTime}${notes ? ` | ${notes}` : ''}`,
      } as any);
      setOrderSuccess(true);
      setCart([]);
    } catch {
      setOrderError('Failed to submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkoutMode) {
    return (
      <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="page-container max-w-5xl">
          <button
            type="button"
            onClick={() => {
              setCheckoutMode(false);
              setOrderSuccess(false);
            }}
            className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-emerald-700"
          >
            <i className="bi bi-arrow-left" /> Back to service
          </button>

          {orderSuccess ? (
            <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
                <i className="bi bi-check-lg text-2xl" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Your caregiver order is confirmed!</h2>
              <p className="mt-1 text-sm text-slate-600">Our representative will contact you shortly.</p>
              <button
                type="button"
                onClick={() => {
                  setCheckoutMode(false);
                  setOrderSuccess(false);
                }}
                className="mt-5 rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                Back to Home
              </button>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <h3 className="mb-3 text-sm font-extrabold text-slate-900">Customer Information</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone (+8801XXXXXXXXX) *"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Full Address (House, Road, Area)"
                    className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <h3 className="mb-3 text-sm font-extrabold text-slate-900">My Cart ({cart.length})</h3>
                  <div className="space-y-3">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                        <div className="flex items-center gap-3">
                          <img src={item.pkg.image} alt={item.pkg.title} className="h-14 w-14 rounded-lg object-cover" />
                          <div>
                            <div className="text-sm font-bold text-slate-900">{item.pkg.title}</div>
                            <div className="text-xs font-bold text-emerald-700">৳{item.pkg.price.toLocaleString()}</div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              <i className="bi bi-calendar3 mr-1" />
                              {item.scheduleDate}, {item.scheduleTime}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((c, i) => (i === idx ? { ...c, quantity: Math.max(1, c.quantity - 1) } : c))
                              )
                            }
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) =>
                                prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + 1 } : c))
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <h3 className="mb-3 text-sm font-extrabold text-slate-900">Payment summary</h3>
                  <div className="space-y-2 border-b border-slate-100 pb-3 text-xs">
                    {cart
                      .filter((i) => i.selected)
                      .map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-700">
                          <span>
                            {item.pkg.title} x {item.quantity}
                          </span>
                          <span className="font-bold">৳{(item.pkg.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>৳{totalSelectedAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery Charge</span>
                      <span>৳0</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-extrabold text-slate-900">
                      <span>Amount to be paid</span>
                      <span>৳{totalSelectedAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <label className="mb-1.5 block text-xs font-extrabold text-slate-900">Add notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Write comment here..."
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-emerald-500"
                  />
                  {orderError && <p className="mt-2 text-xs font-semibold text-red-600">{orderError}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-3 w-full rounded-xl bg-[#D81B60] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#B81450] disabled:opacity-60"
                  >
                    {submitting ? 'Processing...' : 'Proceed to pay'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="page-container">
        {/* Top Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Caregiver</h1>
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <i className="bi bi-star-fill text-amber-400" />
              <span className="font-bold text-slate-900">4.52</span>
              <span>out of 5 (2273 reviews)</span>
            </div>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D81B60] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#B81450]"
            >
              <i className="bi bi-cart3" />
              My Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Sidebar: Select a service & Packages */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h2 className="mb-3 text-base font-extrabold text-slate-900">Select a service</h2>
              <div className="space-y-3">
                <div
                  className={`overflow-hidden rounded-2xl border transition-all ${
                    selectedCategory === 'weekly'
                      ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-500 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('weekly')}
                    className="flex w-full items-center gap-3 p-3.5 text-left"
                  >
                    <img src="/assets/images/doctor-1.jpg" alt="Weekly" className="h-12 w-12 rounded-xl object-cover shadow-2xs" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-slate-900">Weekly Caregiver Package</div>
                      <div className="text-xs text-slate-500">Starts from <span className="font-bold text-emerald-700">৳8,778</span></div>
                    </div>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedCategory === 'weekly' ? 'border-emerald-600' : 'border-slate-300'}`}>
                      {selectedCategory === 'weekly' && <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('weekly');
                      handleOpenSchedule(PACKAGES[0]);
                    }}
                    className="flex w-full items-center justify-between border-t border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <span className="flex items-center gap-1.5">
                      <i className="bi bi-calendar3 text-emerald-600" />
                      Tap to Schedule
                    </span>
                    <i className="bi bi-chevron-down text-[11px]" />
                  </button>
                </div>

                <div
                  className={`overflow-hidden rounded-2xl border transition-all ${
                    selectedCategory === 'monthly'
                      ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-500 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('monthly')}
                    className="flex w-full items-center gap-3 p-3.5 text-left"
                  >
                    <img src="/assets/images/doctor-3.jpg" alt="Monthly" className="h-12 w-12 rounded-xl object-cover shadow-2xs" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-extrabold text-slate-900">Monthly Caregiver Package</div>
                      <div className="text-xs text-slate-500">Starts from <span className="font-bold text-emerald-700">৳31,350</span></div>
                    </div>
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedCategory === 'monthly' ? 'border-emerald-600' : 'border-slate-300'}`}>
                      {selectedCategory === 'monthly' && <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('monthly');
                      handleOpenSchedule(PACKAGES[2]);
                    }}
                    className="flex w-full items-center justify-between border-t border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <span className="flex items-center gap-1.5">
                      <i className="bi bi-calendar3 text-emerald-600" />
                      Tap to Schedule
                    </span>
                    <i className="bi bi-chevron-down text-[11px]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Package Cards */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {selectedCategory === 'weekly' ? 'Weekly Caregiver Package' : 'Monthly Caregiver Package'}
                </h3>
                <span className="text-xs text-slate-500">({visiblePackages.length} Options)</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {visiblePackages.map((pkg) => {
                  const qty = quantities[pkg.id] || 1;
                  return (
                    <div key={pkg.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
                      <div className="relative mb-2 h-28 overflow-hidden rounded-lg">
                        <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover" />
                        <div className="absolute right-1.5 bottom-1.5 left-1.5 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-xs">
                            <button
                              type="button"
                              onClick={() =>
                                setQuantities((prev) => ({ ...prev, [pkg.id]: Math.max(1, (prev[pkg.id] || 1) - 1) }))
                              }
                            >
                              -
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setQuantities((prev) => ({ ...prev, [pkg.id]: (prev[pkg.id] || 1) + 1 }))
                              }
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenSchedule(pkg)}
                            className="rounded-full bg-[#D81B60] px-3 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-[#B81450]"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-slate-900">{pkg.title}</div>
                      <div className="text-xs font-extrabold text-emerald-700">৳ {pkg.price.toLocaleString()}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Content: Banner + Tabs + Details */}
          <div className="space-y-4 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <img
                src="/assets/images/doctor-2.jpg"
                alt="Caregiver Service"
                className="h-48 w-full object-cover sm:h-56"
              />
              <div className="flex flex-wrap gap-2 border-t border-slate-100 p-3">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'faq', label: 'FAQ' },
                  { id: 'how', label: 'How to Order' },
                  { id: 'reviews', label: 'Reviews' },
                  { id: 'details', label: 'Details' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as any)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      activeTab === t.id
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'overview' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-2 text-lg font-extrabold text-slate-900">
                  Our dedicated caregivers deliver compassionate and professional support to help you or your loved ones maintain independence and comfort at home.
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  <li>Monitoring and recording patient&apos;s vital signs.</li>
                  <li>Basic patient hygiene including diaper care &amp; cleaning.</li>
                  <li>Ensuring timely medicine intake &amp; feeding support.</li>
                  <li>Patient mobilization and position changing to prevent bedsores.</li>
                  <li>Emergency situation identification and management.</li>
                </ul>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-3 text-lg font-extrabold text-slate-900">FAQ</h3>
                <div className="space-y-2">
                  {FAQS.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-100 p-3">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-900 sm:text-sm"
                      >
                        <span>{item.q}</span>
                        <i className={`bi ${openFaq === idx ? 'bi-chevron-up' : 'bi-chevron-down'}`} />
                      </button>
                      {openFaq === idx && <p className="mt-2 text-xs text-slate-600">{item.a}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'how' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-3 text-lg font-extrabold text-slate-900">How to order</h3>
                <ol className="list-decimal space-y-2 pl-5 text-xs text-slate-700 sm:text-sm">
                  <li><strong>Select service:</strong> Choose Weekly or Monthly Caregiver package and click Add.</li>
                  <li><strong>Book your schedule:</strong> Pick your preferred date and time slot.</li>
                  <li><strong>Place order:</strong> Confirm from My Cart and proceed to checkout.</li>
                </ol>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-2 text-lg font-extrabold text-slate-900">Reviews (4.52 / 5)</h3>
                <p className="text-xs text-slate-600">Very good service. Caregiver was punctual and polite.</p>
              </div>
            )}

            {activeTab === 'details' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-2 text-lg font-extrabold text-slate-900">Package Details</h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  12 Hours &amp; 24 Hours Weekly/Monthly caregiver packages include verified professionals with NID &amp; police clearance.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <i className="bi bi-check2" />
          </span>
          <span className="text-xs font-bold text-slate-800">{toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              setToastMsg(null);
              setCartDrawerOpen(true);
            }}
            className="text-xs font-extrabold text-[#D81B60] hover:underline"
          >
            Go to cart &gt;
          </button>
        </div>
      )}

      {/* Select Schedule Modal */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">Select Schedule</h3>
              <button type="button" onClick={() => setScheduleModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <p className="mb-3 text-center text-sm font-bold text-slate-800">When would you like Sohojogi to serve you?</p>
            <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
              {upcomingDates.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDateIso(d.iso)}
                  className={`flex min-w-[58px] flex-col items-center rounded-xl border px-3 py-2 text-center transition ${
                    selectedDateIso === d.iso
                      ? 'border-[#D81B60] bg-pink-50 text-[#D81B60]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <span className="text-base font-extrabold">{d.dayNum}</span>
                  <span className="text-[10px] font-bold">{d.dayName}</span>
                </button>
              ))}
            </div>
            <p className="mb-2 text-center text-xs text-slate-500">Select your preferred time</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTimeSlot(slot)}
                  className={`rounded-lg border py-2 text-xs font-bold transition ${
                    selectedTimeSlot === slot
                      ? 'border-[#D81B60] bg-pink-50 text-[#D81B60]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-pink-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={handleConfirmScheduleStep1}
                className="rounded-xl bg-[#D81B60] px-8 py-2.5 text-sm font-bold text-white hover:bg-[#B81450]"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Schedule Modal */}
      {confirmScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-[#D81B60]">
                <i className="bi bi-calendar-check text-lg" />
              </span>
              <button type="button" onClick={() => setConfirmScheduleOpen(false)} className="text-slate-400 hover:text-slate-700">
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              {selectedDateObj?.fullLabel}, {selectedTimeSlot}
            </h3>
            <p className="mt-1 text-xs text-slate-600">Are you sure about this schedule order for receiving service?</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmScheduleOpen(false);
                  setScheduleModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-[#D81B60]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleFinalAddToCart}
                className="rounded-xl bg-[#D81B60] px-5 py-2 text-xs font-bold text-white hover:bg-[#B81450]"
              >
                Yes, Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Slide-over Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">My Cart ({cart.length})</h3>
              <button type="button" onClick={() => setCartDrawerOpen(false)} className="text-slate-500 hover:text-slate-800">
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center gap-3">
                    <img src={item.pkg.image} alt={item.pkg.title} className="h-12 w-12 rounded-lg object-cover" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.pkg.title}</div>
                      <div className="text-xs font-bold text-emerald-700">৳{item.pkg.price.toLocaleString()}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.scheduleDate}, {item.scheduleTime}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold">x{item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="mb-3 flex justify-between text-sm font-extrabold text-slate-900">
                <span>Total</span>
                <span>৳{totalSelectedAmount.toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  setCheckoutMode(true);
                }}
                className="w-full rounded-xl bg-[#D81B60] py-3 text-sm font-bold text-white hover:bg-[#B81450]"
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
