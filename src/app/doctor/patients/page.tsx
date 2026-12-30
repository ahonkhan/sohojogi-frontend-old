"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { doctorPatientApi } from '@/lib/api';

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [meta, setMeta] = useState<any>(null);
  const [page, setPage] = useState(1);

  // New Patient Modal state
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('male');
  const [dob, setDob] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPatients = async (targetPage = 1) => {
    try {
      setLoading(true);
      const res = await doctorPatientApi.getAll({
        search: searchQuery || undefined,
        page: targetPage,
      });
      setPatients(res.data?.data || []);
      setMeta(res.data?.meta || null);
      setPage(targetPage);
    } catch (err) {
      console.error('Error loading patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients(1);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadPatients(1);
  };

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await doctorPatientApi.create({
        name,
        phone,
        email: email || null,
        gender,
        date_of_birth: dob || null,
        blood_group: bloodGroup || null,
        address: address || null,
      });

      setShowModal(false);
      setName('');
      setPhone('');
      loadPatients(1);
    } catch (err: any) {
      console.error('Create patient error:', err);
      setError(err.response?.data?.message || 'Failed to add patient.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">Patient Directory</h1>
          <p className="mb-0 text-sm text-slate-500">Profiles and visit history of your patients</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>Add New Patient</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="card-tl mb-6 p-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2 md:w-1/2 lg:w-1/3">
          <input
            type="text"
            className="input-tl flex-1"
            placeholder="Patient name or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="icon-btn shrink-0" aria-label="Search">
            <i className="bi bi-search"></i>
          </button>
        </form>
      </div>

      {/* Patients Table */}
      <div className="card-tl p-4">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : patients.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="table-tl text-[0.85rem]">
                <thead>
                  <tr>
                    <th>Patient Name</th>
                    <th>Mobile Number</th>
                    <th>Gender</th>
                    <th>Blood Group</th>
                    <th>Total Visits</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong className="block text-slate-900">{p.name}</strong>
                        {p.address && <span className="text-xs text-slate-500">{p.address}</span>}
                      </td>
                      <td>
                        <span className="font-mono text-slate-900">{p.phone}</span>
                      </td>
                      <td>
                        {p.gender === 'male' ? 'Male' : p.gender === 'female' ? 'Female' : 'Other'}
                      </td>
                      <td>
                        {p.blood_group ? (
                          <span className="badge-red">{p.blood_group}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
                          {p.appointments_count || 0}
                        </span>
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/doctor/patients/${p.id}`}
                          className="btn-sm btn-outline-success rounded-full px-3"
                        >
                          View History &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-4 sm:flex-row">
                <span className="text-sm text-slate-500">
                  Total {meta.total} patients (Page {meta.current_page} / {meta.last_page})
                </span>
                <div className="flex w-full gap-2 sm:w-auto">
                  <button
                    className="btn-sm btn-outline w-full sm:w-auto"
                    disabled={page <= 1}
                    onClick={() => loadPatients(page - 1)}
                  >
                    Previous
                  </button>
                  <button
                    className="btn-sm btn-outline w-full sm:w-auto"
                    disabled={page >= meta.last_page}
                    onClick={() => loadPatients(page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center text-slate-500">
            <i className="bi bi-people mb-2 block text-4xl text-slate-500 opacity-50"></i>
            <p className="mb-0">No patients found.</p>
          </div>
        )}
      </div>

      {/* NEW PATIENT MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="md">
        <ModalCloseButton onClose={() => setShowModal(false)} />
        <div className="border-b border-slate-100 px-5 pb-3 pt-4">
          <h5 className="text-xl font-bold text-slate-900">Add New Patient</h5>
        </div>

        <form onSubmit={handleCreatePatient}>
          <div className="space-y-4 p-5">
            {error && (
              <div className="alert-danger px-3 py-2 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="label-tl">Patient Full Name *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="e.g., Md. Kamrul Islam"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              <div>
                <label className="label-tl">Gender *</label>
                <select
                  className="select-tl"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl">Blood Group</label>
                <select
                  className="select-tl"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                >
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-tl">Date of Birth</label>
                <input
                  type="date"
                  className="input-tl"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="label-tl">Address</label>
              <input
                type="text"
                className="input-tl"
                placeholder="House no., area, district..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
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
              {submitting ? 'Saving...' : 'Save Patient'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
