"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TableSkeleton } from '@/components/common/Skeleton';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import { doctorChamberApi, doctorAppointmentApi } from '@/lib/api';

function DoctorAppointmentsContent() {
  const searchParams = useSearchParams();
  const autoOpenOffline = searchParams.get('action') === 'new-offline';

  const [appointments, setAppointments] = useState<any[]>([]);
  const [chambers, setChambers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>(null);

  // Filters
  const [selectedChamberId, setSelectedChamberId] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  // Offline Booking Modal state
  const [showModal, setShowModal] = useState(autoOpenOffline);
  const [modalChamberId, setModalChamberId] = useState('');
  const [modalDate, setModalDate] = useState(new Date().toISOString().split('T')[0]);
  const [modalName, setModalName] = useState('');
  const [modalPhone, setModalPhone] = useState('');
  const [modalGender, setModalGender] = useState('male');
  const [modalDob, setModalDob] = useState('');
  const [modalPatientType, setModalPatientType] = useState<'new' | 'old'>('new');
  const [modalPaymentPaid, setModalPaymentPaid] = useState(false);
  const [modalNotes, setModalNotes] = useState('');
  const [submittingModal, setSubmittingModal] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Load Chambers
  useEffect(() => {
    async function loadChambers() {
      try {
        const list = await doctorChamberApi.getAll();
        setChambers(list || []);
        if (list && list.length > 0 && !modalChamberId) {
          setModalChamberId(String(list[0].id));
        }
      } catch (err) {
        console.error('Error loading chambers:', err);
      }
    }
    loadChambers();
  }, []);

  // Load Appointments
  const loadAppointments = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await doctorAppointmentApi.getAll({
        chamber_id: selectedChamberId ? Number(selectedChamberId) : undefined,
        date: selectedDate || undefined,
        queue_status: selectedStatus || undefined,
        search: searchQuery || undefined,
        page: targetPage,
      });

      setAppointments(res.data?.data || []);
      setMeta(res.data?.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error('Error loading appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments(1);
  }, [selectedChamberId, selectedDate, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAppointments(1);
  };

  // Submit Offline Appointment
  const handleOfflineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setSubmittingModal(true);

    try {
      await doctorAppointmentApi.createOffline({
        chamber_id: Number(modalChamberId),
        appointment_date: modalDate,
        patient_name: modalName,
        patient_phone: modalPhone,
        patient_gender: modalGender,
        patient_dob: modalDob || null,
        patient_type: modalPatientType,
        payment_status: modalPaymentPaid ? 'paid' : 'unpaid',
        notes: modalNotes || null,
      });

      setShowModal(false);
      // Reset form
      setModalName('');
      setModalPhone('');
      setModalNotes('');
      setModalPaymentPaid(false);
      loadAppointments(1);
    } catch (err: any) {
      console.error('Offline booking failed:', err);
      const errors = err.response?.data?.errors;
      if (errors) {
        setModalError(Object.values(errors).flat()[0] as string);
      } else {
        setModalError(err.response?.data?.message || 'বুকিং সম্পন্ন করতে ব্যর্থ হয়েছে।');
      }
    } finally {
      setSubmittingModal(false);
    }
  };

  // Mark fee received
  const handleMarkPayment = async (id: number) => {
    try {
      await doctorAppointmentApi.markPaid(id);
      loadAppointments(page);
    } catch (err) {
      console.error('Mark payment error:', err);
    }
  };

  // Selected chamber object for fee preview in modal
  const selectedModalChamber = chambers.find((c) => c.id === Number(modalChamberId));
  const estimatedFee = selectedModalChamber
    ? modalPatientType === 'new'
      ? selectedModalChamber.new_patient_fee
      : selectedModalChamber.old_patient_fee
    : 0;

  return (
    <div className="space-y-4">
      {/* Header & New Offline Button */}
      <div className="card-tl flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mb-1 text-lg font-bold text-slate-800 sm:text-xl">রোগী অ্যাপয়েন্টমেন্ট তালিকা</h1>
          <p className="mb-0 text-xs text-slate-500">অনলাইন ও চেম্বার কাউন্টার থেকে আগত সকল রোগীর বুকিং ও পেমেন্ট রেকর্ড</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn btn-primary inline-flex items-center gap-2 px-4 py-2"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>নতুন অফলাইন সিরিয়াল</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card-tl bg-white p-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
          <select
            className="select-tl w-full py-2 sm:w-auto sm:min-w-[150px] sm:flex-1"
            value={selectedChamberId}
            onChange={(e) => setSelectedChamberId(e.target.value)}
          >
            <option value="">সকল চেম্বার</option>
            {chambers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="input-tl w-full py-2 sm:w-auto"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />

          <select
            className="select-tl w-full py-2 sm:w-auto sm:min-w-[140px]"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">সকল স্ট্যাটাস</option>
            <option value="waiting">অপেক্ষমান</option>
            <option value="called">ডাকা হয়েছে</option>
            <option value="consulting">পরামর্শ চলছে</option>
            <option value="completed">সম্পন্ন</option>
            <option value="skipped">স্কিপড</option>
            <option value="cancelled">বাতিল</option>
          </select>

          <div className="flex w-full items-stretch overflow-hidden rounded-xl border border-slate-200 sm:w-auto sm:min-w-[220px] sm:flex-1">
            <input
              type="text"
              className="w-full border-0 bg-white px-3 py-2 text-sm outline-none"
              placeholder="রোগীর নাম, ফোন অথবা অ্যাপয়েন্টমেন্ট নং..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="icon-btn !rounded-none border-l border-slate-200 px-3" aria-label="খুঁজুন">
              <i className="bi bi-search"></i>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedChamberId('');
              setSelectedDate('');
              setSelectedStatus('');
              setSearchQuery('');
            }}
            className="text-xs font-medium text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
          >
            রিসেট
          </button>
        </form>
      </div>

      {/* Appointments Table */}
      <div className="card-tl bg-white p-3 sm:p-4">
        {loading ? (
          <TableSkeleton rows={6} cols={8} />
        ) : appointments.length > 0 ? (
          <>
            <div className="overflow-x-auto [scrollbar-width:thin]">
              <table className="w-full min-w-[860px] border-collapse text-left" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3 font-semibold">সিরিয়াল নং</th>
                    <th className="px-3 py-3 font-semibold">রোগীর নাম</th>
                    <th className="px-3 py-3 font-semibold">ফোন</th>
                    <th className="px-3 py-3 font-semibold">চেম্বার</th>
                    <th className="px-3 py-3 font-semibold">তারিখ</th>
                    <th className="px-3 py-3 font-semibold">উৎস</th>
                    <th className="px-3 py-3 font-semibold">ফি ও পেমেন্ট</th>
                    <th className="px-3 py-3 font-semibold">কিউ স্ট্যাটাস</th>
                    <th className="px-3 py-3 text-right font-semibold">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((apt: any) => (
                    <tr key={apt.id} className="border-t border-slate-100 transition-colors hover:bg-emerald-50/40">
                      <td className="px-3 py-3">
                        <span className="badge !border-slate-200 bg-slate-50 font-mono text-slate-700">
                          #{String(apt.serial_number).padStart(3, '0')}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <strong className="block text-slate-800">{apt.patient_name}</strong>
                        <span className="text-slate-500" style={{ fontSize: '0.75rem' }}>
                          {apt.patient_type === 'new' ? 'নতুন রোগী' : 'পুরাতন রোগী'} • {apt.patient_gender === 'male' ? 'পুরুষ' : 'মহিলা'}
                        </span>
                      </td>

                      <td className="px-3 py-3 font-mono text-slate-800">{apt.patient_phone}</td>

                      <td className="max-w-[140px] truncate px-3 py-3" title={apt.chamber?.name}>
                        {apt.chamber?.name}
                      </td>

                      <td className="px-3 py-3">{apt.appointment_date}</td>

                      <td className="px-3 py-3">
                        <span className="badge !border-slate-200 bg-slate-50 text-slate-700">
                          {apt.booking_source === 'online' ? 'অনলাইন' : 'কাউন্টার'}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <strong className="block text-slate-800">৳ {apt.consultation_fee}</strong>
                        {apt.payment_status === 'paid' ? (
                          <span className="badge badge-green">পরিশোধিত</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMarkPayment(apt.id)}
                            className="badge badge-amber cursor-pointer border-0 underline"
                            title="পেমেন্ট রিসিভ করুন"
                          >
                            বকেয়া (গৃহীত?)
                          </button>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className={`badge ${
                            apt.queue_status === 'consulting'
                              ? 'bg-blue-600 text-white'
                              : apt.queue_status === 'called'
                              ? 'bg-amber-400 text-amber-950'
                              : apt.queue_status === 'completed'
                              ? 'badge-green'
                              : apt.queue_status === 'skipped'
                              ? 'badge-slate'
                              : apt.queue_status === 'cancelled'
                              ? 'badge-red'
                              : '!border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          {apt.queue_status === 'waiting' && 'অপেক্ষমান'}
                          {apt.queue_status === 'called' && 'ডাকা হয়েছে'}
                          {apt.queue_status === 'consulting' && 'পরামর্শ চলছে'}
                          {apt.queue_status === 'completed' && 'সম্পন্ন'}
                          {apt.queue_status === 'skipped' && 'স্কিপড'}
                          {apt.queue_status === 'cancelled' && 'বাতিল'}
                          {apt.queue_status === 'no_show' && 'অনুপস্থিত'}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-right">
                        <Link
                          href={`/doctor/queue?chamber=${apt.chamber_id}`}
                          className="btn btn-outline-success !px-2.5 !py-1 text-xs"
                        >
                          লাইভ কিউ
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-slate-500">
                  মোট {meta.total} টি অ্যাপয়েন্টমেন্ট (পৃষ্ঠা {meta.current_page} / {meta.last_page})
                </span>
                <div className="flex gap-2">
                  <button
                    className="btn-sm rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={page <= 1}
                    onClick={() => loadAppointments(page - 1)}
                  >
                    পূর্ববর্তী
                  </button>
                  <button
                    className="btn-sm rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={page >= meta.last_page}
                    onClick={() => loadAppointments(page + 1)}
                  >
                    পরবর্তী
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center text-slate-400">
            <i className="bi bi-calendar-x mb-2 block text-5xl opacity-50"></i>
            <p className="mb-0">কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।</p>
          </div>
        )}
      </div>

      {/* NEW OFFLINE APPOINTMENT MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="lg">
        <div className="border-b border-slate-100 px-4 pb-3 pt-4 sm:px-6">
          <h5 className="m-0 pr-10 text-base font-bold text-slate-800">
            <i className="bi bi-person-plus-fill mr-2 text-emerald-600"></i>
            নতুন অফলাইন সিরিয়াল বুকিং (কাউন্টার)
          </h5>
        </div>
        <ModalCloseButton onClose={() => setShowModal(false)} />

        <form onSubmit={handleOfflineSubmit}>
          <div className="p-4 sm:p-6">
            {modalError && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {modalError}
              </div>
            )}

            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="label-tl">চেম্বার নির্বাচন *</label>
                <select
                  className="select-tl"
                  value={modalChamberId}
                  onChange={(e) => setModalChamberId(e.target.value)}
                  required
                >
                  {chambers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-tl">অ্যাপয়েন্টমেন্ট তারিখ *</label>
                <input
                  type="date"
                  className="input-tl"
                  value={modalDate}
                  onChange={(e) => setModalDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="label-tl">রোগীর পুরো নাম *</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="যেমন: মোঃ জসিম উদ্দিন"
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-tl">মোবাইল নম্বর *</label>
                <input
                  type="text"
                  inputMode="tel"
                  className="input-tl"
                  placeholder="01xxxxxxxxx"
                  value={modalPhone}
                  onChange={(e) => setModalPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label-tl">লিঙ্গ *</label>
                <select
                  className="select-tl"
                  value={modalGender}
                  onChange={(e) => setModalGender(e.target.value)}
                >
                  <option value="male">পুরুষ (Male)</option>
                  <option value="female">মহিলা (Female)</option>
                  <option value="other">অন্যান্য</option>
                </select>
              </div>

              <div>
                <label className="label-tl">রোগীর ধরণ *</label>
                <select
                  className="select-tl"
                  value={modalPatientType}
                  onChange={(e) => setModalPatientType(e.target.value as any)}
                >
                  <option value="new">নতুন রোগী</option>
                  <option value="old">পুরাতন রোগী</option>
                </select>
              </div>

              <div>
                <label className="label-tl">জন্ম তারিখ (ঐচ্ছিক)</label>
                <input
                  type="date"
                  className="input-tl"
                  value={modalDob}
                  onChange={(e) => setModalDob(e.target.value)}
                />
              </div>
            </div>

            {/* Fee Preview & Payment Receipt */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div>
                <span className="block text-xs text-slate-500">নির্ধারিত পরামর্শ ফি:</span>
                <strong className="text-lg text-emerald-600">৳ {estimatedFee}</strong>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-700">
                <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={modalPaymentPaid}
                    onChange={(e) => setModalPaymentPaid(e.target.checked)}
                  />
                  <span className="h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-emerald-600" />
                  <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
                </span>
                চেম্বারে ফি নগদ গ্রহণ করা হয়েছে
              </label>
            </div>

            <div>
              <label className="label-tl">রোগীর লক্ষণ / নোট (ঐচ্ছিক)</label>
              <textarea
                className="input-tl resize-y"
                rows={2}
                placeholder="অতিরিক্ত কোনো তথ্য থাকলে লিখুন..."
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
              ></textarea>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-4 py-3 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              className="btn btn-ghost rounded-xl"
              onClick={() => setShowModal(false)}
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={submittingModal}
              className="btn btn-primary rounded-xl px-4 shadow-sm"
            >
              {submittingModal ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" role="status"></span>
                  সিরিয়াল বরাদ্দ হচ্ছে...
                </span>
              ) : (
                'সিরিয়াল বরাদ্দ নিশ্চিত করুন'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function DoctorAppointmentsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" role="status"></div></div>}>
      <DoctorAppointmentsContent />
    </Suspense>
  );
}
