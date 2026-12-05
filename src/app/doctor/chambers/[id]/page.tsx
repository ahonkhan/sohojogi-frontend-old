"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { doctorChamberApi, doctorAuthApi } from '@/lib/api';

const DAYS_OF_WEEK = [
  { key: 'sunday', label: 'রবিবার (Sunday)' },
  { key: 'monday', label: 'সোমবার (Monday)' },
  { key: 'tuesday', label: 'মঙ্গলবার (Tuesday)' },
  { key: 'wednesday', label: 'বুধবার (Wednesday)' },
  { key: 'thursday', label: 'বৃহস্পতিবার (Thursday)' },
  { key: 'friday', label: 'শুক্রবার (Friday)' },
  { key: 'saturday', label: 'শনিবার (Saturday)' },
];

function ChamberDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const chamberId = Number(unwrappedParams.id);

  const [chamber, setChamber] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  // Weekly Shifts State
  const [schedulesMap, setSchedulesMap] = useState<Record<string, {
    is_active: boolean;
    start_time: string;
    end_time: string;
    max_patients: number;
  }>>({});

  // Date Exceptions State
  const [exceptions, setExceptions] = useState<any[]>([]);
  const [newExceptionDate, setNewExceptionDate] = useState('');
  const [newExceptionClosed, setNewExceptionClosed] = useState(true);
  const [newExceptionReason, setNewExceptionReason] = useState('');
  const [newExceptionMaxPatients, setNewExceptionMaxPatients] = useState('');

  // Reserved Serials State
  const [reservedSerials, setReservedSerials] = useState<any[]>([]);
  const [newReserveSerial, setNewReserveSerial] = useState('');
  const [newReserveDate, setNewReserveDate] = useState('');
  const [newReserveReason, setNewReserveReason] = useState('ম্যানুয়াল অ্যাপয়েন্টমেন্ট / VIP কোটা');
  const [savingReserve, setSavingReserve] = useState(false);

  // Slot Mode & Segmentation State
  const [slotMode, setSlotMode] = useState<'general' | 'typed'>('general');
  const [newPatientSlots, setNewPatientSlots] = useState<number | string>('');
  const [oldPatientSlots, setOldPatientSlots] = useState<number | string>('');
  const [savingSlotMode, setSavingSlotMode] = useState(false);

  const [savingSchedules, setSavingSchedules] = useState(false);
  const [savingException, setSavingException] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadChamberData = async () => {
    try {
      setLoading(true);
      const data = await doctorChamberApi.getById(chamberId);
      setChamber(data);
      setSlotMode(data.slot_mode || 'general');
      setNewPatientSlots(data.new_patient_slots ?? '');
      setOldPatientSlots(data.old_patient_slots ?? '');
      setExceptions(data.exceptions || []);

      try {
        const prof = await doctorAuthApi.getProfile();
        const slug = (
          prof?.package_slug ||
          prof?.selected_package?.slug ||
          prof?.active_subscription?.package?.slug ||
          ''
        ).toLowerCase();
        setIsPremium(slug === 'premium');
      } catch (e) {
        console.warn('Could not load doctor profile package:', e);
      }

      try {
        const resList = await doctorChamberApi.getReservedSerials(chamberId);
        setReservedSerials(resList || []);
      } catch (e) {
        console.warn('Could not load reserved serials:', e);
      }

      // Populate schedules map
      const map: Record<string, any> = {};
      DAYS_OF_WEEK.forEach((d) => {
        const existing = data.schedules?.find((s: any) => s.day_of_week === d.key);
        if (existing) {
          map[d.key] = {
            is_active: true,
            start_time: existing.start_time.slice(0, 5),
            end_time: existing.end_time.slice(0, 5),
            max_patients: existing.max_patients || 40,
          };
        } else {
          map[d.key] = {
            is_active: false,
            start_time: '17:00',
            end_time: '21:00',
            max_patients: 40,
          };
        }
      });
      setSchedulesMap(map);
    } catch (err) {
      console.error('Error loading chamber:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChamberData();
  }, [chamberId]);

  const handleScheduleChange = (dayKey: string, field: string, val: any) => {
    setSchedulesMap((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        [field]: val,
      },
    }));
  };

  // Save Weekly Schedules
  const handleSaveSchedules = async () => {
    try {
      setSavingSchedules(true);
      const payload: any[] = [];
      Object.entries(schedulesMap).forEach(([day, val]) => {
        if (val.is_active) {
          payload.push({
            day_of_week: day,
            start_time: val.start_time,
            end_time: val.end_time,
            max_patients: Number(val.max_patients),
            is_active: true,
          });
        }
      });

      await doctorChamberApi.saveSchedules(chamberId, payload);
      setToastMessage('সাপ্তাহিক শিডিউল সফলভাবে সংরক্ষণ করা হয়েছে!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Save schedule error:', err);
      alert(err.response?.data?.message || 'শিডিউল সংরক্ষণে সমস্যা হয়েছে।');
    } finally {
      setSavingSchedules(false);
    }
  };

  // Add Date Exception
  const handleAddException = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExceptionDate) return;

    try {
      setSavingException(true);
      await doctorChamberApi.saveException(chamberId, {
        exception_date: newExceptionDate,
        is_closed: newExceptionClosed,
        reason: newExceptionReason || null,
        override_max_patients: newExceptionMaxPatients ? Number(newExceptionMaxPatients) : null,
      });

      setNewExceptionDate('');
      setNewExceptionReason('');
      setNewExceptionMaxPatients('');
      setToastMessage('তারিখের ব্যতিক্রম/ছুটি সফলভাবে যোগ করা হয়েছে!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Add exception error:', err);
      alert(err.response?.data?.message || 'ছুটি সংরক্ষণে সমস্যা হয়েছে।');
    } finally {
      setSavingException(false);
    }
  };

  // Delete Date Exception
  const handleDeleteException = async (exceptionId: number) => {
    if (!confirm('আপনি কি এই ছুটির ব্যতিক্রমটি মুছে ফেলতে চান?')) return;
    try {
      await doctorChamberApi.deleteException(chamberId, exceptionId);
      loadChamberData();
    } catch (err) {
      console.error('Delete exception error:', err);
    }
  };

  const handleAddReservedSerial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReserveSerial) return;

    try {
      setSavingReserve(true);
      await doctorChamberApi.saveReservedSerial(chamberId, {
        serial_number: Number(newReserveSerial),
        specific_date: newReserveDate || undefined,
        reserved_for: newReserveReason,
      });
      setNewReserveSerial('');
      setToastMessage(`সিরিয়াল #${newReserveSerial} সফলভাবে রিজার্ভ করা হয়েছে।`);
      const resList = await doctorChamberApi.getReservedSerials(chamberId);
      setReservedSerials(resList || []);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'সিরিয়াল রিজার্ভ করতে সমস্যা হয়েছে।');
    } finally {
      setSavingReserve(false);
    }
  };

  const handleDeleteReservedSerial = async (reservedId: number) => {
    if (!confirm('আপনি কি এই সংরক্ষিত সিরিয়ালটি মুক্ত করতে চান?')) return;
    try {
      await doctorChamberApi.deleteReservedSerial(chamberId, reservedId);
      setToastMessage('সংরক্ষিত সিরিয়ালটি সফলভাবে মুক্ত করা হয়েছে।');
      setReservedSerials((prev) => prev.filter((r) => r.id !== reservedId));
    } catch (err) {
      console.error(err);
      alert('সিরিয়াল মুক্ত করতে সমস্যা হয়েছে।');
    }
  };

  const handleSaveSlotMode = async () => {
    try {
      setSavingSlotMode(true);
      await doctorChamberApi.update(chamberId, {
        slot_mode: slotMode,
        new_patient_slots: slotMode === 'typed' ? Number(newPatientSlots || 20) : null,
        old_patient_slots: slotMode === 'typed' ? Number(oldPatientSlots || 10) : null,
      });
      setToastMessage('স্লট মোড সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Save slot mode error:', err);
      alert(err.response?.data?.message || 'স্লট মোড সংরক্ষণে সমস্যা হয়েছে।');
    } finally {
      setSavingSlotMode(false);
    }
  };

  if (loading || !chamber) {
    return (
      <div className="py-12 text-center">
        <span className="spinner text-emerald-600" role="status"></span>
        <p className="mt-2 text-sm text-slate-500">চেম্বার শিডিউল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toast */}
      {toastMessage && (
        <div className="alert-success mb-3 flex items-center gap-2 px-3 py-2 text-sm">
          <i className="bi bi-check-circle-fill"></i>
          <div>{toastMessage}</div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Link href="/doctor/chambers" className="btn-sm btn-outline px-2 py-0">
              &larr; চেম্বারসমূহ
            </Link>
            <span className="badge-green">শিডিউল কনফিগারেটর</span>
          </div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">{chamber.name}</h1>
          <p className="mb-0 text-sm text-slate-500">
            {chamber.address}, {chamber.upazila?.name}, {chamber.district?.name}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/doctor/queue?chamber=${chamber.id}`}
            className="btn-sm btn-primary rounded-full px-3"
          >
            <i className="bi bi-broadcast mr-1"></i>লাইভ কিউ
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* SLOT MODE & PATIENT SEGMENTATION CARD */}
        <div className="xl:col-span-12">
          <div className="card-tl p-4 sm:p-5">
            <div className="mb-4 flex flex-col gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h5 className="mb-1 text-lg font-bold text-slate-900 flex items-center gap-2">
                  <i className="bi bi-ui-checks-grid text-emerald-600" />
                  রোগী দেখার স্লট মোড কনফিগারেশন (General / New / Old Slots)
                </h5>
                <p className="mb-0 text-xs sm:text-sm text-slate-500">
                  নতুন এবং পুরাতন রোগী একসাথে দেখবেন (General) নাকি আলাদা আলাদা স্লটে ভাগ করে দেখবেন তা নির্ধারণ করুন।
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveSlotMode}
                disabled={savingSlotMode}
                className="btn-primary shrink-0 w-full sm:w-auto text-xs sm:text-sm py-2 px-4"
              >
                {savingSlotMode ? 'সংরক্ষণ হচ্ছে...' : 'স্লট মোড সংরক্ষণ করুন'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Radio 1: General */}
              <div
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  slotMode === 'general'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
                onClick={() => setSlotMode('general')}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="slot_mode"
                    className="h-4 w-4 accent-emerald-600 mt-1 cursor-pointer"
                    checked={slotMode === 'general'}
                    onChange={() => setSlotMode('general')}
                  />
                  <div>
                    <strong className="block text-sm font-bold text-slate-900">
                      General (সাধারণ - নতুন ও পুরাতন রোগী একসাথে)
                    </strong>
                    <p className="text-xs text-slate-600 mb-0 mt-1 leading-relaxed">
                      কোনো ডাক্তার পুরাতন ও নতুন রোগী আলাদা না করে একসাথে দেখলে এটি নির্বাচন করুন। অনলাইন বুকিংয়ে রোগী জেনারেল সিলেক্ট করলে সব স্লট উন্মুক্ত থাকবে।
                    </p>
                  </div>
                </div>
              </div>

              {/* Radio 2: Typed / Separate */}
              <div
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  slotMode === 'typed'
                    ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
                onClick={() => setSlotMode('typed')}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="slot_mode"
                    className="h-4 w-4 accent-emerald-600 mt-1 cursor-pointer"
                    checked={slotMode === 'typed'}
                    onChange={() => setSlotMode('typed')}
                  />
                  <div>
                    <strong className="block text-sm font-bold text-slate-900">
                      Typed / Separate (নতুন ও পুরাতন রোগীর আলাদা স্লট)
                    </strong>
                    <p className="text-xs text-slate-600 mb-0 mt-1 leading-relaxed">
                      নতুন রোগীর জন্য নির্দিষ্ট সংখ্যক স্লট এবং পুরাতন রোগীর জন্য আলাদা স্লট নির্ধারিত থাকবে। রোগী নিউ সিলেক্ট করলে শুধু নিউ স্লট এবং ওল্ড সিলেক্ট করলে শুধু ওল্ড স্লট দেখাবে।
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inputs when typed is selected */}
            {slotMode === 'typed' && (
              <div className="mt-4 pt-4 border-t border-slate-200 bg-slate-50/60 p-4 rounded-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-emerald-800">
                      নতুন রোগীর স্লট সংখ্যা (New Patient Slots) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="input-tl text-sm"
                      placeholder="যেমন: ২০"
                      value={newPatientSlots}
                      onChange={(e) => setNewPatientSlots(e.target.value)}
                    />
                    <small className="text-[11px] text-slate-500 mt-1 block">
                      স্লট ১ থেকে শুরু করে এই সংখ্যা পর্যন্ত নতুন রোগীদের জন্য বরাদ্দ থাকবে।
                    </small>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-emerald-800">
                      পুরাতন রোগীর স্লট সংখ্যা (Old Patient Slots) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="input-tl text-sm"
                      placeholder="যেমন: ১০"
                      value={oldPatientSlots}
                      onChange={(e) => setOldPatientSlots(e.target.value)}
                    />
                    <small className="text-[11px] text-slate-500 mt-1 block">
                      পরবর্তী স্লটগুলো পুরাতন ও ফলো-আপ রোগীদের জন্য বরাদ্দ থাকবে।
                    </small>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* WEEKLY SHIFTS EDITOR (Sunday - Saturday) */}
        <div className="xl:col-span-8">
          <div className="card-tl p-4">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h5 className="mb-0 text-xl font-bold text-slate-900">সাপ্তাহিক ভিজিটিং শিডিউল</h5>
                <span className="text-sm text-slate-500">সপ্তাহের ৭ দিনের নিয়মিত সময় ও রোগী সংখ্যা নির্ধারণ করুন</span>
              </div>
              <button
                type="button"
                onClick={handleSaveSchedules}
                disabled={savingSchedules}
                className="btn-primary w-full sm:w-auto"
              >
                {savingSchedules ? 'সংরক্ষণ হচ্ছে...' : 'শিডিউল সংরক্ষণ করুন'}
              </button>
            </div>

            <div className="table-wrap">
              <table className="table-tl text-[0.85rem]">
                <thead>
                  <tr>
                    <th className="w-10">সক্রিয়</th>
                    <th>বার (Day)</th>
                    <th>শুরুর সময়</th>
                    <th>শেষের সময়</th>
                    {isPremium && <th>সর্বোচ্চ রোগী</th>}
                  </tr>
                </thead>
                <tbody>
                  {DAYS_OF_WEEK.map((d) => {
                    const shift = schedulesMap[d.key] || {
                      is_active: false,
                      start_time: '17:00',
                      end_time: '21:00',
                      max_patients: 40,
                    };

                    return (
                      <tr key={d.key} className={shift.is_active ? '' : 'opacity-50'}>
                        <td>
                          <input
                            className="h-4 w-4 accent-emerald-600"
                            type="checkbox"
                            checked={shift.is_active}
                            onChange={(e) => handleScheduleChange(d.key, 'is_active', e.target.checked)}
                          />
                        </td>

                        <td>
                          <strong className={shift.is_active ? 'text-slate-900' : 'text-slate-500'}>
                            {d.label}
                          </strong>
                        </td>

                        <td>
                          <input
                            type="time"
                            className="input-tl font-mono"
                            disabled={!shift.is_active}
                            value={shift.start_time}
                            onChange={(e) => handleScheduleChange(d.key, 'start_time', e.target.value)}
                          />
                        </td>

                        <td>
                          <input
                            type="time"
                            className="input-tl font-mono"
                            disabled={!shift.is_active}
                            value={shift.end_time}
                            onChange={(e) => handleScheduleChange(d.key, 'end_time', e.target.value)}
                          />
                        </td>

                        {isPremium && (
                          <td>
                            <input
                              type="number"
                              min="1"
                              max="200"
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-[3px] focus:ring-emerald-500/15 disabled:opacity-60"
                              style={{ width: '90px' }}
                              disabled={!shift.is_active}
                              value={shift.max_patients}
                              onChange={(e) => handleScheduleChange(d.key, 'max_patients', e.target.value)}
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* DATE EXCEPTIONS & HOLIDAYS */}
        <div className="xl:col-span-4">
          <div className="card-tl h-full p-4">
            <h5 className="mb-1 text-xl font-bold text-slate-900">তারিখভিত্তিক ছুটি ও ব্যতিক্রম</h5>
            <p className="mb-4 text-sm text-slate-500">জরুরি বন্ধ অথবা কোনো নির্দিষ্ট দিনের পরিবর্তিত শিডিউল</p>

            {/* Add Exception Form */}
            <form onSubmit={handleAddException} className="mb-6 space-y-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
              <h6 className="mb-1 text-sm font-bold text-slate-900">+ নতুন ছুটি / ব্যতিক্রম যোগ করুন</h6>

              <div>
                <label className="mb-1 block text-xs text-slate-500">তারিখ *</label>
                <input
                  type="date"
                  className="input-tl"
                  value={newExceptionDate}
                  onChange={(e) => setNewExceptionDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <input
                    className="h-4 w-4 accent-emerald-600"
                    type="checkbox"
                    id="closedSwitch"
                    checked={newExceptionClosed}
                    onChange={(e) => setNewExceptionClosed(e.target.checked)}
                  />
                  <label className="text-sm font-semibold text-slate-900" htmlFor="closedSwitch">
                    {newExceptionClosed ? 'চেম্বার সম্পূর্ণ বন্ধ থাকবে' : 'পরিবর্তিত ধারণক্ষমতায় খোলা'}
                  </label>
                </div>
              </div>

              {!newExceptionClosed && (
                <div>
                  <label className="mb-1 block text-xs text-slate-500">ওই দিনের সর্বোচ্চ রোগী</label>
                  <input
                    type="number"
                    min="1"
                    className="input-tl"
                    placeholder="যেমন: ২০"
                    value={newExceptionMaxPatients}
                    onChange={(e) => setNewExceptionMaxPatients(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-500">ছুটির কারণ</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="যেমন: ঈদ উল ফিতর / ব্যক্তিগত ছুটি"
                  value={newExceptionReason}
                  onChange={(e) => setNewExceptionReason(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={savingException}
                className="btn-sm btn-primary w-full"
              >
                {savingException ? 'যোগ হচ্ছে...' : '+ ব্যতিক্রম সংরক্ষণ করুন'}
              </button>
            </form>

            {/* Existing Exceptions List */}
            <h6 className="mb-2 text-sm font-bold text-slate-900">সংরক্ষিত ব্যতিক্রমসমূহ ({exceptions.length})</h6>
            {exceptions.length > 0 ? (
              <div className="max-h-[300px] space-y-2 overflow-y-auto">
                {exceptions.map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2.5">
                    <div>
                      <strong className="block text-sm text-slate-900">{ex.exception_date}</strong>
                      <span className="text-xs text-slate-500">
                        {ex.is_closed ? (
                          <span className="font-semibold text-red-600">সম্পূর্ণ বন্ধ</span>
                        ) : (
                          <span className="text-amber-700">সীমিত: {ex.override_max_patients} জন</span>
                        )}
                        {ex.reason && ` • ${ex.reason}`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteException(ex.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                      title="মুছুন"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-0 text-sm text-slate-500">বর্তমানে কোনো ছুটির ব্যতিক্রম সংরক্ষিত নেই।</p>
            )}
          </div>
        </div>

        {/* 3. RESERVED SERIALS MANAGEMENT (FOR MANUAL / VIP APPOINTMENTS) - PREMIUM ONLY */}
        {isPremium && (
          <div className="mt-4 xl:col-span-12">
          <div className="card-tl p-4">
            <div className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h5 className="mb-1 text-xl font-bold text-slate-900">
                  <i className="bi bi-shield-lock-fill mr-2 text-amber-500"></i>
                  ম্যানুয়াল ও ভিআইপি অ্যাপয়েন্টমেন্টের জন্য সিরিয়াল রিজার্ভেশন
                </h5>
                <p className="mb-0 text-sm text-slate-500">
                  যেসব সিরিয়াল নম্বর আপনি সরাসরি চেম্বারের অফলাইন বা ভিআইপি রোগীর জন্য রাখতে চান, সেগুলি এখানে রিজার্ভ করুন। পাবলিক রোগীরা অনলাইনে এই সিরিয়াল বুক করতে পারবে না।
                </p>
              </div>
              <span className="badge shrink-0 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-slate-900">
                মোট সংরক্ষিত কোটা: {reservedSerials.length} টি
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add Reserve Form */}
              <div className="lg:col-span-4">
                <form onSubmit={handleAddReservedSerial} className="space-y-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
                  <h6 className="mb-1 text-sm font-bold text-slate-900">+ নতুন সিরিয়াল স্লট রিজার্ভ করুন</h6>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">সিরিয়াল নম্বর *</label>
                    <input
                      type="number"
                      min="1"
                      max={chamber.max_capacity || 500}
                      className="input-tl font-mono"
                      placeholder="যেমন: ১, ২, ৩..."
                      value={newReserveSerial}
                      onChange={(e) => setNewReserveSerial(e.target.value)}
                      required
                    />
                    <span className="text-[0.72rem] text-slate-500">
                      ১ থেকে {chamber.max_capacity || 45} এর মধ্যে যেকোনো নম্বর
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">নির্দিষ্ট তারিখ (ঐচ্ছিক)</label>
                    <input
                      type="date"
                      className="input-tl"
                      value={newReserveDate}
                      onChange={(e) => setNewReserveDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <span className="text-[0.72rem] text-slate-500">
                      খালি রাখলে সব কর্মদিবসে এই সিরিয়াল সংরক্ষিত থাকবে
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">সংরক্ষণের কারণ / নোট</label>
                    <input
                      type="text"
                      className="input-tl"
                      placeholder="যেমন: অফলাইন চেম্বার টিকিট / VIP"
                      value={newReserveReason}
                      onChange={(e) => setNewReserveReason(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingReserve}
                    className="btn btn-sm w-full bg-amber-400 font-bold text-slate-900 hover:bg-amber-500"
                  >
                    {savingReserve ? 'সংরক্ষণ হচ্ছে...' : 'সিরিয়াল স্লট রিজার্ভ করুন'}
                  </button>
                </form>
              </div>

              {/* Reserved Serials List */}
              <div className="lg:col-span-8">
                <h6 className="mb-3 text-sm font-bold text-slate-900">বর্তমানে সংরক্ষিত সিরিয়াল তালিকা:</h6>

                {reservedSerials.length > 0 ? (
                  <div className="grid max-h-[350px] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 md:grid-cols-3">
                    {reservedSerials.map((res) => (
                      <div key={res.id}>
                        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-2.5">
                          <div className="min-w-0">
                            <span className="badge mr-1.5 bg-amber-400 text-base font-bold text-slate-900">
                              #{res.serial_number}
                            </span>
                            <div className="max-w-[140px] truncate text-sm font-semibold text-slate-900" title={res.reserved_for}>
                              {res.reserved_for || 'সংরক্ষিত সিরিয়াল'}
                            </div>
                            <span className="text-[0.72rem] text-slate-500">
                              {res.specific_date ? res.specific_date : 'সকল কর্মদিবস'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteReservedSerial(res.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-white"
                            title="সিরিয়াল মুক্ত করুন"
                          >
                            <i className="bi bi-trash text-base"></i>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-center text-sm text-slate-500">
                    <i className="bi bi-shield-check mb-1 block text-2xl text-slate-500"></i>
                    বর্তমানে এই চেম্বারে কোনো সিরিয়াল রিজার্ভ করা নেই। সকল সিরিয়াল সাধারণ রোগীদের জন্য অনলাইনে উন্মুক্ত।
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function ChamberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="py-12 text-center"><span className="spinner text-emerald-600" role="status"></span></div>}>
      <ChamberDetailContent params={params} />
    </Suspense>
  );
}
