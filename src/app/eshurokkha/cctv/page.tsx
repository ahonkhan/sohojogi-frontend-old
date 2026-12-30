"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { esurokkhaApi } from '@/lib/api';
import Modal, { ModalCloseButton } from '@/components/common/Modal';

// Fallback Component Catalogue
const DEFAULT_CATALOGUE = {
  indoor_cameras: [
    {
      id: 'cam_in_2mp_ir',
      name: '2MP Full HD Indoor Dome IR',
      brand: 'Hikvision / Dahua',
      resolution: '2.0 MP 1080P',
      description: '20m smart night vision, indoor plastic dome, clear day/night view',
      price: 1450,
      unit_price: 1450,
      badge: 'Budget',
    },
    {
      id: 'cam_in_2mp_audio',
      name: '2MP Built-in Audio Recording Dome',
      brand: 'Hikvision Audio Series',
      resolution: '2.0 MP Mic Included',
      description: 'Built-in high-sensitivity microphone (clear voice recording) + night vision',
      price: 1850,
      unit_price: 1850,
      badge: 'Popular Audio',
    },
    {
      id: 'cam_in_colorvu',
      name: '2MP ColorVu 24/7 Color Night Vision',
      brand: 'Hikvision ColorVu Series',
      resolution: '2.0 MP Full-Color',
      description: '100% full-color crisp photos and video even in complete darkness',
      price: 2400,
      unit_price: 2400,
      badge: 'Color Night',
    },
  ],
  outdoor_cameras: [
    {
      id: 'cam_out_2mp_metal',
      name: '2MP Weatherproof Outdoor Bullet',
      brand: 'Hikvision / Dahua',
      resolution: '2.0 MP IP67 Weatherproof',
      description: 'IP67 waterproof metal body, durable in rain, wind & sun, 25m night vision',
      price: 1650,
      unit_price: 1650,
      badge: 'Outdoor Metal',
    },
    {
      id: 'cam_out_2mp_audio',
      name: '2MP Outdoor Audio Recording Bullet',
      brand: 'Hikvision Outdoor Audio',
      resolution: '2.0 MP Mic Included',
      description: 'Waterproof metal bullet with outdoor sound recording microphone',
      price: 2050,
      unit_price: 2050,
      badge: 'Bestseller',
    },
    {
      id: 'cam_out_colorvu',
      name: '2MP ColorVu 24/7 Full-Color Bullet',
      brand: 'Hikvision ColorVu Bullet',
      resolution: '2.0 MP 24/7 Color',
      description: 'Best for clearly viewing car number plates and faces in full color at night',
      price: 2650,
      unit_price: 2650,
      badge: 'Pro Color',
    },
  ],
  dvrs: [
    {
      id: 'dvr_4ch',
      name: 'Hikvision / Dahua 4-Channel Full HD DVR',
      channels: 4,
      price: 3200,
      specs: 'Supports 4 cameras, 1080P resolution, HDMI & VGA, mobile app view',
    },
    {
      id: 'dvr_8ch',
      name: 'Hikvision / Dahua 8-Channel Full HD DVR',
      channels: 8,
      price: 4400,
      specs: 'Supports 8 cameras, 1080P resolution, 4K HDMI output, mobile app view',
      badge: 'Future-Proof',
    },
    {
      id: 'dvr_16ch',
      name: 'Hikvision / Dahua 16-Channel Heavy Duty DVR',
      channels: 16,
      price: 7800,
      specs: 'Supports 16 cameras, metal body ideal for large homes, offices & markets',
    },
  ],
  storage: [
    {
      id: 'hdd_none',
      name: 'No Hard Disk Needed (Have My Own)',
      capacity: '0 GB',
      days_estimate: 'No storage included',
      price: 0,
    },
    {
      id: 'hdd_500gb',
      name: '500 GB Surveillance Hard Drive',
      capacity: '500 GB',
      days_estimate: '7-10 days recording (2 cameras)',
      price: 1400,
    },
    {
      id: 'hdd_1tb',
      name: '1 TB Western Digital Purple 24/7',
      capacity: '1 TB (1000 GB)',
      days_estimate: '15-20 days recording (4 cameras)',
      price: 3800,
      badge: 'Most Popular',
    },
    {
      id: 'hdd_2tb',
      name: '2 TB WD Purple Surveillance 24/7',
      capacity: '2 TB (2000 GB)',
      days_estimate: '30-45 days recording (4-8 cameras)',
      price: 5800,
    },
  ],
  power_supplies: [
    {
      id: 'psu_5a',
      name: '12V 5A Central Metal Power Supply Box',
      capacity: 'Suitable for 1 to 4 cameras',
      price: 850,
    },
    {
      id: 'psu_10a',
      name: '12V 10A Heavy Central Power Supply Box',
      capacity: 'Suitable for 5 to 8 cameras',
      price: 1450,
    },
    {
      id: 'psu_20a',
      name: '12V 20A Industrial Power Supply Box',
      capacity: 'Suitable for 9 to 16 cameras',
      price: 2400,
    },
  ],
  cable_options: {
    price_per_meter: 25,
    connector_pair_price: 80,
  },
  installation_charges: {
    per_camera: 350,
    base_visit: 300,
  },
};

