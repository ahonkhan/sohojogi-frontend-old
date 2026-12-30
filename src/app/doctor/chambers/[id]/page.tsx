"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { doctorChamberApi, doctorAuthApi } from '@/lib/api';

const DAYS_OF_WEEK = [
  { key: 'sunday', label: 'Sunday' },
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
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
  const [newReserveReason, setNewReserveReason] = useState('Manual appointment / VIP quota');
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
      setToastMessage('Weekly schedule saved successfully!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Save schedule error:', err);
      alert(err.response?.data?.message || 'Failed to save schedule.');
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
      setToastMessage('Holiday/exception date added successfully!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Add exception error:', err);
      alert(err.response?.data?.message || 'Failed to save holiday.');
    } finally {
      setSavingException(false);
    }
  };

  // Delete Date Exception
  const handleDeleteException = async (exceptionId: number) => {
    if (!confirm('Are you sure you want to delete this holiday exception?')) return;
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
      setToastMessage(`Serial #${newReserveSerial} reserved successfully.`);
      const resList = await doctorChamberApi.getReservedSerials(chamberId);
      setReservedSerials(resList || []);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to reserve serial.');
    } finally {
      setSavingReserve(false);
    }
  };

  const handleDeleteReservedSerial = async (reservedId: number) => {
    if (!confirm('Are you sure you want to release this reserved serial?')) return;
    try {
      await doctorChamberApi.deleteReservedSerial(chamberId, reservedId);
      setToastMessage('Reserved serial released successfully.');
      setReservedSerials((prev) => prev.filter((r) => r.id !== reservedId));
    } catch (err) {
      console.error(err);
      alert('Failed to release serial.');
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
      setToastMessage('Slot mode settings saved successfully!');
      setTimeout(() => setToastMessage(null), 3000);
      loadChamberData();
    } catch (err: any) {
      console.error('Save slot mode error:', err);
      alert(err.response?.data?.message || 'Failed to save slot mode.');
    } finally {
      setSavingSlotMode(false);
    }
  };

  if (loading || !chamber) {
    return (
      <div className="py-12 text-center">
        <span className="spinner text-emerald-600" role="status"></span>
        <p className="mt-2 text-sm text-slate-500">Loading chamber schedule...</p>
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
              &larr; Chambers
            </Link>
            <span className="badge-green">Schedule Configurator</span>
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
            <i className="bi bi-broadcast mr-1"></i>Live Queue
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
                  Patient Slot Mode Configuration (General / New / Old Slots)
                </h5>
                <p className="mb-0 text-xs sm:text-sm text-slate-500">
                  Choose whether to see new and old patients together (General) or split them into separate slots.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveSlotMode}
                disabled={savingSlotMode}
                className="btn-primary shrink-0 w-full sm:w-auto text-xs sm:text-sm py-2 px-4"
              >
                {savingSlotMode ? 'Saving...' : 'Save Slot Mode'}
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
                      General (Combined - New & Old Patients Together)
                    </strong>
                    <p className="text-xs text-slate-600 mb-0 mt-1 leading-relaxed">
                      Select this if you see new and old patients in the same pool. During online booking, all slots remain open under General.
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
                      Typed / Separate (Separate Slots for New & Old Patients)
                    </strong>
                    <p className="text-xs text-slate-600 mb-0 mt-1 leading-relaxed">
                      Dedicated slot counts are allocated separately for new and old patients. Selecting New shows only new slots, and Old shows only old slots.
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
                      New Patient Slots *
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="input-tl text-sm"
                      placeholder="e.g., 20"
                      value={newPatientSlots}
                      onChange={(e) => setNewPatientSlots(e.target.value)}
                    />
                    <small className="text-[11px] text-slate-500 mt-1 block">
                      Slots from 1 up to this number will be allocated for new patients.
                    </small>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-emerald-800">
                      Old Patient Slots *
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="input-tl text-sm"
                      placeholder="e.g., 10"
                      value={oldPatientSlots}
                      onChange={(e) => setOldPatientSlots(e.target.value)}
                    />
                    <small className="text-[11px] text-slate-500 mt-1 block">
                      Subsequent slots will be allocated for returning and follow-up patients.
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
                <h5 className="mb-0 text-xl font-bold text-slate-900">Weekly Visiting Schedule</h5>
                <span className="text-sm text-slate-500">Set regular hours and patient limits for all 7 days of the week</span>
              </div>
              <button
                type="button"
                onClick={handleSaveSchedules}
                disabled={savingSchedules}
                className="btn-primary w-full sm:w-auto"
              >
                {savingSchedules ? 'Saving...' : 'Save Schedule'}
              </button>
            </div>

            <div className="table-wrap">
              <table className="table-tl text-[0.85rem]">
                <thead>
                  <tr>
                    <th className="w-10">Active</th>
                    <th>Day</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    {isPremium && <th>Max Patients</th>}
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
            <h5 className="mb-1 text-xl font-bold text-slate-900">Date-based Holidays & Exceptions</h5>
            <p className="mb-4 text-sm text-slate-500">Emergency closures or modified schedules for specific dates</p>

            {/* Add Exception Form */}
            <form onSubmit={handleAddException} className="mb-6 space-y-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
              <h6 className="mb-1 text-sm font-bold text-slate-900">+ Add Holiday / Exception</h6>

              <div>
                <label className="mb-1 block text-xs text-slate-500">Date *</label>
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
                    {newExceptionClosed ? 'Chamber completely closed' : 'Open with modified capacity'}
                  </label>
                </div>
              </div>

              {!newExceptionClosed && (
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Max patients on this date</label>
                  <input
                    type="number"
                    min="1"
                    className="input-tl"
                    placeholder="e.g., 20"
                    value={newExceptionMaxPatients}
                    onChange={(e) => setNewExceptionMaxPatients(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-500">Reason</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="e.g., Eid-ul-Fitr / Personal leave"
                  value={newExceptionReason}
                  onChange={(e) => setNewExceptionReason(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={savingException}
                className="btn-sm btn-primary w-full"
              >
                {savingException ? 'Adding...' : '+ Save Exception'}
              </button>
            </form>

            {/* Existing Exceptions List */}
            <h6 className="mb-2 text-sm font-bold text-slate-900">Saved Exceptions ({exceptions.length})</h6>
            {exceptions.length > 0 ? (
              <div className="max-h-[300px] space-y-2 overflow-y-auto">
                {exceptions.map((ex) => (
                  <div key={ex.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2.5">
                    <div>
                      <strong className="block text-sm text-slate-900">{ex.exception_date}</strong>
                      <span className="text-xs text-slate-500">
                        {ex.is_closed ? (
                          <span className="font-semibold text-red-600">Closed</span>
                        ) : (
                          <span className="text-amber-700">Limited: {ex.override_max_patients}</span>
                        )}
                        {ex.reason && ` • ${ex.reason}`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteException(ex.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                      title="Delete"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mb-0 text-sm text-slate-500">No holiday exceptions saved currently.</p>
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
                  Serial Reservation for Manual & VIP Appointments
                </h5>
                <p className="mb-0 text-sm text-slate-500">
                  Reserve serial numbers you want to keep for offline or VIP patients. Public patients will not be able to book these serials online.
                </p>
              </div>
              <span className="badge shrink-0 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-slate-900">
                Total Reserved: {reservedSerials.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add Reserve Form */}
              <div className="lg:col-span-4">
                <form onSubmit={handleAddReservedSerial} className="space-y-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
                  <h6 className="mb-1 text-sm font-bold text-slate-900">+ Reserve New Serial Slot</h6>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Serial Number *</label>
                    <input
                      type="number"
                      min="1"
                      max={chamber.max_capacity || 500}
                      className="input-tl font-mono"
                      placeholder="e.g., 1, 2, 3..."
                      value={newReserveSerial}
                      onChange={(e) => setNewReserveSerial(e.target.value)}
                      required
                    />
                    <span className="text-[0.72rem] text-slate-500">
                      Any number between 1 and {chamber.max_capacity || 45}
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Specific Date (Optional)</label>
                    <input
                      type="date"
                      className="input-tl"
                      value={newReserveDate}
                      onChange={(e) => setNewReserveDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <span className="text-[0.72rem] text-slate-500">
                      Leave blank to reserve this serial on all working days
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Reason / Note</label>
                    <input
                      type="text"
                      className="input-tl"
                      placeholder="e.g., Offline chamber ticket / VIP"
                      value={newReserveReason}
                      onChange={(e) => setNewReserveReason(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingReserve}
                    className="btn btn-sm w-full bg-amber-400 font-bold text-slate-900 hover:bg-amber-500"
                  >
                    {savingReserve ? 'Reserving...' : 'Reserve Serial Slot'}
                  </button>
                </form>
              </div>

              {/* Reserved Serials List */}
              <div className="lg:col-span-8">
                <h6 className="mb-3 text-sm font-bold text-slate-900">Currently Reserved Serials:</h6>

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
                              {res.reserved_for || 'Reserved Serial'}
                            </div>
                            <span className="text-[0.72rem] text-slate-500">
                              {res.specific_date ? res.specific_date : 'All working days'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteReservedSerial(res.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-white"
                            title="Release serial"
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
                    No serials are currently reserved for this chamber. All serials are open for online booking.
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
