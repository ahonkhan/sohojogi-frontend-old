"use client";

import React, { useState, useEffect } from 'react';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { doctorAssistantApi, doctorChamberApi } from '@/lib/api';

export default function DoctorAssistantsPage() {
  const [assistants, setAssistants] = useState<any[]>([]);
  const [chambers, setChambers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Assistant Modal
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedChamberIds, setSelectedChamberIds] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assList, chmList] = await Promise.all([
        doctorAssistantApi.getAll(),
        doctorChamberApi.getAll(),
      ]);
      setAssistants(assList || []);
      setChambers(chmList || []);
    } catch (err) {
      console.error('Error loading assistants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleChamber = (id: number) => {
    if (selectedChamberIds.includes(id)) {
      setSelectedChamberIds(selectedChamberIds.filter((cid) => cid !== id));
    } else {
      setSelectedChamberIds([...selectedChamberIds, id]);
    }
  };

  const handleCreateAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedChamberIds.length === 0) {
      setError('অনুগ্রহ করে অন্তত একটি চেম্বার বরাদ্দ করুন।');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await doctorAssistantApi.create({
        name,
        email,
        phone,
        password,
        chamber_ids: selectedChamberIds,
        permissions: ['create_appointment', 'manage_queue', 'collect_fee'],
      });

      setShowModal(false);
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setSelectedChamberIds([]);
      loadData();
    } catch (err: any) {
      console.error('Create assistant error:', err);
      setError(err.response?.data?.message || 'অ্যাসিস্ট্যান্ট যুক্ত করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই সহকারীকে নিষ্ক্রিয় করতে চান?')) return;
    try {
      await doctorAssistantApi.delete(id);
      loadData();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">চেম্বার সহকারী / স্টাফ ব্যবস্থাপনা</h1>
          <p className="mb-0 text-sm text-slate-500">আপনার চেম্বারের রিসেপশনিস্ট বা সহকারীদের যুক্ত করুন এবং নির্দিষ্ট চেম্বার বরাদ্দ দিন</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>নতুন সহকারী যোগ করুন</span>
        </button>
      </div>

      {/* Assistants Table */}
      <div className="card-tl p-4">
        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : assistants.length > 0 ? (
          <div className="table-wrap">
            <table className="table-tl text-[0.85rem]">
              <thead>
                <tr>
                  <th>সহকারীর নাম</th>
                  <th>মোবাইল নম্বর</th>
                  <th>ইমেইল (লগইন)</th>
                  <th>বরাদ্দকৃত চেম্বারসমূহ</th>
                  <th>স্ট্যাটাস</th>
                  <th className="text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {assistants.map((ass) => (
                  <tr key={ass.id}>
                    <td>
                      <strong className="block text-slate-900">{ass.name}</strong>
                    </td>
                    <td>
                      <span className="font-mono text-slate-900">{ass.phone}</span>
                    </td>
                    <td>
                      <span className="text-slate-500">{ass.user?.email || '—'}</span>
                    </td>
                    <td>
                      {ass.chambers && ass.chambers.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {ass.chambers.map((c: any) => (
                            <span key={c.id} className="badge border border-slate-200 bg-slate-100 text-slate-900">
                              {c.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm text-red-600">কোনো চেম্বার বরাদ্দ নেই</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge rounded-full ${
                          ass.is_active
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-500 text-white'
                        }`}
                      >
                        {ass.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </span>
                    </td>
                    <td className="text-right">
                      {ass.is_active && (
                        <button
                          type="button"
                          onClick={() => handleDelete(ass.id)}
                          className="btn-sm btn-outline-danger rounded-full px-2.5"
                        >
                          নিষ্ক্রিয় করুন
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500">
            <i className="bi bi-person-badge mb-2 block text-4xl text-slate-500 opacity-50"></i>
            <p className="mb-0">কোনো চেম্বার সহকারী যুক্ত করা হয়নি।</p>
          </div>
        )}
      </div>

      {/* CREATE ASSISTANT MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="md">
        <ModalCloseButton onClose={() => setShowModal(false)} />
        <div className="border-b border-slate-100 px-5 pb-3 pt-4">
          <h5 className="text-xl font-bold text-slate-900">নতুন সহকারী আমন্ত্রণ জানান</h5>
        </div>

        <form onSubmit={handleCreateAssistant}>
          <div className="space-y-4 p-5">
            {error && (
              <div className="alert-danger px-3 py-2 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="label-tl">সহকারীর নাম *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="যেমন: মোঃ শামীম হোসেন"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl">ইমেইল *</label>
                <input
                  type="email"
                  className="input-tl"
                  placeholder="assistant@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label-tl">মোবাইল নম্বর *</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="01xxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label-tl">পাসওয়ার্ড (লগইনের জন্য) *</label>
              <input
                type="password"
                className="input-tl"
                placeholder="নূন্যতম ৬ অক্ষর"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Assign Chambers */}
            <div>
              <label className="label-tl mb-1">বরাদ্দকৃত চেম্বার নির্বাচন করুন *</label>
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-100 p-4">
                {chambers.map((c) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <input
                      className="h-4 w-4 accent-emerald-600"
                      type="checkbox"
                      id={`chm_${c.id}`}
                      checked={selectedChamberIds.includes(c.id)}
                      onChange={() => toggleChamber(c.id)}
                    />
                    <label className="text-sm font-semibold text-slate-900" htmlFor={`chm_${c.id}`}>
                      {c.name} ({c.district?.name})
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-outline w-full sm:w-auto"
              onClick={() => setShowModal(false)}
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto"
            >
              {submitting ? 'যুক্ত হচ্ছে...' : 'সহকারী সংরক্ষণ করুন'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
