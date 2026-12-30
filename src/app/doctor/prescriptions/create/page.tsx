"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { doctorPrescriptionApi, doctorAuthApi } from '@/lib/api';

export default function CreatePrescriptionPage() {
  const router = useRouter();

  // Premium entitlement check
  const [checkingPlan, setCheckingPlan] = useState(true);
  const [canPrescribe, setCanPrescribe] = useState(true);

  // Patient Fields
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('male');

  // Clinical Observation
  const [symptoms, setSymptoms] = useState('');
  const [clinicalFindings, setClinicalFindings] = useState('');
  const [diagnosis, setDiagnosis] = useState('');

  // Medicines Repeater
  const [items, setItems] = useState<Array<{
    medicine_name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }>>([
    { medicine_name: '', dosage: '1 tab', frequency: '1+0+1', duration: '7 days', instructions: 'After meal' },
  ]);

  // Investigations Repeater
  const [investigations, setInvestigations] = useState<Array<{ test_name: string; instructions: string }>>([
    { test_name: '', instructions: '' },
  ]);

  // Advice & Follow-up
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isFinalized, setIsFinalized] = useState(true);

  // Medicine autocomplete suggestions
  const [medicineSuggestions, setMedicineSuggestions] = useState<any[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function verifyPlan() {
      try {
        setCheckingPlan(true);
        const sub = await doctorAuthApi.getSubscription();
        setCanPrescribe(sub?.entitlements?.can_prescribe ?? false);
      } catch (err) {
        console.error('Error verifying plan:', err);
      } finally {
        setCheckingPlan(false);
      }
    }
    verifyPlan();
  }, []);

  const handleSearchMedicine = async (query: string, index: number) => {
    handleItemChange(index, 'medicine_name', query);
    if (query.trim().length >= 2) {
      try {
        const results = await doctorPrescriptionApi.searchMedicines(query);
        setMedicineSuggestions(results || []);
        setActiveSuggestionIndex(index);
      } catch (err) {
        console.error('Medicine search error:', err);
      }
    } else {
      setMedicineSuggestions([]);
      setActiveSuggestionIndex(null);
    }
  };

  const handleSelectMedicine = (med: any, index: number) => {
    const updated = [...items];
    updated[index].medicine_name = med.brand_name;
    if (med.strength) {
      updated[index].dosage = med.strength;
    }
    setItems(updated);
    setMedicineSuggestions([]);
    setActiveSuggestionIndex(null);
  };

  const handleAddItem = () => {
    setItems([...items, { medicine_name: '', dosage: '1 tab', frequency: '1+0+1', duration: '7 days', instructions: 'After meal' }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: string, val: string) => {
    const updated = [...items];
    (updated[index] as any)[field] = val;
    setItems(updated);
  };

  const handleAddInvestigation = () => {
    setInvestigations([...investigations, { test_name: '', instructions: '' }]);
  };

  const handleRemoveInvestigation = (index: number) => {
    setInvestigations(investigations.filter((_, idx) => idx !== index));
  };

  const handleInvestigationChange = (index: number, field: string, val: string) => {
    const updated = [...investigations];
    (updated[index] as any)[field] = val;
    setInvestigations(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validItems = items.filter((i) => i.medicine_name.trim().length > 0);
    if (validItems.length === 0) {
      setError('At least one medicine name is required.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        patient_name: patientName,
        patient_age: patientAge ? Number(patientAge) : null,
        patient_gender: patientGender,
        symptoms,
        clinical_findings: clinicalFindings,
        diagnosis,
        advice,
        follow_up_date: followUpDate || null,
        is_finalized: isFinalized,
        items: validItems,
        investigations: investigations.filter((inv) => inv.test_name.trim().length > 0),
      };

      const res = await doctorPrescriptionApi.create(payload);
      const rxId = res.data?.id;
      router.push(`/doctor/prescriptions/${rxId}`);
    } catch (err: any) {
      console.error('Prescription create error:', err);
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat()[0] as string);
      } else {
        setError(err.response?.data?.message || 'Failed to create prescription.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingPlan) {
    return (
      <div className="py-12 text-center">
        <div className="spinner text-emerald-600" role="status"></div>
      </div>
    );
  }

  if (!canPrescribe) {
    return (
      <div className="card-tl p-6 text-center">
        <i className="bi bi-lock-fill mb-4 text-4xl text-amber-500"></i>
        <h4 className="text-xl font-bold text-slate-900">Premium Subscription Required</h4>
        <p className="mb-6 text-sm text-slate-500">
          Creating and printing digital prescriptions is available only on the <strong>Premium</strong> plan.
        </p>
        <div>
          <Link href="/doctor/subscription" className="btn-accent px-6">
            Upgrade Subscription
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card-tl mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Link href="/doctor/prescriptions" className="btn-sm btn-outline px-2 py-0">
              &larr; Prescriptions
            </Link>
            <span className="badge-green">Prescription Writer</span>
          </div>
          <h1 className="mb-0 text-xl font-bold text-slate-900">New Digital Prescription</h1>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-primary w-full sm:w-auto px-6"
        >
          {submitting ? 'Saving...' : 'Save & Print Prescription'}
        </button>
      </div>

      {error && (
        <div className="alert-danger mb-6 px-3 py-2 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* PATIENT BASIC INFO CARD */}
        <div className="card-tl mb-6 p-6">
          <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">Patient Information</h6>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="label-tl">Patient Full Name *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="e.g., Md. Kamrul Hasan"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
            </div>
            <div className="md:col-span-3">
              <label className="label-tl">Age (Years)</label>
              <input
                type="number"
                min="0"
                max="125"
                className="input-tl"
                placeholder="e.g., 32"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
              />
            </div>
            <div className="md:col-span-4">
              <label className="label-tl">Gender *</label>
              <select
                className="select-tl"
                value={patientGender}
                onChange={(e) => setPatientGender(e.target.value)}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: CLINICAL OBSERVATIONS */}
          <div className="lg:col-span-1">
            <div className="card-tl h-full p-6">
              <h6 className="mb-4 border-b border-slate-200 pb-2 text-base font-bold text-slate-900">Clinical Observations</h6>

              <div className="mb-4">
                <label className="label-tl">Symptoms</label>
                <textarea
                  className="input-tl"
                  rows={3}
                  placeholder="e.g., Fever, cold, cough (for 3 days)..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                ></textarea>
              </div>

              <div className="mb-4">
                <label className="label-tl">Clinical Findings</label>
                <textarea
                  className="input-tl"
                  rows={3}
                  placeholder="e.g., BP: 120/80 mmHg, Pulse: 78 bpm, Temp: 101°F..."
                  value={clinicalFindings}
                  onChange={(e) => setClinicalFindings(e.target.value)}
                ></textarea>
              </div>

              <div className="mb-4">
                <label className="label-tl">Diagnosis</label>
                <textarea
                  className="input-tl"
                  rows={2}
                  placeholder="e.g., Acute Upper Respiratory Tract Infection (URTI)..."
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                ></textarea>
              </div>

              {/* Investigations */}
              <div className="border-t border-slate-200 pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="label-tl mb-0">Investigations</label>
                  <button
                    type="button"
                    onClick={handleAddInvestigation}
                    className="cursor-pointer text-sm font-semibold text-emerald-600 hover:underline"
                  >
                    + Add Test
                  </button>
                </div>

                {investigations.map((inv, idx) => (
                  <div key={idx} className="mb-2 flex items-center gap-2">
                    <input
                      type="text"
                      className="input-tl py-2 text-[0.85rem]"
                      placeholder="Test name (e.g., CBC, Serum Creatinine)"
                      value={inv.test_name}
                      onChange={(e) => handleInvestigationChange(idx, 'test_name', e.target.value)}
                    />
                    {investigations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveInvestigation(idx)}
                        className="cursor-pointer p-0 text-red-600 hover:text-red-700"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: MEDICINE & RX REPEATER */}
          <div className="lg:col-span-2">
            <div className="card-tl h-full p-6">
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-2xl font-bold text-brand">℞</span>
                  <h6 className="mb-0 text-base font-bold text-slate-900">Prescription Medicines</h6>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="btn-sm btn-outline-success rounded-full px-3"
                >
                  + Add Medicine
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {items.map((item, idx) => (
                  <div key={idx} className="relative mb-2 rounded-xl border border-slate-200 bg-slate-100 p-4">
                    <div className="grid grid-cols-2 items-center gap-2 md:grid-cols-12">
                      <div className="relative col-span-2 md:col-span-4">
                        <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">Medicine Name *</label>
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem] font-semibold"
                          placeholder="e.g., Napa Extra, Seclo 20"
                          value={item.medicine_name}
                          onChange={(e) => handleSearchMedicine(e.target.value, idx)}
                          required
                        />

                        {/* Autocomplete suggestions dropdown */}
                        {activeSuggestionIndex === idx && medicineSuggestions.length > 0 && (
                          <div className="absolute left-0 right-0 top-full z-30 max-h-[180px] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                            {medicineSuggestions.map((med) => (
                              <button
                                key={med.id}
                                type="button"
                                onClick={() => handleSelectMedicine(med, idx)}
                                className="block w-full cursor-pointer border-b border-slate-100 px-3 py-2 text-left text-sm hover:bg-slate-50"
                              >
                                <strong>{med.brand_name}</strong>
                                <span className="block text-[0.7rem] text-slate-500">
                                  {med.generic_name} • {med.manufacturer}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">Dosage</label>
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem]"
                          placeholder="1 tab / 500mg"
                          value={item.dosage}
                          onChange={(e) => handleItemChange(idx, 'dosage', e.target.value)}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">Frequency</label>
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem] font-mono"
                          placeholder="1+0+1"
                          value={item.frequency}
                          onChange={(e) => handleItemChange(idx, 'frequency', e.target.value)}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">Duration</label>
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem]"
                          placeholder="7 days / 1 month"
                          value={item.duration}
                          onChange={(e) => handleItemChange(idx, 'duration', e.target.value)}
                        />
                      </div>

                      <div className="col-span-2 md:col-span-1">
                        <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">Instructions</label>
                        <input
                          type="text"
                          className="input-tl py-2 text-[0.85rem]"
                          placeholder="After meal"
                          value={item.instructions}
                          onChange={(e) => handleItemChange(idx, 'instructions', e.target.value)}
                        />
                      </div>

                      <div className="col-span-2 flex items-end justify-end md:col-span-1">
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="mb-1 cursor-pointer p-0 text-red-600 hover:text-red-700"
                          >
                            <i className="bi bi-trash text-base"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Advice & Follow-up */}
              <div className="border-t border-slate-200 pt-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <label className="label-tl">Advice</label>
                    <textarea
                      className="input-tl"
                      rows={2}
                      placeholder="e.g., Get adequate rest, drink plenty of safe water..."
                      value={advice}
                      onChange={(e) => setAdvice(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="md:col-span-4">
                    <label className="label-tl">Follow-up Date</label>
                    <input
                      type="date"
                      className="input-tl"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="card-tl flex flex-col items-center justify-between gap-4 p-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <input
              className="h-4 w-4 accent-emerald-600"
              type="checkbox"
              id="finalizeSwitch"
              checked={isFinalized}
              onChange={(e) => setIsFinalized(e.target.checked)}
            />
            <label className="text-sm font-semibold text-slate-900" htmlFor="finalizeSwitch">
              Finalize prescription (ready to print)
            </label>
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <Link href="/doctor/prescriptions" className="btn-outline w-full px-6 sm:w-auto">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full px-6 sm:w-auto"
            >
              {submitting ? 'Saving...' : 'Save & Print Preview'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
