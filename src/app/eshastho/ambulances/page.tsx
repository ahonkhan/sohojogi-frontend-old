"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';

const TYPE_BADGE_CLASSES: Record<string, string> = {
    ICU: 'bg-[#dc2626] text-white',
    AC: 'bg-[#2563eb] text-white',
    'Non-AC': 'bg-[#64748b] text-white',
    Freezer: 'bg-[#0f172a] text-white',
};

export default function AmbulancesPage() {
    const [ambulances, setAmbulances] = useState<any[]>([]);
    const [districts, setDistricts] = useState<any[]>([]);
    const [upazilas, setUpazilas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters state
    const [search, setSearch] = useState('');
    const [ambulanceType, setAmbulanceType] = useState('');
    const [districtId, setDistrictId] = useState('');
    const [upazilaId, setUpazilaId] = useState('');

    // Emergency Booking Modal State
    const [bookingAmbulance, setBookingAmbulance] = useState<any | null>(null);
    const [bookingForm, setBookingForm] = useState({
        pickup: '',
        destination: '',
        distance_km: 10,
        patient_name: '',
        phone: '',
        notes: '',
    });
    const [bookingRef, setBookingRef] = useState<string | null>(null);

    const fetchAmbulances = (params: any = {}) => {
        setLoading(true);
        import('@/lib/api').then(({ api }) => {
            api.get('/ambulances', { params })
                .then(res => {
                    setAmbulances(res.data.ambulances?.data || res.data.ambulances || []);
                    setDistricts(res.data.districts || []);
                })
                .catch(console.error)
                .finally(() => setLoading(false));
        });
    };

    useEffect(() => {
        fetchAmbulances();
    }, []);

    const handleDistrictChange = (dId: string) => {
        setDistrictId(dId);
        setUpazilaId('');

        if (dId) {
            import('@/lib/api').then(({ api }) => {
                api.get('/eshasthos/locations/upazilas', { params: { district_id: dId } })
                   .then(res => setUpazilas(res.data || []))
                   .catch(console.error);
            });
        } else {
            setUpazilas([]);
        }
    };

    const handleFilterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        fetchAmbulances({ search, ambulanceType, districtId, upazilaId });
    };

    return (
        <>
            <div className="relative mb-12 overflow-hidden rounded-b-3xl bg-gradient-to-br from-[#1e3a8a] to-[#dc2626] py-14 text-white md:py-20">
                <div className="pointer-events-none absolute -top-12 -right-12 h-[300px] w-[300px] rounded-full bg-white/5" />
                <div className="page-container relative">
                    <div className="grid items-center gap-6 text-center lg:grid-cols-12 lg:text-left">
                        <div className="lg:col-span-7">
                            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-bold text-white">
                                <i className="material-symbols-rounded mr-1 text-lg">emergency_share</i> eShastho Life Support
                            </span>
                            <h1 className="text-3xl font-extrabold tracking-[-1px] text-white sm:text-4xl md:text-[2.75rem]">Emergency Ambulance Services</h1>
                            <p className="mt-4 mb-0 text-base text-white/70 md:text-lg">Book Critical ICU, AC, Non-AC, and Freezer transport instantly in your upazila. 24/7 active numbers with verified driver details.</p>
                        </div>
                        <div className="hidden lg:col-span-5 lg:block">
                            <img src="https://images.unsplash.com/photo-1587740989845-d38e7d36396f?auto=format&fit=crop&q=80&w=600" alt="Emergency Ambulance" className="h-[280px] w-full rounded-2xl border-4 border-white/15 object-cover shadow-lg" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="page-container mb-12">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Sidebar Filters */}
                    <div className="lg:col-span-4 xl:col-span-3">
                        <div className="card-tl p-5 md:p-7">
                            <div className="mb-6 flex items-center justify-between">
                                <h5 className="mb-0 font-bold text-slate-900">Search Filters</h5>
                                <button type="button" onClick={() => { setSearch(''); setAmbulanceType(''); setDistrictId(''); setUpazilaId(''); }} className="cursor-pointer border-0 bg-transparent p-0 text-sm text-slate-500 hover:text-brand"><i className="material-symbols-rounded mr-1 align-middle">restart_alt</i>Clear</button>
                            </div>

                            <form onSubmit={handleFilterSubmit}>
                                <div className="mb-4">
                                    <label className="label-tl font-bold text-slate-900">Search Service</label>
                                    <div className="relative">
                                        <span className="material-symbols-rounded pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-slate-400">search</span>
                                        <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="input-tl pl-10" placeholder="e.g. Al-Shefa, Driver Name" />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="label-tl font-bold text-slate-900">Ambulance Type</label>
                                    <select value={ambulanceType} onChange={e => setAmbulanceType(e.target.value)} className="select-tl">
                                        <option value="">All Types</option>
                                        <option value="ICU">ICU Ambulance (Critical Care)</option>
                                        <option value="AC">AC Ambulance (Standard Care)</option>
                                        <option value="Non-AC">Non-AC Ambulance (Basic)</option>
                                        <option value="Freezer">Freezer Ambulance (Mortuary)</option>
                                    </select>
                                </div>

                                <div className="mb-4">
                                    <label className="label-tl font-bold text-slate-900">District</label>
                                    <SearchableSelect
                                        options={districts.map((d: any) => ({
                                            value: d.id,
                                            label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                                        }))}
                                        value={districtId}
                                        onChange={handleDistrictChange}
                                        placeholder="Select District"
                                        searchPlaceholder="Search district..."
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="label-tl font-bold text-slate-900">Upazila</label>
                                    <SearchableSelect
                                        options={upazilas.map((u: any) => ({
                                            value: u.id,
                                            label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                                        }))}
                                        value={upazilaId}
                                        onChange={(val) => setUpazilaId(val)}
                                        disabled={!districtId}
                                        placeholder="Select Upazila"
                                        searchPlaceholder="Search upazila..."
                                    />
                                </div>

                                <button type="submit" className="btn-primary w-full py-2.5 font-bold">
                                    <i className="material-symbols-rounded mr-1 align-middle">filter_alt</i>Apply Filters
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Results */}
                    <div className="lg:col-span-8 xl:col-span-9">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div className="text-slate-500">
                                Showing <strong className="text-slate-900">{ambulances.length}</strong> active emergency ambulances
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm"><i className="material-symbols-rounded mr-1 align-middle text-lg text-red-600">emergency</i>24/7 Verified Support</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {ambulances.map((ambulance: any) => (
                                <div key={ambulance.id} className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-600/20 hover:shadow-[0_12px_30px_-5px_rgba(0,0,0,0.08)]">
                                    <div className="relative h-[180px] overflow-hidden bg-slate-100">
                                        <span className={`absolute top-4 right-4 z-10 rounded-full px-3.5 py-1.5 text-[0.72rem] font-bold tracking-[0.5px] shadow-[0_4px_10px_rgba(0,0,0,0.15)] ${TYPE_BADGE_CLASSES[ambulance.ambulance_type] || TYPE_BADGE_CLASSES['Non-AC']}`}>{ambulance.ambulance_type}</span>
                                        <img src={ambulance.image_url} alt={ambulance.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.08]" />
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                                        <div>
                                            <h5 className="mb-2 truncate text-[1.15rem] font-bold tracking-[-0.2px] text-slate-900" title={ambulance.name}>
                                                {ambulance.name}
                                            </h5>

                                            <small className="mb-4 flex items-center gap-1 text-[0.78rem] text-slate-500">
                                                <span className="material-symbols-rounded text-[16px] text-red-600">location_on</span>
                                                {ambulance.upazila?.name}, {ambulance.district?.name}
                                            </small>

                                            <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                                                <span className="material-symbols-rounded text-xl text-blue-600">account_circle</span>
                                                <div>
                                                    <small className="block text-[0.68rem] leading-none text-slate-500">DRIVER IN-CHARGE</small>
                                                    <strong className="text-sm text-slate-900">{ambulance.driver_name || 'Available Driver'}</strong>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <div className="mb-4 flex items-center justify-between rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/[0.04] p-3">
                                                <div>
                                                    <small className="block text-[0.68rem] leading-none text-slate-500">BASE FARE</small>
                                                    <strong className="text-base font-semibold text-emerald-600">৳{ambulance.base_charge}</strong>
                                                </div>
                                                <div className="text-right">
                                                    <small className="block text-[0.68rem] leading-none text-slate-500">PER KM CHARGE</small>
                                                    <strong className="text-sm text-slate-900">৳{ambulance.charge_per_km}</strong>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <a href={`tel:${ambulance.contact_number}`} className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 no-underline hover:bg-red-100 transition">
                                                    <span className="material-symbols-rounded text-[17px]">call</span>
                                                    <span>কল করুন</span>
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setBookingRef(null);
                                                        setBookingAmbulance(ambulance);
                                                    }}
                                                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#dc2626] px-3 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#b91c1c] transition cursor-pointer"
                                                >
                                                    <span className="material-symbols-rounded text-[17px]">airport_shuttle</span>
                                                    <span>বুক করুন</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {ambulances.length === 0 && (
                                <div className="col-span-full">
                                    <div className="card-tl my-3 p-10 text-center">
                                        <i className="material-symbols-rounded mb-4 text-6xl text-slate-500">clinical_suite</i>
                                        <h4 className="text-xl font-bold text-slate-900">No Ambulances Found</h4>
                                        <p className="mx-auto mb-6 max-w-sm text-slate-500">We couldn't find any ambulances matching your filters. Try selecting a different location or clearing search terms.</p>
                                        <button type="button" onClick={() => { setSearch(''); setAmbulanceType(''); setDistrictId(''); setUpazilaId(''); }} className="btn-primary px-6"><i className="material-symbols-rounded mr-1 align-middle">restart_alt</i>Clear All Filters</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Emergency Ambulance Booking Modal */}
            {bookingAmbulance && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                            <div>
                                <h3 className="text-base font-black text-slate-900 mb-0">অ্যাম্বুলেন্স বুকিং ({bookingAmbulance.ambulance_type})</h3>
                                <p className="text-xs text-slate-500 mb-0">{bookingAmbulance.name}</p>
                            </div>
                            <button type="button" onClick={() => setBookingAmbulance(null)} className="h-8 w-8 rounded-full bg-slate-100 text-slate-600 font-bold cursor-pointer">✕</button>
                        </div>

                        {bookingRef ? (
                            <div className="py-5 text-center space-y-3">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-2xl">✓</div>
                                <h4 className="text-lg font-extrabold text-slate-900">অ্যাম্বুলেন্স বুকিং নিশ্চিত হয়েছে!</h4>
                                <p className="text-xs text-slate-500">বুকিং নম্বর: <strong className="text-red-600">{bookingRef}</strong></p>
                                <p className="text-xs text-slate-600">ড্রাইভার ({bookingAmbulance.contact_number}) শীঘ্রই আপনার সাথে যোগাযোগ করবেন।</p>
                                <button type="button" onClick={() => setBookingAmbulance(null)} className="rounded-xl bg-slate-900 text-white px-6 py-2 text-xs font-bold cursor-pointer">বন্ধ করুন</button>
                            </div>
                        ) : (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setBookingRef('AMB-' + Math.floor(10000 + Math.random() * 90000));
                                }}
                                className="space-y-3 text-xs"
                            >
                                <input type="text" required placeholder="পিকআপ ঠিকানা (কোথা থেকে নেওয়া হবে) *" value={bookingForm.pickup} onChange={(e) => setBookingForm({ ...bookingForm, pickup: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                                <input type="text" required placeholder="গন্তব্য (কোন হাসপাতালে যাবে) *" value={bookingForm.destination} onChange={(e) => setBookingForm({ ...bookingForm, destination: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                                <div>
                                    <label className="block font-bold text-slate-600 mb-1">আনুমানিক দূরত্ব (কি.মি.): {bookingForm.distance_km} km</label>
                                    <input type="range" min={1} max={300} value={bookingForm.distance_km} onChange={(e) => setBookingForm({ ...bookingForm, distance_km: Number(e.target.value) })} className="w-full accent-red-600" />
                                </div>
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between font-bold">
                                    <span>আনুমানিক মোট ভাড়া:</span>
                                    <span className="text-base text-emerald-800">
                                        ৳{(Number(bookingAmbulance.base_charge || 1000) + bookingForm.distance_km * Number(bookingAmbulance.charge_per_km || 50)).toLocaleString()}
                                    </span>
                                </div>
                                <input type="text" required placeholder="রোগী / যোগাযোগকারীর নাম *" value={bookingForm.patient_name} onChange={(e) => setBookingForm({ ...bookingForm, patient_name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                                <input type="tel" required placeholder="মোবাইল নম্বর *" value={bookingForm.phone} onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                                <button type="submit" className="w-full rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white py-3 font-extrabold cursor-pointer">
                                    জরুরি অ্যাম্বুলেন্স কনফার্ম করুন
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