function CctvContent() {
  const [activeTab, setActiveTab] = useState<'builder' | 'packages'>('builder');
  const [packages, setPackages] = useState<any[]>([]);
  const [catalogue, setCatalogue] = useState<any>(DEFAULT_CATALOGUE);
  const [loading, setLoading] = useState(false);

  // Builder Selections
  const [indoorModelId, setIndoorModelId] = useState('cam_in_2mp_audio');
  const [indoorCount, setIndoorCount] = useState(2);

  const [outdoorModelId, setOutdoorModelId] = useState('cam_out_2mp_audio');
  const [outdoorCount, setOutdoorCount] = useState(2);

  const [dvrId, setDvrId] = useState('dvr_4ch');
  const [storageId, setStorageId] = useState('hdd_1tb');
  const [psuId, setPsuId] = useState('psu_5a');
  const [cableMeters, setCableMeters] = useState(80);
  const [includeInstallation, setIncludeInstallation] = useState(true);

  // Order & Booking Modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [premiseType, setPremiseType] = useState('home');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await esurokkhaApi.getCctvPackages();
      setPackages(res.data || []);
      if (res.builder_components) {
        setCatalogue(res.builder_components);
      }
    } catch (err) {
      console.error('Failed to load CCTV data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Quick Presets
  const applyPreset = (presetName: '2cam' | '4cam' | '8cam' | 'custom_clear') => {
    if (presetName === '2cam') {
      const inId = catalogue.indoor_cameras?.[0]?.id || 'cam_in_2mp_ir';
      const outId = catalogue.outdoor_cameras?.[0]?.id || 'cam_out_2mp_metal';
      setIndoorModelId(inId);
      setIndoorCount(1);
      setOutdoorModelId(outId);
      setOutdoorCount(1);
      setDvrId(catalogue.dvrs?.[0]?.id || 'dvr_4ch');
      setStorageId(catalogue.storage?.[1]?.id || 'hdd_500gb');
      setPsuId(catalogue.power_supplies?.[0]?.id || 'psu_5a');
      setCableMeters(40);
      setIncludeInstallation(true);
    } else if (presetName === '4cam') {
      const inId = catalogue.indoor_cameras?.[1]?.id || catalogue.indoor_cameras?.[0]?.id || 'cam_in_2mp_audio';
      const outId = catalogue.outdoor_cameras?.[1]?.id || catalogue.outdoor_cameras?.[0]?.id || 'cam_out_2mp_audio';
      setIndoorModelId(inId);
      setIndoorCount(2);
      setOutdoorModelId(outId);
      setOutdoorCount(2);
      setDvrId(catalogue.dvrs?.[0]?.id || 'dvr_4ch');
      setStorageId(catalogue.storage?.[2]?.id || 'hdd_1tb');
      setPsuId(catalogue.power_supplies?.[0]?.id || 'psu_5a');
      setCableMeters(80);
      setIncludeInstallation(true);
    } else if (presetName === '8cam') {
      const inId = catalogue.indoor_cameras?.[2]?.id || catalogue.indoor_cameras?.[0]?.id || 'cam_in_colorvu';
      const outId = catalogue.outdoor_cameras?.[2]?.id || catalogue.outdoor_cameras?.[0]?.id || 'cam_out_colorvu';
      setIndoorModelId(inId);
      setIndoorCount(4);
      setOutdoorModelId(outId);
      setOutdoorCount(4);
      setDvrId(catalogue.dvrs?.[1]?.id || 'dvr_8ch');
      setStorageId(catalogue.storage?.[3]?.id || 'hdd_2tb');
      setPsuId(catalogue.power_supplies?.[1]?.id || 'psu_10a');
      setCableMeters(160);
      setIncludeInstallation(true);
    } else if (presetName === 'custom_clear') {
      setIndoorCount(0);
      setOutdoorCount(0);
      setCableMeters(20);
      setIncludeInstallation(false);
    }
  };

  // Selected Items
  const selectedIndoor =
    catalogue.indoor_cameras?.find((c: any) => c.id === indoorModelId) ||
    catalogue.indoor_cameras?.[0];
  const selectedOutdoor =
    catalogue.outdoor_cameras?.find((c: any) => c.id === outdoorModelId) ||
    catalogue.outdoor_cameras?.[0];
  const selectedDvr =
    catalogue.dvrs?.find((d: any) => d.id === dvrId) || catalogue.dvrs?.[0];
  const selectedStorage =
    catalogue.storage?.find((s: any) => s.id === storageId) ||
    catalogue.storage?.[0];
  const selectedPsu =
    catalogue.power_supplies?.find((p: any) => p.id === psuId) ||
    catalogue.power_supplies?.[0];

  const totalCameras = indoorCount + outdoorCount;

  // Auto-upgrade DVR channel limit
  useEffect(() => {
    if (totalCameras > 8 && selectedDvr?.channels < 16) {
      const dvr16 = catalogue.dvrs?.find((d: any) => d.channels >= 16);
      if (dvr16) setDvrId(dvr16.id);
    } else if (totalCameras > 4 && selectedDvr?.channels < 8) {
      const dvr8 = catalogue.dvrs?.find((d: any) => d.channels >= 8);
      if (dvr8) setDvrId(dvr8.id);
    }
  }, [totalCameras, selectedDvr, catalogue.dvrs]);

  // Cost Computations
  const indoorSubtotal = (selectedIndoor?.price || selectedIndoor?.unit_price || 0) * indoorCount;
  const outdoorSubtotal = (selectedOutdoor?.price || selectedOutdoor?.unit_price || 0) * outdoorCount;
  const camerasSubtotal = indoorSubtotal + outdoorSubtotal;

  const dvrCost = selectedDvr?.price || 0;
  const storageCost = selectedStorage?.price || 0;
  const psuCost = selectedPsu?.price || 0;

  const cablePricePerM = catalogue.cable_options?.price_per_meter || 25;
  const cableCost = cableMeters * cablePricePerM;
  const connectorPrice = (catalogue.cable_options?.connector_pair_price || 80) * totalCameras;

  const installationCost = includeInstallation
    ? ((catalogue.installation_charges?.per_camera || 350) * totalCameras) +
    (totalCameras > 0 ? (catalogue.installation_charges?.base_visit || 300) : 0)
    : 0;

  const totalBuilderCost =
    camerasSubtotal + dvrCost + storageCost + psuCost + cableCost + connectorPrice + installationCost;

  const dvrChannelLimit = selectedDvr?.channels || 4;
  const hasChannelOverflow = totalCameras > dvrChannelLimit;

  // Order Submission Handler
  const handleBuilderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCameras === 0) {
      alert('Please select at least 1 camera.');
      return;
    }

    const breakdown = {
      indoor_camera: `${selectedIndoor?.name || selectedIndoor?.model} (${indoorCount} pcs) - ৳ ${indoorSubtotal}`,
      outdoor_camera: `${selectedOutdoor?.name || selectedOutdoor?.model} (${outdoorCount} pcs) - ৳ ${outdoorSubtotal}`,
      total_cameras: totalCameras,
      dvr: `${selectedDvr?.name} - ৳ ${dvrCost}`,
      storage: `${selectedStorage?.name} - ৳ ${storageCost}`,
      power_supply: `${selectedPsu?.name} - ৳ ${psuCost}`,
      cables: `${cableMeters}m 3+1 Cable & ${totalCameras} Pairs BNC Connectors - ৳ ${cableCost + connectorPrice}`,
      installation_service: includeInstallation
        ? `Yes, technician fitting & mobile app setup - ৳ ${installationCost}`
        : 'No (hardware delivery only)',
      grand_total: totalBuilderCost,
    };

    try {
      setSubmitting(true);
      const res = await esurokkhaApi.bookCctv({
        contact_name: contactName,
        phone,
        address,
        premise_type: premiseType,
        preferred_date: preferredDate,
        notes,
        is_custom_build: true,
        package_title: `Custom CCTV Build (${totalCameras}-Camera Setup)`,
        total_price: totalBuilderCost,
        camera_count: totalCameras,
        dvr_option: selectedDvr?.name,
        storage_option: selectedStorage?.name,
        cables_meters: cableMeters,
        has_installation: includeInstallation,
        components_breakdown: breakdown,
      });

      setBookingSuccess({
        booking_id: res.booking_id,
        total_cameras: totalCameras,
        total_price: totalBuilderCost,
        dvr_name: selectedDvr?.name,
        storage_name: selectedStorage?.name,
        installation: includeInstallation,
        address,
        date: preferredDate || 'ASAP',
      });
      setShowOrderModal(false);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintQuote = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* 1. TOP HERO BANNER */}
      <div
        className="w-full py-3 px-3 text-white shadow-sm mb-4 md:py-4"
        style={{
          background: 'linear-gradient(135deg, #14532D 0%, #15803D 60%, #166534 100%)',
        }}
      >
        <div className="page-container">
          <Link
            href="/"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-white opacity-80 no-underline hover:opacity-100"
          >
            <span className="material-symbols-rounded text-[18px]">
              arrow_back
            </span>
            <span>Back to Home</span>
          </Link>

          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div
                className="mb-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold text-white"
                style={{ backgroundColor: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)' }}
              >
                <span className="material-symbols-rounded text-[15px] text-amber-400">
                  security
                </span>
                <span>eSurokkha CCTV</span>
              </div>
              <h1 className="mb-1 text-xl font-bold tracking-[-0.3px] text-white sm:text-2xl md:text-3xl">
                CCTV System Builder
              </h1>
              <p className="mb-0 text-sm" style={{ color: '#f0fdf4' }}>
                Choose cameras and components for your needs and view a live budget.
              </p>
            </div>

            <div className="text-left lg:col-span-1 lg:text-right">
              <div
                className="inline-flex items-center justify-center gap-3 rounded-xl p-2.5 px-3 text-left shadow-sm"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <div className="px-2 text-center">
                  <div className="mb-0 text-lg font-bold text-amber-400">100%</div>
                  <small className="text-[0.72rem] font-medium text-white">
                    Original Brand
                  </small>
                </div>
                <div style={{ width: '1px', height: '30px', backgroundColor: 'rgba(255,255,255,0.25)' }} />
                <div className="px-2 text-center">
                  <div className="mb-0 text-lg font-bold text-white">2 Years</div>
                  <small className="text-[0.72rem] font-medium text-white">
                    Official Warranty
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="page-container">
        {/* Navigation Tabs (PC Builder vs Pre-made Combo Packages) */}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.9rem] font-bold shadow-sm ${
              activeTab === 'builder'
                ? 'text-white'
                : 'border border-slate-200 bg-white text-slate-900 hover:border-brand hover:text-brand'
            }`}
            style={{
              backgroundColor: activeTab === 'builder' ? '#14532D' : undefined,
              borderColor: activeTab === 'builder' ? '#14532D' : undefined,
            }}
          >
            <span className="material-symbols-rounded text-[18px]">
              tune
            </span>
            CCTV PC Builder
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className={`btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.9rem] font-bold shadow-sm ${
              activeTab === 'packages'
                ? 'text-white'
                : 'border border-slate-200 bg-white text-slate-900 hover:border-brand hover:text-brand'
            }`}
            style={{
              backgroundColor: activeTab === 'packages' ? '#14532D' : undefined,
              borderColor: activeTab === 'packages' ? '#14532D' : undefined,
            }}
          >
            <span className="material-symbols-rounded text-[18px]">
              inventory_2
            </span>
            Ready Packages ({packages.length})
          </button>
        </div>

        {/* Success Confirmation Card */}
        {bookingSuccess && (
          <div className="card-tl mx-auto my-4 max-w-xl border-0 p-4 text-center sm:p-6 md:p-12">
            <div
              className="mx-auto mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
            >
              <span className="material-symbols-rounded text-[36px]">
                check_circle
              </span>
            </div>
            <span className="badge-green mb-2 rounded-full px-3 py-1 font-semibold">
              Order Ref: #{bookingSuccess.booking_id}
            </span>
            <h3 className="mb-2 text-xl font-bold text-slate-900 sm:text-2xl">Your CCTV Setup Order Was Successful!</h3>
            <p className="mb-6 text-sm text-slate-500">
              Our certified CCTV technical team will contact you on your preferred date and complete a free site survey.
            </p>

            <div className="mb-6 rounded-xl bg-slate-100 p-4 text-left text-sm">
              <div className="mb-1.5 flex justify-between">
                <span className="text-slate-500">Camera Count:</span>
                <strong className="text-slate-900">{bookingSuccess.total_cameras} pcs</strong>
              </div>
              <div className="mb-1.5 flex justify-between">
                <span className="text-slate-500">DVR Recorder:</span>
                <strong className="text-slate-900">{bookingSuccess.dvr_name}</strong>
              </div>
              <div className="mb-1.5 flex justify-between">
                <span className="text-slate-500">Hard Disk Storage:</span>
                <strong className="text-slate-900">{bookingSuccess.storage_name}</strong>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2">
                <span className="font-bold text-slate-900">Total Budget:</span>
                <span className="mb-0 text-lg font-bold text-emerald-600">৳ {Number(bookingSuccess.total_price).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setBookingSuccess(null)}
                className="btn rounded-full border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:border-slate-500 w-full sm:w-auto"
              >
                Create New Build
              </button>
              <Link
                href="/dashboard"
                className="btn-primary w-full rounded-full px-4 py-2 font-bold sm:w-auto"
              >
                View in Dashboard
              </Link>
            </div>
          </div>
        )}

        {/* VIEW 1: CCTV PC-BUILDER */}
        {!bookingSuccess && activeTab === 'builder' && (
          <div>
            {/* Quick 1-Click Presets Bar */}
            <div className="card-tl mb-4 border-0 p-3 sm:p-4">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-rounded text-[22px] text-amber-500">
                    bolt
                  </span>
                  <span className="text-sm font-bold uppercase tracking-wide text-slate-900">
                    Load Popular Presets in 1 Click:
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyPreset('2cam')}
                    className="btn-sm btn-outline rounded-full px-3 py-1.5 font-bold text-slate-900 shadow-sm"
                  >
                    🏠 2-Camera Home Starter
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('4cam')}
                    className="btn-sm rounded-full border border-emerald-200 px-3 py-1.5 font-bold text-emerald-700 shadow-sm"
                    style={{ backgroundColor: '#DCFCE7' }}
                  >
                    ⭐ 4-Camera Audio Full HD (Popular)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('8cam')}
                    className="btn-sm btn-outline rounded-full px-3 py-1.5 font-bold text-slate-900 shadow-sm"
                  >
                    🏢 8-Camera Color Night Vision
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('custom_clear')}
                    className="btn-sm btn-ghost rounded-full px-3 py-1.5"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Smart Compatibility Status Alert */}
            <div
              className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3 shadow-sm ${
                hasChannelOverflow ? 'alert-warning' : 'alert-success'
              }`}
              style={{
                backgroundColor: hasChannelOverflow ? '#FEF3C7' : '#F0FDF4',
                color: hasChannelOverflow ? '#92400E' : '#14532D',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-rounded text-[22px]">
                  {hasChannelOverflow ? 'warning' : 'verified'}
                </span>
                <div className="text-sm">
                  <strong>System Configuration Status:</strong> Total{' '}
                  <span className="font-bold underline">{totalCameras} cameras</span> (Indoor: {indoorCount}, Outdoor: {outdoorCount}) • DVR:{' '}
                  <strong>{dvrChannelLimit}-Channel</strong> • Hard Disk: <strong>{selectedStorage?.capacity}</strong>
                  {hasChannelOverflow && (
                    <div className="mt-1 font-bold text-red-600">
                      Warning: Camera count exceeds DVR channels! Please select an 8 or 16-channel DVR.
                    </div>
                  )}
                </div>
              </div>
              <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm">
                Connector Pairs: {totalCameras} sets
              </span>
            </div>

            {/* Main Builder Grid: Left = Component Cards, Right = Sticky Bill & Summary */}
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
              {/* Left Column: Component Selectors */}
              <div className="lg:col-span-2">
                {/* COMPONENT 1: Indoor Dome Cameras */}
                <div className="card-tl mb-4 border-0 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: '#14532D' }}
                      >
                        1
                      </span>
                      <div>
                        <h5 className="mb-0 text-base font-bold text-slate-900">Indoor CCTV Camera (Indoor Dome)</h5>
                        <p className="mb-0 text-[0.8rem] text-slate-500">
                          Dome cameras for homes, rooms, cash counters & indoor spaces
                        </p>
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => setIndoorCount(Math.max(0, indoorCount - 1))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white font-bold text-slate-900 shadow-sm transition hover:bg-slate-50"
                      >
                        -
                      </button>
                      <span className="px-3 font-bold text-slate-900">{indoorCount}</span>
                      <button
                        type="button"
                        onClick={() => setIndoorCount(indoorCount + 1)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white font-bold text-slate-900 shadow-sm transition hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* 3 Model Cards */}
                  <div className="flex snap-x gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible">
                    {catalogue.indoor_cameras?.map((cam: any) => {
                      const isSelected = indoorModelId === cam.id;
                      const price = cam.price || cam.unit_price;
                      return (
                        <div key={cam.id} className="min-w-[240px] snap-start md:min-w-0">
                          <div
                            onClick={() => setIndoorModelId(cam.id)}
                            className="flex h-full cursor-pointer flex-col rounded-2xl bg-white p-3 transition-all"
                            style={{
                              border: isSelected ? '2px solid #14532D' : '1px solid #e2e8f0',
                              backgroundColor: isSelected ? '#F0FDF4' : '#ffffff',
                              boxShadow: isSelected ? '0 4px 12px rgba(20,83,45,0.08)' : 'none',
                            }}
                          >
                            <div className="mb-1 flex items-center justify-between">
                              <span className="badge rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-slate-900" style={{ fontSize: '0.72rem' }}>
                                {cam.badge || 'Hikvision'}
                              </span>
                              {isSelected && (
                                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-600 p-1 text-xs text-white">
                                  ✓
                                </span>
                              )}
                            </div>
                            <h6 className="mt-2 mb-1 text-[0.85rem] font-bold text-slate-900">
                              {cam.name || cam.model}
                            </h6>
                            <p className="mb-3 flex-1 text-[0.75rem] leading-[1.4] text-slate-500">
                              {cam.description}
                            </p>
                            <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-2">
                              <span className="font-bold" style={{ color: '#14532D', fontSize: '0.9rem' }}>
                                ৳ {Number(price).toLocaleString()}
                                <small className="font-normal text-slate-500" style={{ fontSize: '0.7rem' }}> / pc</small>
                              </span>
                              <span className="badge bg-slate-100 text-slate-500" style={{ fontSize: '0.7rem' }}>{cam.resolution}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COMPONENT 2: Outdoor Bullet Cameras */}
                <div className="card-tl mb-4 border-0 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: '#14532D' }}
                      >
                        2
                      </span>
                      <div>
                        <h5 className="mb-0 text-base font-bold text-slate-900">Outdoor CCTV Camera (Outdoor Bullet)</h5>
                        <p className="mb-0 text-[0.8rem] text-slate-500">
                          Waterproof metal cameras for main gates, roads, rooftops & outdoor weather
                        </p>
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => setOutdoorCount(Math.max(0, outdoorCount - 1))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white font-bold text-slate-900 shadow-sm transition hover:bg-slate-50"
                      >
                        -
                      </button>
                      <span className="px-3 font-bold text-slate-900">{outdoorCount}</span>
                      <button
                        type="button"
                        onClick={() => setOutdoorCount(outdoorCount + 1)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white font-bold text-slate-900 shadow-sm transition hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex snap-x gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible">
                    {catalogue.outdoor_cameras?.map((cam: any) => {
                      const isSelected = outdoorModelId === cam.id;
                      const price = cam.price || cam.unit_price;
                      return (
                        <div key={cam.id} className="min-w-[240px] snap-start md:min-w-0">
                          <div
                            onClick={() => setOutdoorModelId(cam.id)}
                            className="flex h-full cursor-pointer flex-col rounded-2xl bg-white p-3 transition-all"
                            style={{
                              border: isSelected ? '2px solid #14532D' : '1px solid #e2e8f0',
                              backgroundColor: isSelected ? '#F0FDF4' : '#ffffff',
                              boxShadow: isSelected ? '0 4px 12px rgba(20,83,45,0.08)' : 'none',
                            }}
                          >
                            <div className="mb-1 flex items-center justify-between">
                              <span className="badge rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-slate-900" style={{ fontSize: '0.72rem' }}>
                                {cam.badge || 'IP67 Weatherproof'}
                              </span>
                              {isSelected && (
                                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-600 p-1 text-xs text-white">
                                  ✓
                                </span>
                              )}
                            </div>
                            <h6 className="mt-2 mb-1 text-[0.85rem] font-bold text-slate-900">
                              {cam.name || cam.model}
                            </h6>
                            <p className="mb-3 flex-1 text-[0.75rem] leading-[1.4] text-slate-500">
                              {cam.description}
                            </p>
                            <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-2">
                              <span className="font-bold" style={{ color: '#14532D', fontSize: '0.9rem' }}>
                                ৳ {Number(price).toLocaleString()}
                                <small className="font-normal text-slate-500" style={{ fontSize: '0.7rem' }}> / pc</small>
                              </span>
                              <span className="badge bg-slate-100 text-slate-500" style={{ fontSize: '0.7rem' }}>{cam.resolution}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COMPONENT 3: DVR Video Recorder */}
                <div className="card-tl mb-4 border-0 p-4">
                  <div className="mb-3 flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
                      style={{ backgroundColor: '#14532D' }}
                    >
                      3
                    </span>
                    <div>
                      <h5 className="mb-0 text-base font-bold text-slate-900">DVR Recorder (Digital Video Recorder)</h5>
                      <p className="mb-0 text-[0.8rem] text-slate-500">
                        Footage recording & mobile app connection device
                      </p>
                    </div>
                  </div>

                  <div className="flex snap-x gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible">
                    {catalogue.dvrs?.map((dvr: any) => {
                      const isSelected = dvrId === dvr.id;
                      return (
                        <div key={dvr.id} className="min-w-[240px] snap-start md:min-w-0">
                          <div
                            onClick={() => setDvrId(dvr.id)}
                            className="flex h-full cursor-pointer flex-col rounded-2xl bg-white p-3 transition-all"
                            style={{
                              border: isSelected ? '2px solid #14532D' : '1px solid #e2e8f0',
                              backgroundColor: isSelected ? '#F0FDF4' : '#ffffff',
                              boxShadow: isSelected ? '0 4px 12px rgba(20,83,45,0.08)' : 'none',
                            }}
                          >
                            <div className="mb-1 flex items-center justify-between">
                              <span className="badge rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-700" style={{ fontSize: '0.72rem' }}>
                                {dvr.channels}-Channel DVR
                              </span>
                              {isSelected && (
                                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-600 p-1 text-xs text-white">
                                  ✓
                                </span>
                              )}
                            </div>
                            <h6 className="mt-2 mb-1 text-[0.85rem] font-bold text-slate-900">
                              {dvr.name}
                            </h6>
                            <p className="mb-3 flex-1 text-[0.75rem] leading-[1.4] text-slate-500">
                              {dvr.specs}
                            </p>
                            <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-2">
                              <span className="font-bold" style={{ color: '#14532D', fontSize: '0.9rem' }}>
                                ৳ {Number(dvr.price).toLocaleString()}
                              </span>
                              {dvr.badge && (
                                <span className="badge bg-amber-50 text-amber-700" style={{ fontSize: '0.7rem' }}>
                                  {dvr.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COMPONENT 4: Surveillance Storage HDD */}
                <div className="card-tl mb-4 border-0 p-4">
                  <div className="mb-3 flex items-center gap-2.5 border-b border-slate-200 pb-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white"
                      style={{ backgroundColor: '#14532D' }}
                    >
                      4
                    </span>
                    <div>
                      <h5 className="mb-0 text-base font-bold text-slate-900">Surveillance Hard Disk (Storage HDD)</h5>
                      <p className="mb-0 text-[0.8rem] text-slate-500">
                        Official drive for 24/7 continuous CCTV recording
                      </p>
                    </div>
                  </div>

                  <div className="flex snap-x gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 md:grid-cols-4 md:overflow-visible">
                    {catalogue.storage?.map((hdd: any) => {
                      const isSelected = storageId === hdd.id;
                      return (
                        <div key={hdd.id} className="min-w-[200px] snap-start md:min-w-0">
                          <div
                            onClick={() => setStorageId(hdd.id)}
                            className="flex h-full cursor-pointer flex-col rounded-2xl bg-white p-3 transition-all"
                            style={{
                              border: isSelected ? '2px solid #14532D' : '1px solid #e2e8f0',
                              backgroundColor: isSelected ? '#F0FDF4' : '#ffffff',
                              boxShadow: isSelected ? '0 4px 12px rgba(20,83,45,0.08)' : 'none',
                            }}
                          >
                            <div className="mb-1 flex items-center justify-between">
                              <span className="badge rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-slate-900" style={{ fontSize: '0.72rem' }}>
                                {hdd.capacity}
                              </span>
                              {isSelected && (
                                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-emerald-600 p-1 text-xs text-white">
                                  ✓
                                </span>
                              )}
                            </div>
                            <h6 className="mt-2 mb-1 truncate text-[0.82rem] font-bold text-slate-900">
                              {hdd.name}
                            </h6>
                            <p className="mb-2 text-[0.72rem] text-slate-500">
                              {hdd.days_estimate}
                            </p>
                            <div className="mt-auto border-t border-slate-200 pt-2 font-bold" style={{ color: '#14532D', fontSize: '0.85rem' }}>
                              {hdd.price === 0 ? 'Free / Own' : `৳ ${Number(hdd.price).toLocaleString()}`}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* COMPONENT 5, 6, 7: Power, Cables & Installation */}
                <div className="card-tl mb-4 border-0 p-4">
                  {/* Power Supply Box */}
                  <div className="mb-4">
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: '#14532D' }}
                      >
                        5
                      </span>
                      <h6 className="mb-0 text-base font-bold text-slate-900">Central Power Supply Metal Box</h6>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {catalogue.power_supplies?.map((psu: any) => {
                        const isSelected = psuId === psu.id;
                        return (
                          <div
                            key={psu.id}
                            onClick={() => setPsuId(psu.id)}
                            className="cursor-pointer rounded-2xl p-3 transition-all"
                            style={{
                              border: isSelected ? '2px solid #14532D' : '1px solid #e2e8f0',
                              backgroundColor: isSelected ? '#F0FDF4' : '#ffffff',
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <strong className="text-sm text-slate-900">{psu.name}</strong>
                              {isSelected && <span className="font-bold text-emerald-600">✓</span>}
                            </div>
                            <small className="mt-0.5 block text-[0.72rem] text-slate-500">
                              {psu.capacity}
                            </small>
                            <div className="mt-2 font-bold" style={{ color: '#14532D', fontSize: '0.85rem' }}>
                              ৳ {Number(psu.price).toLocaleString()}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cables Slider */}
                  <div className="mb-4 border-t border-slate-200 pt-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold text-white"
                          style={{ backgroundColor: '#14532D' }}
                        >
                          6
                        </span>
                        <h6 className="mb-0 text-base font-bold text-slate-900">Video & Power 3+1 Premium Cable (meters)</h6>
                      </div>
                      <span className="badge rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-base font-bold text-emerald-700">
                        {cableMeters} m (৳ {cableCost.toLocaleString()})
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="300"
                      step="10"
                      value={cableMeters}
                      onChange={(e) => setCableMeters(Number(e.target.value))}
                      className="w-full cursor-pointer accent-emerald-700"
                      style={{ accentColor: '#14532D' }}
                    />
                    <div className="flex justify-between text-[0.75rem] text-slate-500">
                      <span>20m (Small flat)</span>
                      <span>80m (4-cam home)</span>
                      <span>160m (Large home/office)</span>
                      <span>300m</span>
                    </div>
                  </div>

                  {/* Installation Checkbox */}
                  <div className="border-t border-slate-200 pt-3">
                    <div
                      onClick={() => setIncludeInstallation(!includeInstallation)}
                      className="cursor-pointer rounded-2xl p-3 transition-all"
                      style={{
                        border: includeInstallation ? '2px solid #14532D' : '1px solid #e2e8f0',
                        backgroundColor: includeInstallation ? '#F0FDF4' : '#ffffff',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={includeInstallation}
                          onChange={() => { }}
                          className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-emerald-700"
                          style={{ accentColor: '#14532D' }}
                        />
                        <div className="flex-1">
                          <h6 className="mb-1 text-sm font-bold text-slate-900">
                            Include professional installation & mobile app setup by Sohojogi technician
                          </h6>
                          <p className="mb-0 text-[0.78rem] text-slate-500">
                            Wiring, drilling, camera angle fixing, DVR configuration & Android/iPhone live streaming support.
                          </p>
                        </div>
                        <span className="whitespace-nowrap text-base font-bold text-emerald-600">
                          + ৳ {installationCost.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Sticky Quotation & Summary (PC Builder Style) */}
              <div className="lg:sticky lg:top-20 lg:z-10 lg:col-span-1">
                <div className="card-tl mb-3 border-0 p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
                    <h5 className="mb-0 flex items-center gap-1.5 text-base font-bold text-slate-900">
                      <span className="material-symbols-rounded text-[20px] text-emerald-600">
                        receipt_long
                      </span>
                      CCTV System Summary
                    </h5>
                    <button
                      type="button"
                      onClick={handlePrintQuote}
                      className="btn-sm btn-outline inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm"
                      title="Print quotation"
                    >
                      <span className="material-symbols-rounded text-[16px]">
                        print
                      </span>
                      Print
                    </button>
                  </div>

                  {/* Component Breakdown List */}
                  <div className="space-y-2 text-sm">
                    {indoorCount > 0 && (
                      <div className="flex justify-between border-b border-slate-100 py-1">
                        <span className="text-slate-500">
                          {selectedIndoor?.name || selectedIndoor?.model} ({indoorCount}×)
                        </span>
                        <strong className="text-slate-900">৳ {indoorSubtotal.toLocaleString()}</strong>
                      </div>
                    )}

                    {outdoorCount > 0 && (
                      <div className="flex justify-between border-b border-slate-100 py-1">
                        <span className="text-slate-500">
                          {selectedOutdoor?.name || selectedOutdoor?.model} ({outdoorCount}×)
                        </span>
                        <strong className="text-slate-900">৳ {outdoorSubtotal.toLocaleString()}</strong>
                      </div>
                    )}

                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span className="text-slate-500">{selectedDvr?.name}</span>
                      <strong className="text-slate-900">৳ {dvrCost.toLocaleString()}</strong>
                    </div>

                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span className="text-slate-500">{selectedStorage?.name}</span>
                      <strong className="text-slate-900">
                        {storageCost === 0 ? '৳ 0' : `৳ ${storageCost.toLocaleString()}`}
                      </strong>
                    </div>

                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span className="text-slate-500">{selectedPsu?.name}</span>
                      <strong className="text-slate-900">
                        {psuCost === 0 ? '৳ 0' : `৳ ${psuCost.toLocaleString()}`}
                      </strong>
                    </div>

                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span className="text-slate-500">
                        {cableMeters}m Cable + {totalCameras} Connector Sets
                      </span>
                      <strong className="text-slate-900">
                        ৳ {(cableCost + connectorPrice).toLocaleString()}
                      </strong>
                    </div>

                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span className="text-slate-500">Professional Installation Fee</span>
                      <strong className="text-emerald-600">
                        {includeInstallation ? `৳ ${installationCost.toLocaleString()}` : '৳ 0'}
                      </strong>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                      <div>
                        <div className="text-sm text-slate-500">Estimated Total Budget</div>
                        <div className="mb-0 text-2xl font-bold" style={{ color: '#14532D' }}>
                          ৳ {totalBuilderCost.toLocaleString()}
                        </div>
                      </div>
                      <span className="badge rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
                        Incl. VAT
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowOrderModal(true)}
                    disabled={totalCameras === 0 || hasChannelOverflow}
                    className="btn-primary mt-4 w-full rounded-full py-2.5 font-bold shadow-sm"
                  >
                    Confirm Installation Order →
                  </button>

                  <div className="mt-2 text-center">
                    <small className="text-[0.75rem] text-slate-500">
                      No advance payment • Pay after satisfied completion
                    </small>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="card-tl border-0 p-3 text-sm text-slate-500">
                  <div className="mb-2 flex items-center gap-1.5 font-bold text-slate-900">
                    <span className="material-symbols-rounded text-[18px] text-emerald-600">
                      verified
                    </span>
                    Sohojogi CCTV Warranty
                  </div>
                  <div className="mb-1">✓ 2-year official replacement on cameras & DVR</div>
                  <div className="mb-1">✓ 1-year free home service & fault fixing support</div>
                  <div>✓ Lifetime remote app configuration assistance</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: PRE-MADE READY PACKAGES */}
        {!bookingSuccess && activeTab === 'packages' && (
          <div>
            <div className="card-tl mb-4 flex flex-col justify-between gap-3 border-0 p-4 md:flex-row md:items-center">
              <div>
                <h4 className="mb-1 text-xl font-bold text-slate-900">Ready-Made CCTV Combo Packages</h4>
                <p className="mb-0 text-sm text-slate-500">
                  Best-selling ready-made bundles for homes, shops & offices. Choose your fit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className="btn-outline-success w-full rounded-full px-4 py-2 text-sm font-bold md:w-auto"
              >
                Customize with PC Builder →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {packages.map((pkg) => (
                <div key={pkg.id} className="card-tl hover-elevate flex h-full flex-col justify-between border-0 p-4">
                  <div>
                    <div className="mb-2 flex items-start justify-between">
                      <span className="badge rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
                        {pkg.badge || `${pkg.camera_count}-Camera Package`}
                      </span>
                      <small className="font-semibold text-slate-500">{pkg.brand}</small>
                    </div>

                    <h5 className="mt-2 mb-1 text-lg font-bold text-slate-900">{pkg.title}</h5>
                    <p className="mb-3 text-sm text-slate-500">{pkg.best_for}</p>

                    <div className="mb-4 space-y-1.5 rounded-xl bg-slate-100 p-4 text-sm">
                      {pkg.items && Array.isArray(pkg.items) ? (
                        pkg.items.map((it: string, i: number) => (
                          <div key={i} className="mb-1 flex items-start gap-2 text-slate-600">
                            <span className="material-symbols-rounded text-[16px] text-emerald-600">
                              check
                            </span>
                            <span>{it}</span>
                          </div>
                        ))
                      ) : (
                        <div>Package details are included</div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                    <div>
                      <small className="block text-[0.75rem] text-slate-500 line-through">
                        ৳ {Number(pkg.original_price || pkg.price * 1.2).toLocaleString()}
                      </small>
                      <span className="mb-0 text-lg font-bold text-emerald-600">
                        ৳ {Number(pkg.price).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (pkg.camera_count <= 2) applyPreset('2cam');
                        else if (pkg.camera_count <= 4) applyPreset('4cam');
                        else applyPreset('8cam');
                        setActiveTab('builder');
                      }}
                      className="btn-primary w-full rounded-full px-3.5 py-2 text-sm font-bold shadow-sm md:w-auto"
                    >
                      Load in Builder & Order →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Checkout / Booking Modal */}
      <Modal open={showOrderModal} onClose={() => setShowOrderModal(false)} size="md">
        <div className="p-5 sm:p-6">
          <ModalCloseButton onClose={() => setShowOrderModal(false)} />
          <h5 className="mb-1 pr-8 text-lg font-bold text-slate-900">CCTV Installation Booking</h5>
          <p className="mb-4 text-sm text-slate-500">Provide your address and a technician will visit your site</p>

          <form onSubmit={handleBuilderSubmit}>
            <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <div>
                <strong className="block text-emerald-700">{totalCameras}-Camera Custom Setup</strong>
                <small className="text-slate-500">DVR: {selectedDvr?.name}</small>
              </div>
              <span className="mb-0 whitespace-nowrap text-lg font-bold text-emerald-700">
                ৳ {totalBuilderCost.toLocaleString()}
              </span>
            </div>

            <div className="mb-4">
              <label className="label-tl text-xs">Your Name <span className="text-red-600">*</span></label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Engineer Mahmud Hasan"
                className="input-tl"
              />
            </div>

            <div className="mb-4">
              <label className="label-tl text-xs">Mobile Number <span className="text-red-600">*</span></label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 017xxxxxxxx"
                className="input-tl"
              />
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2">
              <div>
                <label className="label-tl text-xs">Premise Type</label>
                <select
                  value={premiseType}
                  onChange={(e) => setPremiseType(e.target.value)}
                  className="select-tl"
                >
                  <option value="home">Residential Home / Flat</option>
                  <option value="shop">Shop / Showroom / Restaurant</option>
                  <option value="office">Corporate Office</option>
                  <option value="factory">Factory / Warehouse / Farm</option>
                </select>
              </div>
              <div>
                <label className="label-tl text-xs">Preferred Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="input-tl"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="label-tl text-xs">Full Installation Address <span className="text-red-600">*</span></label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. House 4, Road 2, Dhap Engineer Para, Rangpur"
                className="input-tl"
              />
            </div>

            <div className="mb-6">
              <label className="label-tl text-xs">Special Instructions (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. WiFi router is on the ground floor..."
                className="input-tl"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="btn-outline w-1/2 rounded-full py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-1/2 rounded-full py-2 font-bold shadow-sm"
              >
                {submitting ? 'Ordering...' : 'Confirm Order →'}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}

export default function CctvPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <CctvContent />
    </Suspense>
  );
}
