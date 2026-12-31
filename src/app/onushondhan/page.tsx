"use client";

import React, { useEffect, useState } from 'react';
import SearchableSelect from '@/components/common/SearchableSelect';
import { locationApi, onushondhanApi } from '@/lib/api';

export default function OnushondhanPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [districts, setDistricts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    service_type: 'lost_found',
    name: '',
    phone: '',
    district: '',
    details: '',
  });

  useEffect(() => {
    locationApi.getDistricts().then(setDistricts).catch(() => null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.district) {
      alert('Please select your district.');
      return;
    }
    try {
      setSubmitting(true);
      setSubmitError('');
      await onushondhanApi.submitRequest(formData);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-4 md:py-6">
      <div className="page-container">
        {/* Banner */}
        <div
          className="relative mb-4 overflow-hidden rounded-2xl p-4 text-white shadow-sm md:p-6"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)',
          }}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:items-center">
            <div className="md:col-span-2">
              <span className="badge mb-3 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-900">
                🔍 Sohojogi Investigation Service (Onushondhan)
              </span>
              <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">Emergency Search & Investigation Support</h1>
              <p className="mb-6 max-w-[640px] text-white/70">
                Professional and confidential support for missing notices, property deed verification, background checks, and any legal or family inquiries.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="tel:09666767655"
                  className="btn inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 font-bold text-slate-900 shadow-sm hover:bg-amber-500 w-full sm:w-auto"
                >
                  <span className="material-symbols-rounded text-[20px]">
                    call
                  </span>
                  Hotline: 09666 76 76 55
                </a>
              </div>
            </div>
            <div className="hidden text-center md:block md:col-span-1">
              <span className="material-symbols-rounded text-[140px] text-white opacity-25">
                search_insights
              </span>
            </div>
          </div>
        </div>

        {/* 3 Main Pillars Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#FEF3C7', color: '#B45309' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                person_search
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">Missing Person & Asset Search</h5>
            <p className="mb-0 text-sm text-slate-500">
              Coordinated digital outreach and field network support to quickly locate missing persons, important documents, or lost belongings.
            </p>
          </div>

          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#E0F2FE', color: '#0369A1' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                verified_user
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">Background Verification</h5>
            <p className="mb-0 text-sm text-slate-500">
              ID, address, and track-record verification before hiring household staff, caregivers, or choosing business partners.
            </p>
          </div>

          <div className="card-tl h-full border-0 p-4 sm:p-6">
            <div
              className="mb-4 flex h-[56px] w-[56px] items-center justify-center rounded-full p-3"
              style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
            >
              <span className="material-symbols-rounded text-[28px]">
                description
              </span>
            </div>
            <h5 className="mb-2 text-lg font-bold text-slate-900">Property & Deed Verification</h5>
            <p className="mb-0 text-sm text-slate-500">
              Review of ownership deeds, land records (khatian), and legal status by experienced lawyers and field investigators before buying or selling property.
            </p>
          </div>
        </div>

        {/* Request Case Submission Form */}
        <div className="mx-auto w-full lg:max-w-2/3">
          <div className="card-tl border-0 p-4 sm:p-6 md:p-12">
            <div className="mb-6 text-center">
              <h4 className="mb-1 text-xl font-bold text-slate-900">Submit Investigation Request</h4>
              <p className="mb-0 text-sm text-slate-500">Your identity and all case details will be kept strictly confidential.</p>
            </div>

            {submitted ? (
              <div className="py-6 text-center">
                <span className="material-symbols-rounded mb-4 text-[56px] text-emerald-600">
                  check_circle
                </span>
                <h5 className="mb-1 text-lg font-bold text-slate-900">Your investigation request has been received!</h5>
                <p className="mb-6 text-sm text-slate-500">
                  Our special investigation team will contact you shortly at <strong>{formData.phone}</strong>.
                </p>
                <button
                  type="button"
                  className="btn rounded-full bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 w-full sm:w-auto"
                  onClick={() => setSubmitted(false)}
                >
                  Submit New Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="label-tl text-xs">Select Service Type <span className="text-red-600">*</span></label>
                  <select
                    className="select-tl"
                    value={formData.service_type}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                    required
                  >
                    <option value="lost_found">Missing Person or Item Search</option>
                    <option value="background_check">Personal or Corporate Background Verification</option>
                    <option value="property_verification">Land/Property Deed & Legal Status Verification</option>
                    <option value="other_inquiry">Other Special Investigation Service</option>
                  </select>
                </div>

                <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-tl text-xs">Your Name <span className="text-red-600">*</span></label>
                    <input
                      type="text"
                      className="input-tl"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-tl text-xs">Mobile Number <span className="text-red-600">*</span></label>
                    <input
                      type="tel"
                      className="input-tl"
                      placeholder="017xxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="label-tl text-xs">Area / District <span className="text-red-600">*</span></label>
                  <SearchableSelect
                    options={districts.map((d: any) => ({
                      value: d.name,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    }))}
                    value={formData.district}
                    onChange={(val) => setFormData({ ...formData, district: val })}
                    placeholder="Select district..."
                    searchPlaceholder="Search district..."
                  />
                </div>

                <div className="mb-6">
                  <label className="label-tl text-xs">Investigation Details <span className="text-red-600">*</span></label>
                  <textarea
                    className="input-tl"
                    rows={4}
                    placeholder="Describe the context, location, date, and the assistance you need..."
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn w-full rounded-full bg-slate-900 py-2.5 font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  Submit Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
