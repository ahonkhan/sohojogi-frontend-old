"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { physiotherapistApi } from '@/lib/api';
import { Skeleton } from '@/components/common/Skeleton';

function PhysiotherapistDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const physioId = unwrappedParams.id;

  const [physiotherapist, setPhysiotherapist] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Service Request Form State
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [bookingType, setBookingType] = useState('');
  const [duration, setDuration] = useState('');
  const [patientDetails, setPatientDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await physiotherapistApi.getById(physioId);
        setPhysiotherapist(res?.data || res?.physiotherapist || res);
      } catch (err) {
        console.error('Error fetching physiotherapist details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [physioId]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!clientName || !clientPhone || !clientAddress || !startDate || !bookingType || !duration) {
      setErrorMessage('Please fill out all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      await physiotherapistApi.requestService(physioId, {
        client_name: clientName,
        client_phone: clientPhone,
        client_address: clientAddress,
        start_date: startDate,
        booking_type: bookingType,
        duration: duration,
        patient_details: patientDetails,
      });

      setSuccessMessage('Your physiotherapy service request has been submitted successfully! The specialist will contact you shortly.');
      setClientName('');
      setClientPhone('');
      setClientAddress('');
      setStartDate('');
      setBookingType('');
      setDuration('');
      setPatientDetails('');
    } catch (err: any) {
      console.error('Request submission error:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to submit service request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 py-12">
        <div className="page-container">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Skeleton height="450px" borderRadius="16px" />
            </div>
            <div className="lg:col-span-7">
              <Skeleton height="450px" borderRadius="16px" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!physiotherapist) {
    return (
      <div className="page-container py-12 text-center">
        <div className="card-tl p-10">
          <i className="bi bi-exclamation-circle mb-4 block text-4xl text-red-600"></i>
          <h4 className="text-xl font-bold">Physiotherapist profile not found</h4>
          <p className="mb-6 text-sm text-slate-500">The requested physiotherapist profile is either unavailable or has been deactivated.</p>
          <Link href="/eshastho/physiotherapists" className="btn-outline rounded-full px-6">
            Back to Physiotherapists
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="page-container">
        {/* Breadcrumb / Back Link */}
        <div className="mb-6">
          <Link
            href="/eshastho/physiotherapists"
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 no-underline hover:text-brand"
          >
            <i className="bi bi-arrow-left"></i>
            <span>Back to All Physiotherapists</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: PHYSIOTHERAPIST PROFILE CARD (Matching Screenshot 2) */}
          <div className="lg:col-span-5">
            <div className="card-tl h-full overflow-hidden border-0 shadow-sm">
              {/* Blue Header Banner */}
              <div
                className="h-[140px] bg-[#2563eb]"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
                }}
              ></div>

              {/* Overlapping Avatar */}
              <div className="-mt-[65px] flex justify-center">
                <div className="h-[130px] w-[130px] overflow-hidden rounded-full border-[5px] border-white bg-white shadow-[0_4px_14px_rgba(0,0,0,0.1)]">
                  <img
                    src={physiotherapist.image_url || '/assets/images/doctor-default.png'}
                    alt={physiotherapist.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Profile Details */}
              <div className="p-4 text-center sm:p-6">
                <h4 className="mb-1 text-xl font-bold text-slate-900">{physiotherapist.name}</h4>
                <div className="mb-2 text-sm font-semibold text-[#2563eb]">
                  {physiotherapist.designation || physiotherapist.qualification || 'Consultant Physiotherapist'}
                </div>

                <div className="mb-6 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500">
                  <span>
                    <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i>
                    {physiotherapist.upazila?.name ? `${physiotherapist.upazila.name}, ` : ''}
                    {physiotherapist.district?.name || 'Rangpur'}
                  </span>
                  <span>
                    <i className="bi bi-briefcase-fill mr-1 text-slate-500"></i>
                    {physiotherapist.experience_years ? `${physiotherapist.experience_years} Years Exp.` : '6 Years Exp.'}
                  </span>
                </div>

                {/* Qualifications Card */}
                <div className="mb-3 rounded-xl border border-slate-200 bg-slate-100 p-3.5 text-left">
                  <h6 className="mb-2 text-sm font-bold text-slate-900">Qualifications</h6>
                  <div className="mb-1 text-sm font-medium text-slate-500">
                    {physiotherapist.qualification || 'BPT, MPT (Physiotherapy)'}
                  </div>
                  <div className="text-sm text-slate-500">
                    {physiotherapist.registration_no || 'BPA Reg No: 2045'}
                  </div>
                </div>

                {/* Skills & Expertise Card */}
                <div className="mb-3 rounded-xl border border-slate-200 bg-slate-100 p-3.5 text-left">
                  <h6 className="mb-2.5 text-sm font-bold text-slate-900">Skills &amp; Expertise</h6>
                  <div className="flex flex-wrap gap-1.5">
                    {physiotherapist.skills && Array.isArray(physiotherapist.skills) && physiotherapist.skills.length > 0 ? (
                      physiotherapist.skills.map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <>
                        <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500">manual therapy</span>
                        <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500">stroke rehab</span>
                        <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500">paralysis care</span>
                        <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500">exercise therapy</span>
                        <span className="badge rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-normal text-slate-500">dry needling</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Rates info */}
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-500">
                  <span>Consultation &amp; Session Fee:</span>
                  <strong className="font-bold text-slate-900">{physiotherapist.rate_type || 'Negotiable'}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: REQUEST PHYSIOTHERAPY SERVICE FORM (Matching Screenshot 2) */}
          <div className="lg:col-span-7">
            <div className="card-tl border-0 p-4 shadow-sm sm:p-5 md:p-12">
              <h3 className="mb-1 text-2xl font-bold tracking-[-0.3px] text-slate-900">
                Request Physiotherapy Service
              </h3>
              <p className="mb-6 text-sm text-slate-500">
                Fill out the form below to request services from this physiotherapist.
              </p>

              {successMessage && (
                <div className="alert-success mb-4 flex items-center gap-2 rounded-xl py-3">
                  <i className="bi bi-check-circle-fill text-lg"></i>
                  <div>{successMessage}</div>
                </div>
              )}

              {errorMessage && (
                <div className="alert-danger mb-4 flex items-center gap-2 rounded-xl py-3">
                  <i className="bi bi-exclamation-triangle-fill text-lg"></i>
                  <div>{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleSubmitRequest}>
                {/* Row 1: Your Name & Phone Number */}
                <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Your Name *</label>
                    <input
                      type="text"
                      className="input-tl py-2.5"
                      placeholder="John Doe"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Phone Number *</label>
                    <input
                      type="text"
                      className="input-tl py-2.5"
                      placeholder="01XXXXXXXXX"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Row 2: Service Location / Address */}
                <div className="mb-3">
                  <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Service Location / Address *</label>
                  <input
                    type="text"
                    className="input-tl py-2.5"
                    placeholder="House, Road, Area, City"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    required
                  />
                </div>

                {/* Row 3: Requested Start Date, Booking Type, Duration */}
                <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Requested Start Date *</label>
                    <input
                      type="date"
                      className="input-tl py-2"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Booking Type *</label>
                    <select
                      className="select-tl py-2"
                      value={bookingType}
                      onChange={(e) => setBookingType(e.target.value)}
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="home_visit">Home Visit Session</option>
                      <option value="per_session">Per Session</option>
                      <option value="weekly_package">Weekly Rehab Package</option>
                      <option value="monthly_care">Monthly Rehabilitation</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">Duration / Sessions *</label>
                    <input
                      type="number"
                      min="1"
                      className="input-tl py-2"
                      placeholder="E.g., 2"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      required
                    />
                    <small className="mt-1 block text-xs text-slate-500">
                      {bookingType === 'weekly_package'
                        ? 'Number of weeks'
                        : bookingType === 'monthly_care'
                        ? 'Number of months'
                        : 'Number of sessions / days'}
                    </small>
                  </div>
                </div>

                {/* Row 4: Patient Details & Condition */}
                <div className="mb-4">
                  <label className="label-tl mb-1.5 text-sm font-semibold text-slate-900">
                    Patient Details &amp; Rehabilitation Requirements
                  </label>
                  <textarea
                    rows={4}
                    className="input-tl p-3"
                    placeholder="Briefly describe the patient's condition, diagnosis, mobility status, and any specific physiotherapy requirements..."
                    value={patientDetails}
                    onChange={(e) => setPatientDetails(e.target.value)}
                  ></textarea>
                </div>

                {/* Submit Button (Solid Orange full-width matching Screenshot 2) */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-accent w-full rounded-xl py-3 text-base font-bold shadow-sm transition-all duration-200"
                >
                  {submitting ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="spinner h-4 w-4" role="status"></span>
                      Submitting Request...
                    </span>
                  ) : (
                    'Submit Service Request'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PhysiotherapistDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="page-container py-12 text-center"><div className="spinner text-blue-600" role="status"></div></div>}>
      <PhysiotherapistDetailContent params={params} />
    </Suspense>
  );
}
