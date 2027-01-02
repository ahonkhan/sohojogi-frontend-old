"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import Modal from '@/components/common/Modal';
import { softwareApi } from '@/lib/api';

interface SoftwareItem {
  id: number;
  slug: string;
  type: 'ready' | 'custom';
  title: string;
  category: string;
  badge?: string | null;
  version?: string | null;
  icon: string;
  accent_theme: 'green' | 'orange';
  tagline?: string | null;
  features: string[];
  support_items: string[];
  price: string;
  price_note?: string | null;
  service_charge?: string | null;
  payment_policy?: string | null;
  delivery_time: string;
  demo_url?: string | null;
  demo_username?: string | null;
  demo_password?: string | null;
  rating_count: number;
  sales_count: number;
}

const GREEN_PALETTE = {
  accentBg: 'linear-gradient(145deg, #14532d 0%, #059669 100%)',
  accentText: '#ffffff',
  badgeBg: '#ffffff',
  badgeText: '#14532d',
  checkColor: '#34d399',
};

const ORANGE_PALETTE = {
  accentBg: 'linear-gradient(145deg, #ea580c 0%, #f97316 100%)',
  accentText: '#ffffff',
  badgeBg: '#ffffff',
  badgeText: '#c2410c',
  checkColor: '#fb923c',
};

