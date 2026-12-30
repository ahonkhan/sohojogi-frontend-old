"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { userDashboardApi } from '@/lib/api';

export default function UserDashboardPage() {
  const router = useRouter();
  const { user, loaded, fetchUser, logout, setUser } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'diagnostics' | 'services' | 'card' | 'settings'>('overview');
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Settings State
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', email: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('sohojogi_token') : null;
    if (!token && loaded && !user) {
      router.push('/auth/login?redirect=/dashboard');
      return;
    }

    if (token) {
      loadDashboard();
    }
  }, [loaded, user, router]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userDashboardApi.getOverview();
      setDashboardData(data);
      if (data.user) {
        setProfileForm({
          name: data.user.name || '',
          phone: data.user.phone || '',
          email: data.user.email || '',
        });
      }
    } catch (err: any) {
      console.error('Failed to load dashboard:', err);
      if (err.response?.status === 401) {
        logout();
        router.push('/auth/login?redirect=/dashboard');
        return;
      }
      setError('Failed to load dashboard data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      const updatedUser = await userDashboardApi.updateProfile(profileForm);
      setUser(updatedUser);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      setProfileMsg({ type: 'error', text: msg });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.password !== passwordForm.password_confirmation) {
      setPasswordMsg({ type: 'error', text: 'The two new passwords do not match.' });
      return;
    }
    setPasswordLoading(true);
    setPasswordMsg(null);
    try {
      await userDashboardApi.updatePassword(passwordForm);
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setPasswordForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to change password.';
      setPasswordMsg({ type: 'error', text: msg });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      await logout();
      router.push('/auth/login');
    }
  };

  const currentUser = dashboardData?.user || user;
  const stats = dashboardData?.stats || {
    appointments_count: 0,
    diagnostic_count: 0,
    cctv_count: 0,
    has_health_card: false,
  };

  return (
    <div className="min-h-screen bg-slate-100 py-6 md:py-12">
      <div className="page-container">
        {/* Top Header Card */}
        <div className="card-tl mb-4 overflow-hidden rounded-2xl border-0">
          <div
            className="relative p-4 text-white md:p-12"
            style={{
              background: 'linear-gradient(135deg, #14532D 0%, #15803D 60%, #166534 100%)',
            }}
          >
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                    <span className="material-symbols-rounded" style={{ fontSize: '36px', color: '#14532D' }}>
                      person
                    </span>
                  </div>
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h1 className="text-xl font-bold text-white">
                        {currentUser?.name || 'Valued Citizen'}
                      </h1>
                      <span className="badge rounded-full bg-white px-2 py-0.5 font-semibold text-emerald-700" style={{ fontSize: '0.75rem' }}>
                        Digital Citizen
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-white/50">
                      {currentUser?.phone && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>
                            call
                          </span>
                          {currentUser.phone}
                        </span>
                      )}
                      {currentUser?.email && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>
                            mail
                          </span>
                          {currentUser.email}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>
                          tag
                        </span>
                        ID: #{currentUser?.id ? `SHJ-${String(currentUser.id).padStart(5, '0')}` : 'SHJ-USER'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-1 md:text-right">
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/70 px-3 py-1.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-white/10"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                      settings
                    </span>
                    Profile Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-red-600 shadow-2xs transition hover:bg-slate-100"
                    style={{ fontSize: '0.85rem' }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                      logout
                    </span>
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Shortcuts Bar */}
          <div className="border-t border-slate-200 bg-white px-4 py-2.5">
            <div className="flex items-center gap-2 overflow-x-auto py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <span className="mr-2 shrink-0 text-sm font-semibold text-slate-500">Quick Services:</span>
              <Link
                href="/eshastho/doctors"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-900 transition hover:bg-slate-200"
                style={{ fontSize: '0.82rem' }}
              >
                <span className="material-symbols-rounded text-emerald-700" style={{ fontSize: '16px' }}>
                  stethoscope
                </span>
                Find Doctors
              </Link>
              <Link
                href="/eshastho/diagnostic-centers"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-900 transition hover:bg-slate-200"
                style={{ fontSize: '0.82rem' }}
              >
                <span className="material-symbols-rounded text-cyan-600" style={{ fontSize: '16px' }}>
                  biotech
                </span>
                Lab Test Booking
              </Link>
              <Link
                href="/eshastho/health-card"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-900 transition hover:bg-slate-200"
                style={{ fontSize: '0.82rem' }}
              >
                <span className="material-symbols-rounded text-amber-500" style={{ fontSize: '16px' }}>
                  credit_card
                </span>
                VIP Health Card
              </Link>
              <Link
                href="/eshastho/blood-donors"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-900 transition hover:bg-slate-200"
                style={{ fontSize: '0.82rem' }}
              >
                <span className="material-symbols-rounded text-red-600" style={{ fontSize: '16px' }}>
                  bloodtype
                </span>
                Blood Donor Network
              </Link>
              <Link
                href="/eshurokkha/cctv-packages"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-semibold text-slate-900 transition hover:bg-slate-200"
                style={{ fontSize: '0.82rem' }}
              >
                <span className="material-symbols-rounded text-slate-500" style={{ fontSize: '16px' }}>
                  videocam
                </span>
                CCTV Packages
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div>
            <div
              className={`card-tl h-full cursor-pointer rounded-2xl border-0 p-3 ${
                activeTab === 'appointments' ? '!border-2 !border-emerald-600' : ''
              }`}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setActiveTab('appointments')}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500">Doctor Serials</span>
                <div
                  className="flex items-center justify-center rounded-xl p-2"
                  style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>
                    calendar_month
                  </span>
                </div>
              </div>
              <h3 className="mb-1 text-xl font-bold text-slate-900">{stats.appointments_count || 0}</h3>
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <span className="material-symbols-rounded text-emerald-600" style={{ fontSize: '14px' }}>
                  check_circle
                </span>
                View booking history
              </span>
            </div>
          </div>

          <div>
            <div
              className={`card-tl h-full cursor-pointer rounded-2xl border-0 p-3 ${
                activeTab === 'diagnostics' ? '!border-2 !border-blue-600' : ''
              }`}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setActiveTab('diagnostics')}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500">Lab Test Bookings</span>
                <div
                  className="flex items-center justify-center rounded-xl p-2"
                  style={{ backgroundColor: '#E0F2FE', color: '#0369A1' }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>
                    biotech
                  </span>
                </div>
              </div>
              <h3 className="mb-1 text-xl font-bold text-slate-900">{stats.diagnostic_count || 0}</h3>
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <span className="material-symbols-rounded text-cyan-600" style={{ fontSize: '14px' }}>
                  science
                </span>
                Home collection
              </span>
            </div>
          </div>

          <div>
            <div
              className={`card-tl h-full cursor-pointer rounded-2xl border-0 p-3 ${
                activeTab === 'card' ? '!border-2 !border-amber-500' : ''
              }`}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setActiveTab('card')}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500">VIP Health Card</span>
                <div
                  className="flex items-center justify-center rounded-xl p-2"
                  style={{ backgroundColor: '#FEF3C7', color: '#B45309' }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>
                    credit_card
                  </span>
                </div>
              </div>
              <h3 className="mb-1 text-xl font-bold text-slate-900">
                {stats.has_health_card ? (
                  <span className="badge rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">Active</span>
                ) : stats.health_card_status === 'pending' ? (
                  <span className="badge rounded-full bg-amber-100 px-2 py-1 text-amber-700">Pending</span>
                ) : (
                  <span className="badge rounded-full bg-slate-100 px-2 py-1 text-slate-600">Not Applied</span>
                )}
              </h3>
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <span className="material-symbols-rounded text-amber-500" style={{ fontSize: '14px' }}>
                  verified
                </span>
                Up to 35% off
              </span>
            </div>
          </div>

          <div>
            <div
              className={`card-tl h-full cursor-pointer rounded-2xl border-0 p-3 ${
                activeTab === 'services' ? '!border-2 !border-slate-500' : ''
              }`}
              style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              onClick={() => setActiveTab('services')}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-500">Security & Others</span>
                <div
                  className="flex items-center justify-center rounded-xl p-2"
                  style={{ backgroundColor: '#F1F5F9', color: '#475569' }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>
                    hub
                  </span>
                </div>
              </div>
              <h3 className="mb-1 text-xl font-bold text-slate-900">
                {(stats.cctv_count || 0) + (stats.car_count || 0) + (stats.tuition_count || 0)}
              </h3>
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>
                  shield
                </span>
                CCTV & other services
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Navigation Bar */}
        <div className="card-tl mb-4 rounded-2xl border-0">
          <div className="rounded-t-2xl border-b border-slate-200 bg-white p-2 md:p-3">
            <ul className="m-0 flex list-none flex-wrap gap-1 p-0 md:gap-2" role="tablist">
              <li className="shrink-0">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'overview' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'overview' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('overview')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    dashboard
                  </span>
                  Overview
                </button>
              </li>
              <li className="shrink-0">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'appointments' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'appointments' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('appointments')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    stethoscope
                  </span>
                  Doctor Appointments
                  {stats.appointments_count > 0 && (
                    <span className="badge ml-1 rounded-full bg-white px-1.5 py-0.5 text-slate-900">{stats.appointments_count}</span>
                  )}
                </button>
              </li>
              <li className="shrink-0">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'diagnostics' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'diagnostics' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('diagnostics')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    biotech
                  </span>
                  Diagnostic Tests
                </button>
              </li>
              <li className="shrink-0">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'card' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'card' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('card')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    credit_card
                  </span>
                  Health Card
                </button>
              </li>
              <li className="shrink-0">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'services' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'services' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('services')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    home_repair_service
                  </span>
                  Other Services
                </button>
              </li>
              <li className="shrink-0 md:ms-auto">
                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold transition ${
                    activeTab === 'settings' ? 'text-white' : 'text-slate-900 hover:bg-slate-100'
                  }`}
                  style={{
                    backgroundColor: activeTab === 'settings' ? '#14532D' : 'transparent',
                    fontSize: '0.88rem',
                  }}
                  onClick={() => setActiveTab('settings')}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                    tune
                  </span>
                  Profile & Settings
                </button>
              </li>
            </ul>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="py-12 text-center">
                <span className="spinner text-emerald-600" role="status" />
                <p className="mt-2 text-sm text-slate-500">Loading your information...</p>
              </div>
            ) : error ? (
              <div className="alert-danger flex flex-col items-center justify-between gap-3 rounded-xl px-4 py-3 sm:flex-row sm:px-6">
                <span>{error}</span>
                <button onClick={loadDashboard} className="btn btn-outline-danger shrink-0 rounded-full">
                  Try Again
                </button>
              </div>
            ) : (
              <>
                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div>
                    {/* Recent Appointments Block */}
                    <div className="mb-4">
                      <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <h5 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                          <span className="material-symbols-rounded text-emerald-600" style={{ fontSize: '22px' }}>
                            calendar_month
                          </span>
                          Recent Doctor Appointments
                        </h5>
                        <Link
                          href="/eshastho/doctors"
                          className="inline-flex items-center rounded-full px-3 py-1.5 font-semibold text-white shadow-2xs transition hover:opacity-90"
                          style={{ backgroundColor: '#14532D', fontSize: '0.82rem' }}
                        >
                          + Book New Serial
                        </Link>
                      </div>

                      {dashboardData?.recent_appointments && dashboardData.recent_appointments.length > 0 ? (
                        <div className="table-wrap">
                          <table className="table-tl">
                            <thead>
                              <tr>
                                <th>Serial No.</th>
                                <th>Date</th>
                                <th>Doctor Name</th>
                                <th>Chamber</th>
                                <th>Patient Name</th>
                                <th>Fee</th>
                                <th>Payment</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody className="text-sm">
                              {dashboardData.recent_appointments.map((app: any) => (
                                <tr key={app.id}>
                                  <td className="font-bold text-emerald-700">#{app.serial_number || 'N/A'}</td>
                                  <td>
                                    {app.appointment_date
                                      ? new Date(app.appointment_date).toLocaleDateString('en-US', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                        })
                                      : '-'}
                                  </td>
                                  <td className="font-semibold text-slate-900">
                                    {app.doctor?.name || 'Doctor'}
                                  </td>
                                  <td>{app.chamber?.name || '-'}</td>
                                  <td>{app.patient_name}</td>
                                  <td>৳{Number(app.consultation_fee || 0).toLocaleString()}</td>
                                  <td>
                                    <span
                                      className={`badge rounded-full px-2 py-1 ${
                                        app.payment_status === 'paid'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-amber-100 text-amber-700'
                                      }`}
                                    >
                                      {app.payment_status === 'paid' ? 'Paid' : 'Due'}
                                    </span>
                                  </td>
                                  <td>
                                    <span
                                      className={`badge rounded-full px-2 py-1 ${
                                        app.queue_status === 'completed'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : app.queue_status === 'in_progress'
                                          ? 'bg-blue-100 text-blue-700'
                                          : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      {app.queue_status === 'completed'
                                        ? 'Completed'
                                        : app.queue_status === 'in_progress'
                                        ? 'In Progress'
                                        : 'Pending'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 text-center">
                          <span
                            className="material-symbols-rounded mb-2 block text-slate-500"
                            style={{ fontSize: '40px' }}
                          >
                            event_available
                          </span>
                          <h6 className="mb-1 font-bold text-slate-900">No previous appointments found</h6>
                          <p className="mx-auto mb-3 max-w-md text-sm text-slate-500">
                            Click the button below to book a serial with specialist doctors and track live queues.
                          </p>
                          <Link
                            href="/eshastho/doctors"
                            className="inline-flex items-center justify-center rounded-full px-4 py-2 font-bold text-white transition hover:opacity-90"
                            style={{ backgroundColor: '#14532D' }}
                          >
                            Find Doctor & Book Serial
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Diagnostic Lab Section */}
                    <div className="mb-4">
                      <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                        <h5 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                          <span className="material-symbols-rounded text-cyan-600" style={{ fontSize: '22px' }}>
                            biotech
                          </span>
                          Recent Diagnostic Test Bookings
                        </h5>
                        <Link
                          href="/eshastho/diagnostic-centers"
                          className="btn btn-sm btn-outline-success rounded-full px-3"
                          style={{ fontSize: '0.82rem' }}
                        >
                          + Book Test
                        </Link>
                      </div>

                      {dashboardData?.recent_diagnostic_bookings && dashboardData.recent_diagnostic_bookings.length > 0 ? (
                        <div className="table-wrap">
                          <table className="table-tl">
                            <thead>
                              <tr>
                                <th>Booking ID</th>
                                <th>Date & Time</th>
                                <th>Patient Name & Address</th>
                                <th>Total Price</th>
                                <th>Payment</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody className="text-sm">
                              {dashboardData.recent_diagnostic_bookings.map((booking: any) => (
                                <tr key={booking.id}>
                                  <td className="font-bold text-blue-700">{booking.booking_number}</td>
                                  <td>
                                    {booking.requested_date
                                      ? new Date(booking.requested_date).toLocaleDateString('en-US', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                        })
                                      : '-'}{' '}
                                    <small className="block text-slate-500">{booking.time_slot || ''}</small>
                                  </td>
                                  <td>
                                    <div className="font-semibold text-slate-900">{booking.name}</div>
                                    <small className="text-slate-500">{booking.address}</small>
                                  </td>
                                  <td className="font-bold">৳{Number(booking.grand_total || 0).toLocaleString()}</td>
                                  <td>
                                    <span
                                      className={`badge rounded-full px-2 py-1 ${
                                        booking.payment_status === 'paid'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-amber-100 text-amber-700'
                                      }`}
                                    >
                                      {booking.payment_status === 'paid' ? 'Paid' : 'Cash on Collection'}
                                    </span>
                                  </td>
                                  <td>
                                    <span className="badge rounded-full bg-cyan-100 px-2 py-1 text-cyan-700">
                                      {booking.status || 'Pending'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 text-center">
                          <span
                            className="material-symbols-rounded mb-2 block text-slate-500"
                            style={{ fontSize: '40px' }}
                          >
                            science
                          </span>
                          <h6 className="mb-1 font-bold text-slate-900">No lab test bookings yet</h6>
                          <p className="mx-auto mb-3 max-w-md text-sm text-slate-500">
                            Get blood samples collected from home by trusted labs or book an appointment at a diagnostic center.
                          </p>
                          <Link
                            href="/eshastho/diagnostic-centers"
                            className="btn btn-sm btn-outline-success rounded-full px-4 py-2 font-bold"
                          >
                            Lab Tests & Centers
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. APPOINTMENTS TAB */}
                {activeTab === 'appointments' && (
                  <div>
                    <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h5 className="mb-1 text-lg font-bold text-slate-900">All My Doctor Serials</h5>
                        <p className="text-sm text-slate-500">Your past and upcoming consultations</p>
                      </div>
                      <Link
                        href="/eshastho/doctors"
                        className="inline-flex items-center rounded-full px-3 py-1.5 font-bold text-white transition hover:opacity-90"
                        style={{ backgroundColor: '#14532D' }}
                      >
                        + New Appointment
                      </Link>
                    </div>

                    {dashboardData?.recent_appointments && dashboardData.recent_appointments.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {dashboardData.recent_appointments.map((app: any) => (
                          <div key={app.id}>
                            <div className="card-tl h-full rounded-2xl p-3 shadow-2xs">
                              <div className="mb-2 flex items-start justify-between">
                                <div>
                                  <span className="badge mb-2 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700">
                                    Serial: #{app.serial_number}
                                  </span>
                                  <h6 className="mb-0 font-bold text-slate-900">{app.doctor?.name || 'Doctor'}</h6>
                                  <small className="text-slate-500">{app.chamber?.name || 'Chamber'}</small>
                                </div>
                                <span
                                  className={`badge rounded-full px-2.5 py-1 ${
                                    app.queue_status === 'completed'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-blue-600 text-white'
                                  }`}
                                >
                                  {app.queue_status === 'completed' ? 'Completed' : 'Pending'}
                                </span>
                              </div>
                              <hr className="my-2 border-slate-200 opacity-25" />
                              <div className="flex justify-between text-sm text-slate-500">
                                <span>Date: {app.appointment_date || '-'}</span>
                                <span className="font-bold text-slate-900">Fee: ৳{app.consultation_fee || 0}</span>
                              </div>
                              <div className="mt-2 flex items-center justify-between pt-1">
                                <span className="text-sm text-slate-500">Patient: {app.patient_name}</span>
                                <Link
                                  href={`/live-waiting-room?chamber=${app.chamber_id}`}
                                  className="btn btn-sm btn-outline-success rounded-full px-2.5 py-0.5"
                                  style={{ fontSize: '0.75rem' }}
                                >
                                  View Live Queue
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-slate-500">
                        <span className="material-symbols-rounded mb-2" style={{ fontSize: '48px', opacity: 0.5 }}>
                          event_busy
                        </span>
                        <h6>No doctor serial records found</h6>
                        <Link href="/eshastho/doctors" className="btn btn-outline-success mt-2 rounded-full">
                          Find Doctors
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. DIAGNOSTICS TAB */}
                {activeTab === 'diagnostics' && (
                  <div>
                    <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h5 className="mb-1 text-lg font-bold text-slate-900">My Lab & Diagnostic Tests</h5>
                        <p className="text-sm text-slate-500">Home sample collection and report status</p>
                      </div>
                      <Link
                        href="/eshastho/diagnostic-centers"
                        className="inline-flex items-center rounded-full px-3 py-1.5 font-bold text-white transition hover:opacity-90"
                        style={{ backgroundColor: '#14532D' }}
                      >
                        + Book New Test
                      </Link>
                    </div>

                    {dashboardData?.recent_diagnostic_bookings && dashboardData.recent_diagnostic_bookings.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {dashboardData.recent_diagnostic_bookings.map((booking: any) => (
                          <div key={booking.id}>
                            <div className="card-tl h-full rounded-2xl p-3 shadow-2xs">
                              <div className="mb-2 flex items-start justify-between">
                                <div>
                                  <span className="badge mb-2 rounded-full bg-blue-100 px-2.5 py-1 text-blue-700">
                                    Booking: {booking.booking_number}
                                  </span>
                                  <h6 className="mb-0 font-bold text-slate-900">{booking.name}</h6>
                                  <small className="text-slate-500">{booking.address}</small>
                                </div>
                                <span className="badge rounded-full bg-cyan-100 px-2.5 py-1 text-cyan-700">
                                  {booking.status}
                                </span>
                              </div>
                              <hr className="my-2 border-slate-200 opacity-25" />
                              <div className="flex justify-between text-sm text-slate-500">
                                <span>Date: {booking.requested_date}</span>
                                <span className="font-bold text-slate-900">Total: ৳{booking.grand_total}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-slate-500">
                        <span className="material-symbols-rounded mb-2" style={{ fontSize: '48px', opacity: 0.5 }}>
                          biotech
                        </span>
                        <h6>No test booking records found</h6>
                        <Link href="/eshastho/diagnostic-centers" className="btn btn-outline-success mt-2 rounded-full">
                          View Diagnostic Centers
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. HEALTH CARD TAB */}
                {activeTab === 'card' && (
                  <div>
                    <h5 className="mb-3 text-lg font-bold text-slate-900">Sohojogi VIP Health Card</h5>
                    {dashboardData?.active_health_card ? (
                      <div
                        className="relative mb-4 overflow-hidden rounded-2xl p-4 text-white shadow-sm"
                        style={{
                          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                          border: '2px solid #F59E0B',
                        }}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <span className="badge rounded-full bg-amber-400 px-3 py-1 font-bold text-slate-900">
                            VIP HEALTH CARD
                          </span>
                          <span className="badge rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700">Active</span>
                        </div>
                        <h4 className="mb-3 text-2xl font-bold tracking-wider">
                          {dashboardData.active_health_card.card_number}
                        </h4>
                        <div className="flex items-end justify-between text-sm text-white/50">
                          <div>
                            <span className="block text-xs uppercase" style={{ fontSize: '0.7rem' }}>
                              Cardholder
                            </span>
                            <span className="font-bold text-white">{currentUser?.name}</span>
                          </div>
                          <div>
                            <span className="block text-xs uppercase" style={{ fontSize: '0.7rem' }}>
                              Expires On
                            </span>
                            <span className="text-white">{dashboardData.active_health_card.expires_at || '1 year'}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4 text-center md:p-12">
                        <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                          <span className="material-symbols-rounded" style={{ fontSize: '32px' }}>
                            credit_card
                          </span>
                        </div>
                        <h5 className="mb-2 text-lg font-bold text-slate-900">You don&apos;t have a Sohojogi Health Card yet</h5>
                        <p className="mx-auto mb-4 max-w-[480px] text-sm text-slate-500">
                          Enjoy up to 35% guaranteed cashless discount on doctor visits and all diagnostic tests at 100+ leading hospitals and labs nationwide with the Sohojogi VIP Card.
                        </p>
                        <Link
                          href="/eshastho/health-card"
                          className="btn btn-primary rounded-full px-4 py-2.5 font-bold shadow-sm"
                        >
                          Apply for Health Card
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. OTHER SERVICES TAB */}
                {activeTab === 'services' && (
                  <div>
                    <h5 className="mb-3 text-lg font-bold text-slate-900">My Security & Home Services</h5>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {/* CCTV */}
                      <div>
                        <div className="card-tl h-full rounded-2xl p-3 shadow-2xs">
                          <div className="mb-2 flex items-center justify-between">
                            <h6 className="flex items-center gap-1.5 mb-0 font-bold text-slate-900">
                              <span className="material-symbols-rounded text-blue-600" style={{ fontSize: '20px' }}>
                                videocam
                              </span>
                              CCTV Installation
                            </h6>
                            <Link href="/eshurokkha/cctv-packages" className="btn btn-sm btn-outline rounded-full px-2.5 py-0.5" style={{ fontSize: '0.75rem' }}>
                              + Book
                            </Link>
                          </div>
                          {dashboardData?.recent_cctv_orders && dashboardData.recent_cctv_orders.length > 0 ? (
                            <ul className="m-0 list-none p-0 text-sm">
                              {dashboardData.recent_cctv_orders.map((order: any) => (
                                <li className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0" key={order.id}>
                                  <div>
                                    <span className="block font-semibold text-slate-900">
                                      {order.package_title || 'Custom Package'}
                                    </span>
                                    <small className="text-slate-500">{order.premise_type || 'Home/Office'}</small>
                                  </div>
                                  <span className="badge rounded-lg border border-slate-200 bg-slate-100 text-slate-900">{order.status || 'Pending'}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="my-3 text-sm text-slate-500">No CCTV orders found.</p>
                          )}
                        </div>
                      </div>

                      {/* Car Rental */}
                      <div>
                        <div className="card-tl h-full rounded-2xl p-3 shadow-2xs">
                          <div className="mb-2 flex items-center justify-between">
                            <h6 className="flex items-center gap-1.5 mb-0 font-bold text-slate-900">
                              <span className="material-symbols-rounded text-emerald-600" style={{ fontSize: '20px' }}>
                                directions_car
                              </span>
                              Car Rental
                            </h6>
                            <Link href="/esheba/car-rental" className="btn btn-sm btn-outline-success rounded-full px-2.5 py-0.5" style={{ fontSize: '0.75rem' }}>
                              + Book
                            </Link>
                          </div>
                          {dashboardData?.recent_car_rentals && dashboardData.recent_car_rentals.length > 0 ? (
                            <ul className="m-0 list-none p-0 text-sm">
                              {dashboardData.recent_car_rentals.map((car: any) => (
                                <li className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0" key={car.id}>
                                  <div>
                                    <span className="block font-semibold text-slate-900">{car.car_name}</span>
                                    <small className="text-slate-500">{car.trip_type}</small>
                                  </div>
                                  <span className="badge rounded-lg border border-slate-200 bg-slate-100 text-slate-900">{car.status || 'Pending'}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="my-3 text-sm text-slate-500">No car rental orders found.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. SETTINGS TAB */}
                {activeTab === 'settings' && (
                  <div>
                    <h5 className="mb-4 text-lg font-bold text-slate-900">Profile Info & Security Settings</h5>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {/* Profile details */}
                      <div>
                        <div className="card-tl h-full rounded-2xl p-4 shadow-2xs">
                          <h6 className="mb-3 font-bold text-slate-900">Update Personal Information</h6>

                          {profileMsg && (
                            <div
                              className={`mb-3 rounded-xl px-3 py-2 text-sm ${
                                profileMsg.type === 'success' ? 'alert-success' : 'alert-danger'
                              }`}
                            >
                              {profileMsg.text}
                            </div>
                          )}

                          <form onSubmit={handleProfileSubmit}>
                            <div className="mb-4">
                              <label className="label-tl">Your Name</label>
                              <input
                                type="text"
                                className="input-tl"
                                value={profileForm.name}
                                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                required
                              />
                            </div>

                            <div className="mb-4">
                              <label className="label-tl">Mobile Number</label>
                              <input
                                type="tel"
                                className="input-tl"
                                value={profileForm.phone}
                                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                required
                              />
                            </div>

                            <div className="mb-6">
                              <label className="label-tl">Email Address</label>
                              <input
                                type="email"
                                className="input-tl"
                                value={profileForm.email}
                                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={profileLoading}
                              className="btn btn-primary w-full rounded-full px-4 py-2 font-bold"
                            >
                              {profileLoading ? 'Saving...' : 'Save Profile Changes'}
                            </button>
                          </form>
                        </div>
                      </div>

                      {/* Password change */}
                      <div>
                        <div className="card-tl h-full rounded-2xl p-4 shadow-2xs">
                          <h6 className="mb-3 font-bold text-slate-900">Change Password</h6>

                          {passwordMsg && (
                            <div
                              className={`mb-3 rounded-xl px-3 py-2 text-sm ${
                                passwordMsg.type === 'success' ? 'alert-success' : 'alert-danger'
                              }`}
                            >
                              {passwordMsg.text}
                            </div>
                          )}

                          <form onSubmit={handlePasswordSubmit}>
                            <div className="mb-4">
                              <label className="label-tl">Current Password</label>
                              <input
                                type="password"
                                className="input-tl"
                                placeholder="••••••••"
                                value={passwordForm.current_password}
                                onChange={(e) =>
                                  setPasswordForm({ ...passwordForm, current_password: e.target.value })
                                }
                                required
                              />
                            </div>

                            <div className="mb-4">
                              <label className="label-tl">New Password</label>
                              <input
                                type="password"
                                className="input-tl"
                                placeholder="At least 6 characters"
                                value={passwordForm.password}
                                onChange={(e) =>
                                  setPasswordForm({ ...passwordForm, password: e.target.value })
                                }
                                required
                              />
                            </div>

                            <div className="mb-6">
                              <label className="label-tl">
                                Confirm New Password
                              </label>
                              <input
                                type="password"
                                className="input-tl"
                                placeholder="Re-enter password"
                                value={passwordForm.password_confirmation}
                                onChange={(e) =>
                                  setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })
                                }
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={passwordLoading}
                              className="btn w-full rounded-full border border-slate-300 bg-white px-4 py-2 font-bold text-slate-800 transition hover:bg-slate-100"
                            >
                              {passwordLoading ? 'Changing...' : 'Change Password'}
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
