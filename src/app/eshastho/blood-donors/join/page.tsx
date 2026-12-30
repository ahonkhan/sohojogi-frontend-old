"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { useRouter } from 'next/navigation';
import { locationApi, apiClient } from '@/lib/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function JoinBloodDonorPage() {
  const router = useRouter();

  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    blood_group: 'A+',
    district_id: '',
    upazila_id: '',
    phone: '',
    email: '',
    last_donation_date: '',
    agree: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadDistricts();
  }, []);

  const loadDistricts = async () => {
    try {
      setLoadingLocations(true);
      const data = await locationApi.getDistricts();
      setDistricts(data || []);
      if (data && data.length > 0) {
        setFormData((prev) => ({ ...prev, district_id: String(data[0].id) }));
        loadUpazilas(data[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingLocations(false);
    }
  };

  const loadUpazilas = async (districtId: number | string) => {
    try {
      const data = await locationApi.getUpazilas(Number(districtId));
      setUpazilas(data || []);
      if (data && data.length > 0) {
        setFormData((prev) => ({ ...prev, upazila_id: String(data[0].id) }));
      } else {
        setFormData((prev) => ({ ...prev, upazila_id: '' }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDistrictChange = (dId: string) => {
    setFormData((prev) => ({ ...prev, district_id: dId }));
    loadUpazilas(dId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPhone = formData.phone.trim().replace(/^(?:\+88|88)/, '');
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setError('Please enter a valid 11-digit mobile number (e.g., 01712345678).');
      return;
    }

    if (!formData.district_id || !formData.upazila_id) {
      setError('Please select your district and upazila.');
      return;
    }

    setSubmitting(true);

    try {
      await apiClient.post('/blood-donors/register', {
        full_name: formData.full_name.trim(),
        blood_group: formData.blood_group,
        district_id: Number(formData.district_id),
        upazila_id: Number(formData.upazila_id),
        phone: cleanPhone,
        email: formData.email.trim() || undefined,
        last_donation_date: formData.last_donation_date || undefined,
      });

      setSuccess(true);
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || 'Registration could not be completed. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12">
      <div className="page-container">
        <div className="mx-auto w-full max-w-3xl">
          {/* Header */}
          <div className="mb-6 text-center">
            <Link href="/eshastho/blood-donors" className="mb-2 inline-flex flex-col items-center no-underline">
              <div className="mb-2 inline-flex h-[60px] w-[60px] items-center justify-center rounded-full bg-red-50 p-3 text-red-600 shadow-2xs">
                <span className="material-symbols-rounded text-[32px]">
                  bloodtype
                </span>
              </div>
              <span className="badge-red border border-red-200 font-semibold">
                Volunteer Blood Donor Network
              </span>
            </Link>
            <h1 className="mt-2 mb-1 text-2xl font-bold text-slate-900">Join as a Blood Donor</h1>
            <p className="mb-0 text-sm text-slate-500">
              One bag of your blood can save a life. Join our verified blood donor network today.
            </p>
          </div>

          {/* Registration Card */}
          <div className="card-tl !border-0 p-4 sm:p-6 md:p-12">
            {success ? (
              <div className="py-4 text-center">
                <span className="material-symbols-rounded mb-4 text-[64px] text-emerald-600">
                  volunteer_activism
                </span>
                <h4 className="mb-2 text-xl font-bold text-slate-900">Congratulations &amp; Thank You!</h4>
                <p className="mb-6 text-sm text-slate-500">
                  Your information has been successfully added as a volunteer blood donor. Patients in urgent need of blood can now contact you.
                </p>
                <div className="flex flex-col justify-center gap-2 sm:flex-row">
                  <Link
                    href="/eshastho/blood-donors"
                    className="btn-danger rounded-full px-6 py-2 font-bold text-white shadow-sm"
                  >
                    View Donor List
                  </Link>
                  <Link href="/" className="btn-outline rounded-full px-6 py-2">
                    Home Page
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div className="alert-danger mb-4 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm">
                    <span className="material-symbols-rounded text-[20px] text-red-600">
                      error
                    </span>
                    <div>{error}</div>
                  </div>
                )}

                {/* Name */}
                <div className="mb-3">
                  <label className="label-tl text-sm font-semibold text-slate-900">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    className="input-tl"
                    placeholder="e.g., Md. Rashedul Islam"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    required
                  />
                </div>

                {/* Blood Group */}
                <div className="mb-3">
                  <label className="label-tl text-sm font-semibold text-slate-900">
                    Blood Group <span className="text-red-600">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BLOOD_GROUPS.map((bg) => (
                      <button
                        type="button"
                        key={bg}
                        onClick={() => setFormData({ ...formData, blood_group: bg })}
                        className={`btn rounded-xl px-3 py-2 font-bold transition-all duration-200 ${
                          formData.blood_group === bg
                            ? 'btn-danger shadow-sm'
                            : 'btn-outline-danger'
                        }`}
                        style={{ minWidth: '54px' }}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                {/* District & Upazila */}
                <div className="mb-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-tl text-sm font-semibold text-slate-900">
                      District <span className="text-red-600">*</span>
                    </label>
                    <SearchableSelect
                      options={districts.map((d) => ({
                        value: d.id,
                        label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                      }))}
                      value={formData.district_id}
                      onChange={handleDistrictChange}
                      disabled={loadingLocations}
                      placeholder="Select district..."
                      searchPlaceholder="Search district..."
                    />
                  </div>

                  <div>
                    <label className="label-tl text-sm font-semibold text-slate-900">
                      Upazila / Thana <span className="text-red-600">*</span>
                    </label>
                    <SearchableSelect
                      options={upazilas.map((u) => ({
                        value: u.id,
                        label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                      }))}
                      value={formData.upazila_id}
                      onChange={(val) => setFormData({ ...formData, upazila_id: val })}
                      disabled={!formData.district_id}
                      placeholder="Select upazila..."
                      searchPlaceholder="Search upazila..."
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="mb-3">
                  <label className="label-tl text-sm font-semibold text-slate-900">
                    Mobile Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    className="input-tl"
                    placeholder="017xxxxxxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                  <div className="text-xs text-slate-500">
                    Patients will contact this number during blood emergencies
                  </div>
                </div>

                {/* Optional Email */}
                <div className="mb-3">
                  <label className="label-tl text-sm font-semibold text-slate-900">
                    Email <span className="text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    className="input-tl"
                    placeholder="donor@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                {/* Last Donation Date */}
                <div className="mb-4">
                  <label className="label-tl text-sm font-semibold text-slate-900">
                    Last Donation Date <span className="text-slate-500">(if donated before)</span>
                  </label>
                  <input
                    type="date"
                    className="input-tl"
                    value={formData.last_donation_date}
                    onChange={(e) => setFormData({ ...formData, last_donation_date: e.target.value })}
                  />
                </div>

                {/* Agreement */}
                <div className="mb-4">
                  <label className="flex cursor-pointer items-start gap-2" htmlFor="donorAgree">
                    <input
                      className="mt-1 h-4 w-4 accent-emerald-600"
                      type="checkbox"
                      id="donorAgree"
                      checked={formData.agree}
                      onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                      required
                    />
                    <span className="text-sm text-slate-500">
                      I pledge to donate blood voluntarily and free of charge to help patients in need
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-danger btn-lg w-full rounded-full py-2.5 font-bold shadow-sm"
                >
                  {submitting ? (
                    <>
                      <span className="spinner h-4 w-4" role="status" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <span>Register as Blood Donor</span>
                      <span className="material-symbols-rounded text-[20px]">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link href="/eshastho/blood-donors" className="text-sm text-slate-500 no-underline">
              ← Back to Blood Donor List
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