function SoftwareCard({
  item,
  onDetails,
  onDemo,
  onOrder,
}: {
  item: SoftwareItem;
  onDetails: (software: SoftwareItem) => void;
  onDemo: (software: SoftwareItem) => void;
  onOrder: (software: SoftwareItem) => void;
}) {
  const palette = item.accent_theme === 'orange' ? ORANGE_PALETTE : GREEN_PALETTE;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      {/* Split Brand Preview Banner */}
      <div className="grid h-[158px] w-full grid-cols-[44%_56%] overflow-hidden">
        <div
          className="relative flex flex-col justify-between p-3"
          style={{ background: palette.accentBg, color: palette.accentText }}
        >
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-1">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs shadow-sm"
                style={{ backgroundColor: palette.badgeBg, color: palette.badgeText }}
              >
                <i className={`bi ${item.icon || 'bi-box-seam-fill'}`} />
              </span>
              {item.version && (
                <span
                  className="shrink-0 rounded-full px-1.5 py-0.5 text-[0.52rem] font-extrabold uppercase tracking-wider shadow-sm"
                  style={{ backgroundColor: palette.badgeBg, color: palette.badgeText }}
                >
                  {item.version}
                </span>
              )}
            </div>
            <div className="text-[1.05rem] font-black leading-tight tracking-tight text-white drop-shadow-sm">
              {item.title}
            </div>
          </div>

          <div className="my-auto py-1">
            <div className="text-[0.7rem] font-medium leading-[1.25] text-white/90 line-clamp-2">
              {item.tagline || item.category}
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-[1px] w-full rounded-full bg-white/30" />
            <div className="flex items-center justify-between text-[0.55rem] font-bold uppercase tracking-wider text-white/90">
              <span>{item.delivery_time}</span>
              <span>24/7</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-[#0c1015] p-3 text-white">
          <div className="space-y-1.5">
            {(item.features || []).slice(0, 4).map((feature, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-[0.61rem] leading-tight text-slate-200">
                <i
                  className="bi bi-check-circle-fill mt-0.5 shrink-0 text-[0.62rem]"
                  style={{ color: palette.checkColor }}
                />
                <span className="line-clamp-1">{feature}</span>
              </div>
            ))}
          </div>

          <div className="mt-2 border-t border-white/10 pt-2">
            <div className="mb-1 text-[0.5rem] font-semibold uppercase tracking-widest text-slate-400">
              Platform Ready
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {['WEB', 'CLOUD', 'SMS', 'POS'].map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-white/10 px-1.5 py-0.5 text-[0.52rem] font-bold tracking-wide text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3
            className="mb-1 line-clamp-1 text-[1.02rem] font-extrabold tracking-tight text-slate-800"
            title={`${item.title} | ${item.category}`}
          >
            <span style={{ color: palette.badgeText }}>{item.title}</span>{' '}
            <span className="font-normal text-slate-300">|</span>{' '}
            <span className="text-[0.9rem] font-semibold text-slate-600">{item.category}</span>
          </h3>
          <p className="mb-0 text-[0.76rem] text-slate-500">
            <em className="italic text-slate-400">by</em>{' '}
            <span className="font-semibold text-slate-600">Sohojogi</span>
            {item.badge && (
              <>
                {' '}<em className="italic text-slate-400">in</em>{' '}
                <span className="font-medium text-slate-600">{item.badge}</span>
              </>
            )}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1">
            <span className="text-[1.18rem] font-extrabold leading-none text-slate-700">
              {item.price.replace(/\s+/g, '')}
            </span>
            {item.price_note && (
              <span className="text-[0.65rem] font-semibold text-slate-400">{item.price_note}</span>
            )}
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-1">
              <div className="flex items-center gap-0.5 text-[0.65rem] text-amber-400">
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
              </div>
              <span className="text-[0.68rem] text-slate-400">({item.rating_count || 0})</span>
            </div>
            <div className="text-[0.68rem] text-slate-500">{item.sales_count || 0} Sales</div>
          </div>
        </div>

        {/* 2 Action Buttons matching DoctorCard solid colors */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onDetails(item)}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-accent px-2 text-[0.78rem] font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98]"
          >
            <i className="bi bi-info-circle-fill text-[0.8rem]" />
            <span>Details</span>
          </button>

          <button
            type="button"
            onClick={() => (item.type === 'ready' ? onDemo(item) : onOrder(item))}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-brand px-2 text-[0.78rem] font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.98]"
          >
            <i className={`bi ${item.type === 'ready' ? 'bi-play-circle-fill' : 'bi-send-fill'} text-[0.8rem]`} />
            <span>{item.type === 'ready' ? 'Live Demo' : 'Get Quote'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SoftwareShowcaseSection() {
  const [activeTab, setActiveTab] = useState<'ready' | 'custom'>('ready');
  const [products, setProducts] = useState<SoftwareItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const swiperRef = useRef<SwiperType | null>(null);

  const [selectedSoftware, setSelectedSoftware] = useState<SoftwareItem | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    setLoading(true);
    softwareApi
      .getAll()
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentList = products.filter((p) => p.type === activeTab);
  const pageSize = 4;
  const totalPages = Math.ceil(currentList.length / pageSize);

  const handleTabChange = (tab: 'ready' | 'custom') => {
    setActiveTab(tab);
    setActiveSlideIndex(0);
    if (swiperRef.current) swiperRef.current.slideTo(0);
  };

  const handleOpenDetails = (software: SoftwareItem) => {
    setSelectedSoftware(software);
    setDetailsModalOpen(true);
  };

  const handleOpenOrder = (software: SoftwareItem) => {
    setSelectedSoftware(software);
    setSubmitted(false);
    setSubmitError('');
    setOrderModalOpen(true);
  };

  const handleOpenDemo = (software: SoftwareItem) => {
    setSelectedSoftware(software);
    setDemoModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoftware) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await softwareApi.submitOrder({
        software_product_id: selectedSoftware.id,
        software_title: selectedSoftware.title,
        order_type: selectedSoftware.type,
        client_name: clientName.trim(),
        client_phone: clientPhone.trim(),
        client_company: clientCompany.trim() || undefined,
        notes: clientNote.trim() || undefined,
      });
      setSubmitted(true);
      setClientName('');
      setClientPhone('');
      setClientCompany('');
      setClientNote('');
    } catch (err: any) {
      setSubmitError(err?.response?.data?.message || 'Failed to submit order request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#F2F9F6] py-10 sm:py-12" id="ready-software">
      <div className="page-container relative z-10">
        <div className="mb-8 text-center">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-sm">
            <i className="bi bi-laptop text-sm text-emerald-600" />
            <span>IT &amp; Software Solutions</span>
          </div>
          <h2 className="mb-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Smart Software for Smarter Business
          </h2>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Live software catalog managed directly from the Admin Panel — zero dummy data.
          </p>

          <div className="mt-6 inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => handleTabChange('ready')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'ready'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-box-seam-fill text-base" />
              <span>Ready Software</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('custom')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 ${
                activeTab === 'custom'
                  ? 'bg-brand text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <i className="bi bi-gear-wide-connected text-base" />
              <span>Custom Software</span>
            </button>
          </div>
        </div>

        <div className="relative">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-[320px] animate-pulse rounded-md border border-slate-200 bg-white" />
              ))}
            </div>
          ) : currentList.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <i className="bi bi-box-seam mb-2 block text-4xl text-slate-300" />
              <h4 className="mb-1 text-base font-bold text-slate-800">
                No {activeTab === 'ready' ? 'ready' : 'custom'} software published yet
              </h4>
              <p className="mb-4 text-xs text-slate-500">
                Add software products from <strong>Admin Panel → Platform Services → Software &amp; Orders</strong> to display them here.
              </p>
              <Link
                href="/esheba/software-services"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white"
              >
                <span>View Software Services</span>
                <i className="bi bi-arrow-right" />
              </Link>
            </div>
          ) : (
            <>
              {currentList.length > pageSize && (
                <>
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slidePrev()}
                    aria-label="Previous software"
                    className="absolute -left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:flex lg:-left-5"
                  >
                    <i className="bi bi-chevron-left text-base" />
                  </button>
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slideNext()}
                    aria-label="Next software"
                    className="absolute -right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:flex lg:-right-5"
                  >
                    <i className="bi bi-chevron-right text-base" />
                  </button>
                </>
              )}

              {mounted ? (
                <Swiper
                  key={activeTab}
                  modules={[Autoplay, Navigation]}
                  onSwiper={(swiper) => {
                    swiperRef.current = swiper;
                  }}
                  onSlideChange={(swiper) => setActiveSlideIndex(swiper.activeIndex)}
                  spaceBetween={20}
                  slidesPerView={1}
                  slidesPerGroup={1}
                  autoplay={
                    currentList.length > pageSize
                      ? { delay: 4000, disableOnInteraction: true, pauseOnMouseEnter: true }
                      : false
                  }
                  breakpoints={{
                    640: { slidesPerView: 2, slidesPerGroup: 2 },
                    1024: { slidesPerView: 4, slidesPerGroup: 4 },
                  }}
                  className="!pb-2"
                >
                  {currentList.map((item) => (
                    <SwiperSlide key={item.id} className="!h-auto">
                      <SoftwareCard
                        item={item}
                        onDetails={handleOpenDetails}
                        onDemo={handleOpenDemo}
                        onOrder={handleOpenOrder}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <div className="grid grid-cols-1 gap-5 pb-2 sm:grid-cols-2 lg:grid-cols-4">
                  {currentList.slice(0, pageSize).map((item) => (
                    <SoftwareCard
                      key={item.id}
                      item={item}
                      onDetails={handleOpenDetails}
                      onDemo={handleOpenDemo}
                      onOrder={handleOpenOrder}
                    />
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div className="mt-5 flex items-center justify-center gap-2">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const isActive = Math.floor(activeSlideIndex / pageSize) === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Go to software slide ${idx + 1}`}
                        onClick={() => swiperRef.current?.slideTo(idx * pageSize)}
                        className={`h-2.5 rounded-full transition-all duration-200 ${
                          isActive ? 'w-7 bg-brand' : 'w-2.5 bg-slate-300 hover:bg-emerald-400'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Details Modal */}
      <Modal open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)} size="lg">
        {selectedSoftware && (
          <div className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-2xl text-brand border border-emerald-200">
                  <i className={`bi ${selectedSoftware.icon || 'bi-box-seam-fill'}`} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="mb-0 text-xl font-extrabold text-slate-900">{selectedSoftware.title}</h3>
                    {selectedSoftware.badge && (
                      <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                        {selectedSoftware.badge}
                      </span>
                    )}
                  </div>
                  <p className="mb-0 text-xs font-semibold text-emerald-700 mt-0.5">{selectedSoftware.category}</p>
                </div>
              </div>
              <button type="button" onClick={() => setDetailsModalOpen(false)} className="icon-btn !h-8 !w-8 shrink-0" aria-label="Close">
                <i className="bi bi-x-lg text-sm" />
              </button>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:grid-cols-4">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Price / Setup</div>
                <div className="text-lg font-black text-brand">{selectedSoftware.price}</div>
                {selectedSoftware.price_note && <div className="text-[10.5px] text-slate-500">{selectedSoftware.price_note}</div>}
              </div>
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Service Charge</div>
                <div className="text-xs font-bold text-slate-800 mt-1">{selectedSoftware.service_charge || '—'}</div>
              </div>
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Payment Policy</div>
                <div className="text-xs font-bold text-slate-800 mt-1">{selectedSoftware.payment_policy || '—'}</div>
              </div>
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Delivery Time</div>
                <div className="text-xs font-bold text-emerald-700 mt-1">{selectedSoftware.delivery_time}</div>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <i className="bi bi-stars text-orange-500" />
                  Key Features
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(selectedSoftware.features || []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <i className="bi bi-check-circle-fill mt-0.5 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-slate-50 p-4">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <i className="bi bi-headset text-brand" />
                  Support Included
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(selectedSoftware.support_items || []).map((sup, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <i className="bi bi-shield-check mt-0.5 shrink-0 text-emerald-600" />
                      <span>{sup}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row">
              {selectedSoftware.type === 'ready' && (
                <button
                  type="button"
                  onClick={() => {
                    setDetailsModalOpen(false);
                    handleOpenDemo(selectedSoftware);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
                >
                  <i className="bi bi-play-circle-fill" />
                  <span>Live Demo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDetailsModalOpen(false);
                  handleOpenOrder(selectedSoftware);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-deep"
              >
                <i className="bi bi-cart-check-fill" />
                <span>{selectedSoftware.type === 'ready' ? 'Order Now' : 'Get Proposal'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Order Modal (Real Backend POST) */}
      <Modal open={orderModalOpen} onClose={() => setOrderModalOpen(false)} size="md">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                {selectedSoftware?.type === 'ready' ? 'Software Order Request' : 'Custom Project Proposal'}
              </span>
              <h3 className="mb-0 text-lg font-bold text-slate-900 sm:text-xl">{selectedSoftware?.title}</h3>
            </div>
            <button type="button" onClick={() => setOrderModalOpen(false)} className="icon-btn !h-8 !w-8" aria-label="Close">
              <i className="bi bi-x-lg text-sm" />
            </button>
          </div>

          {submitted ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
                <i className="bi bi-check-lg" />
              </div>
              <h4 className="mb-1 text-lg font-bold text-slate-900">Your order request has been saved!</h4>
              <p className="text-sm text-slate-600">Our software consultant will contact you shortly on the mobile number provided.</p>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3.5">
              {submitError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {submitError}
                </div>
              )}

              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200/70">
                <div className="flex justify-between font-semibold">
                  <span>Price: <strong className="text-brand font-bold">{selectedSoftware?.price}</strong></span>
                  <span>Delivery: <strong className="text-slate-800">{selectedSoftware?.delivery_time}</strong></span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Your Name *</label>
                <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Md. Rafiqul Islam" className="input-tl" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Mobile Number *</label>
                <input type="tel" required value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="e.g. 01711XXXXXX" className="input-tl" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Company or Business Name (if any)</label>
                <input type="text" value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} placeholder="e.g. Al-Madina Pharmacy" className="input-tl" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Specific Requirements / Notes</label>
                <textarea rows={2} value={clientNote} onChange={(e) => setClientNote(e.target.value)} placeholder="Which features do you need..." className="input-tl" />
              </div>

              <button type="submit" disabled={submitting} className="btn w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-deep disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          )}
        </div>
      </Modal>

      {/* Live Demo Modal */}
      <Modal open={demoModalOpen} onClose={() => setDemoModalOpen(false)} size="md">
        <div className="p-5 sm:p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
            <i className="bi bi-display" />
          </div>
          <h3 className="mb-1 text-lg font-bold text-slate-900 sm:text-xl">{selectedSoftware?.title} - Live Demo</h3>
          <p className="mb-4 text-xs text-slate-500">Explore features, dashboards, and reports directly.</p>

          {(selectedSoftware?.demo_username || selectedSoftware?.demo_password) && (
            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs space-y-1.5">
              <div className="font-bold text-slate-700">Demo Access Details:</div>
              {selectedSoftware?.demo_username && (
                <div>Username: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">{selectedSoftware.demo_username}</code></div>
              )}
              {selectedSoftware?.demo_password && (
                <div>Password: <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-bold">{selectedSoftware.demo_password}</code></div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setDemoModalOpen(false);
                if (selectedSoftware) handleOpenOrder(selectedSoftware);
              }}
              className="btn flex-1 rounded-lg bg-accent py-2 text-xs font-bold text-white hover:brightness-110 inline-flex items-center justify-center gap-1.5"
            >
              <i className="bi bi-cart-check-fill" />
              <span>Order Now</span>
            </button>
            {selectedSoftware?.demo_url && (
              <a
                href={selectedSoftware.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn flex-1 rounded-lg bg-brand py-2 text-xs font-bold text-white hover:bg-brand-deep"
              >
                Go to Live Demo <i className="bi bi-box-arrow-up-right ml-1" />
              </a>
            )}
          </div>
        </div>
      </Modal>
    </section>
  );
}
