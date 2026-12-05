"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import SearchableSelect from '@/components/common/SearchableSelect';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import { doctorChamberApi, locationApi, hospitalApi, diagnosticApi } from '@/lib/api';

export default function DoctorChambersPage() {
  const [chambers, setChambers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Chamber Modal
  const [showModal, setShowModal] = useState(false);
  const [chamberType, setChamberType] = useState<'individual' | 'hospital' | 'diagnostic'>('individual');
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [hospitalId, setHospitalId] = useState('');
  const [diagnosticId, setDiagnosticId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [serialPhone, setSerialPhone] = useState('');
  const [newFee, setNewFee] = useState('1000');
  const [oldFee, setOldFee] = useState('600');
  const [capacity, setCapacity] = useState('40');
  const [slotDuration, setSlotDuration] = useState('15');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChambers = async () => {
    try {
      setLoading(true);
      const data = await doctorChamberApi.getAll();
      setChambers(data || []);
    } catch (err) {
      console.error('Error loading chambers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChambers();

    async function loadAux() {
      try {
        const [dists, hosps, diags] = await Promise.all([
          locationApi.getDistricts(),
          hospitalApi.getAll({ per_page: 100 } as any),
          diagnosticApi.getAll({ per_page: 100 } as any),
        ]);
        setDistricts(dists || []);
        setHospitals(hosps.data || []);
        setDiagnostics(diags.data || []);
      } catch (err) {
        console.error('Aux load error:', err);
      }
    }
    loadAux();
  }, []);

  const handleDistrictChange = async (did: string) => {
    setDistrictId(did);
    setUpazilaId('');
    if (did) {
      const upz = await locationApi.getUpazilas(Number(did));
      setUpazilas(upz || []);
    } else {
      setUpazilas([]);
    }
  };

  const handleCreateChamber = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!districtId || !upazilaId) {
      setError('অনুগ্রহ করে জেলা ও উপজেলা / থানা নির্বাচন করুন।');
      return;
    }

    setSubmitting(true);

    try {
      await doctorChamberApi.create({
        chamber_type: chamberType,
        hospital_id: chamberType === 'hospital' ? Number(hospitalId) : null,
        diagnostic_id: chamberType === 'diagnostic' ? Number(diagnosticId) : null,
        name,
        district_id: Number(districtId),
        upazila_id: Number(upazilaId),
        address,
        contact_phone: contactPhone,
        serial_phone: serialPhone || null,
        new_patient_fee: Number(newFee),
        old_patient_fee: Number(oldFee),
        max_capacity: Number(capacity),
        slot_duration_mins: Number(slotDuration),
        status: 'active',
      });

      setShowModal(false);
      setName('');
      setAddress('');
      setContactPhone('');
      loadChambers();
    } catch (err: any) {
      console.error('Create chamber error:', err);
      const errors = err.response?.data?.errors;
      if (errors) {
        setError(Object.values(errors).flat()[0] as string);
      } else {
        setError(err.response?.data?.message || 'চেম্বার তৈরি করতে ব্যর্থ হয়েছে।');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">চেম্বার ব্যবস্থাপনা</h1>
          <p className="mb-0 text-sm text-slate-500">আপনার পরিচালিত সকল হাসপাতাল, ডায়াগনস্টিক ও ব্যক্তিগত চেম্বার তালিকা</p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary"
        >
          <i className="bi bi-plus-circle-fill"></i>
          <span>নতুন চেম্বার যুক্ত করুন</span>
        </button>
      </div>

      {/* Chambers Grid */}
      {loading ? (
        <CardGridSkeleton count={4} />
      ) : chambers.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {chambers.map((chamber) => (
            <div key={chamber.id}>
              <div className="card-tl flex h-full flex-col justify-between p-4">
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <span className="badge-slate mb-1">
                        {chamber.chamber_type === 'hospital' && 'হাসপাতাল চেম্বার'}
                        {chamber.chamber_type === 'diagnostic' && 'ডায়াগনস্টিক সেন্টার'}
                        {chamber.chamber_type === 'individual' && 'ব্যক্তিগত ক্লিনিক'}
                      </span>
                      <h5 className="mb-0 text-xl font-bold text-slate-900">{chamber.name}</h5>
                    </div>

                    <span
                      className={`badge rounded-full ${
                        chamber.status === 'active'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-500 text-white'
                      }`}
                    >
                      {chamber.status === 'active' ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </div>

                  <p className="mb-4 text-sm text-slate-500">
                    <i className="bi bi-geo-alt-fill mr-1 text-red-600"></i>
                    {chamber.address}, {chamber.upazila?.name}, {chamber.district?.name}
                  </p>

                  <div className="mb-4 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm sm:grid-cols-2">
                    <div>
                      <span className="block text-xs text-slate-500">নতুন রোগী ফি:</span>
                      <strong className="text-slate-900">৳ {chamber.new_patient_fee}</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">পুরাতন রোগী ফি:</span>
                      <strong className="text-slate-900">৳ {chamber.old_patient_fee}</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">দৈনিক ধারণক্ষমতা:</span>
                      <strong className="text-slate-900">{chamber.max_capacity} জন</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">হটলাইন:</span>
                      <strong className="text-slate-900">{chamber.contact_phone}</strong>
                    </div>
                  </div>

                  {/* Schedules mini list */}
                  <div className="mb-4">
                    <span className="mb-1 block text-sm font-semibold text-slate-500">সাপ্তাহিক ভিজিটিং শিডিউল:</span>
                    {chamber.schedules && chamber.schedules.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {chamber.schedules.map((s: any) => (
                          <span key={s.id} className="badge border border-slate-200 bg-white text-slate-900">
                            {s.day_of_week.toUpperCase().slice(0, 3)}: {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-sm text-red-600">কোনো শিডিউল সংরক্ষিত নেই</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
                  <Link
                    href={`/doctor/queue?chamber=${chamber.id}`}
                    className="btn-sm btn-primary rounded-full px-3"
                  >
                    <i className="bi bi-broadcast mr-1"></i>লাইভ কিউ
                  </Link>

                  <Link
                    href={`/doctor/chambers/${chamber.id}`}
                    className="btn-sm btn-outline rounded-full px-3"
                  >
                    <i className="bi bi-pencil-square mr-1"></i>শিডিউল ও এডিট
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-tl p-12 text-center text-slate-500">
          <i className="bi bi-hospital mb-4 block text-4xl text-slate-500 opacity-50"></i>
          <h5 className="text-xl font-bold text-slate-900">কোনো চেম্বার পাওয়া যায়নি</h5>
          <p className="mb-6 text-sm">আপনার পরামর্শ প্রদানের জন্য প্রথম চেম্বারটি যুক্ত করুন।</p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            + প্রথম চেম্বার যোগ করুন
          </button>
        </div>
      )}

      {/* CREATE CHAMBER MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="lg">
        <ModalCloseButton onClose={() => setShowModal(false)} />
        <div className="border-b border-slate-100 px-5 pb-3 pt-4">
          <h5 className="text-xl font-bold text-slate-900">নতুন চেম্বার যুক্ত করুন</h5>
        </div>

        <form onSubmit={handleCreateChamber}>
          <div className="space-y-4 p-5">
            {error && (
              <div className="alert-danger px-3 py-2 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="label-tl">চেম্বারের ধরন *</label>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
                {[
                  { val: 'individual', label: 'ব্যক্তিগত ক্লিনিক / চেম্বার' },
                  { val: 'hospital', label: 'হাসপাতাল ভিত্তিক চেম্বার' },
                  { val: 'diagnostic', label: 'ডায়াগনস্টিক সেন্টার চেম্বার' },
                ].map((t) => (
                  <div key={t.val} className="flex items-center gap-2">
                    <input
                      className="h-4 w-4 accent-emerald-600"
                      type="radio"
                      name="chamberTypeRadio"
                      id={`type_${t.val}`}
                      checked={chamberType === t.val}
                      onChange={() => setChamberType(t.val as any)}
                    />
                    <label className="text-sm font-semibold text-slate-700" htmlFor={`type_${t.val}`}>
                      {t.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {chamberType === 'hospital' && (
              <div>
                <label className="label-tl">সংযুক্ত হাসপাতাল নির্বাচন *</label>
                <select
                  className="select-tl"
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                  required
                >
                  <option value="">হাসপাতাল সিলেক্ট করুন...</option>
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.district?.name})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {chamberType === 'diagnostic' && (
              <div>
                <label className="label-tl">সংযুক্ত ডায়াগনস্টিক সেন্টার নির্বাচন *</label>
                <select
                  className="select-tl"
                  value={diagnosticId}
                  onChange={(e) => setDiagnosticId(e.target.value)}
                  required
                >
                  <option value="">ডায়াগনস্টিক সিলেক্ট করুন...</option>
                  {diagnostics.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.district?.name})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="label-tl">চেম্বারের নাম *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="যেমন: ধানমন্ডি ল্যাব এইড চেম্বার"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl">জেলা *</label>
                <SearchableSelect
                  options={districts.map((d) => ({
                    value: d.id,
                    label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                  }))}
                  value={districtId}
                  onChange={handleDistrictChange}
                  placeholder="জেলা নির্বাচন করুন..."
                  searchPlaceholder="জেলা সার্চ করুন..."
                />
              </div>

              <div>
                <label className="label-tl">উপজেলা / থানা *</label>
                <SearchableSelect
                  options={upazilas.map((u) => ({
                    value: u.id,
                    label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                  }))}
                  value={upazilaId}
                  onChange={(val) => setUpazilaId(val)}
                  disabled={!districtId}
                  placeholder="উপজেলা নির্বাচন করুন..."
                  searchPlaceholder="উপজেলা সার্চ করুন..."
                />
              </div>
            </div>

            <div>
              <label className="label-tl">পূর্ণ ঠিকানা *</label>
              <input
                type="text"
                className="input-tl"
                placeholder="বাড়ি নং, রোড নং, এলাকা..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tl">যোগাযোগের ফোন নম্বর *</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="01xxxxxxxxx"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-tl">সিরিয়াল হটলাইন (ঐচ্ছিক)</label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="01xxxxxxxxx"
                  value={serialPhone}
                  onChange={(e) => setSerialPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div>
                <label className="label-tl">নতুন রোগী ফি (৳) *</label>
                <input
                  type="number"
                  min="0"
                  className="input-tl"
                  value={newFee}
                  onChange={(e) => setNewFee(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-tl">পুরাতন রোগী ফি (৳) *</label>
                <input
                  type="number"
                  min="0"
                  className="input-tl"
                  value={oldFee}
                  onChange={(e) => setOldFee(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-tl">দৈনিক ধারণক্ষমতা *</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  className="input-tl"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="label-tl">স্লট সময় (মিনিট) *</label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  className="input-tl"
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(e.target.value)}
                  required
                />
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
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="spinner h-4 w-4" role="status"></span>
                  তৈরি হচ্ছে...
                </span>
              ) : (
                'চেম্বার সংরক্ষণ করুন'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
