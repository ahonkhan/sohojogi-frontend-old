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
      setError('Please assign at least one chamber.');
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
      setError(err.response?.data?.message || 'Failed to add assistant.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to deactivate this assistant?')) return;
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
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">Chamber Assistants & Staff</h1>
          <p className="mb-0 text-sm text-slate-500">Add receptionists or assistants and assign them to specific chambers</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>Add New Assistant</span>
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
                  <th>Assistant Name</th>
                  <th>Mobile Number</th>
                  <th>Email (Login)</th>
                  <th>Assigned Chambers</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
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
                        <span className="text-sm text-red-600">No chamber assigned</span>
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
                        {ass.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-right">
                      {ass.is_active && (
                        <button
                          type="button"
                          onClick={() => handleDelete(ass.id)}
                          className="btn-sm btn-outline-danger rounded-full px-2.5"
                        >
                          Deactivate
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
            <p className="mb-0">No chamber assistants added yet.</p>
          </div>
        )}
      </div>

      {/* CREATE ASSISTANT MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="md">
        <ModalCloseButton onClose={() => setShowModal(false)} />
        <div className="border-b border-slate-100 px-5 pb-3 pt-4">
          <h5 className="text-xl font-bold text-slate-900">Invite New Assistant</h5>
        </div>

        <form onSubmit={handleCreateAssistant}>
          <div className="space-y-4 p-5">
            {error && (
              <div className="alert-danger px-3 py-2 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="label-tl">Assistant Name *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="e.g., Md. Shamim Hossain"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl">Email *</label>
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
                <label className="label-tl">Mobile Number *</label>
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
              <label className="label-tl">Password (for login) *</label>
              <input
                type="password"
                className="input-tl"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Assign Chambers */}
            <div>
              <label className="label-tl mb-1">Select Assigned Chambers *</label>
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
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto"
            >
              {submitting ? 'Adding...' : 'Save Assistant'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
