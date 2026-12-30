"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardStatsSkeleton, TableSkeleton } from '@/components/common/Skeleton';
import { doctorAuthApi } from '@/lib/api';

export default function DoctorDashboardPage() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        const data = await doctorAuthApi.getDashboard();
        setDashboardData(data);
      } catch (err: any) {
        console.error('Failed to load dashboard:', err);
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <DashboardStatsSkeleton />
        <div className="card-tl !border-0 p-4">
          <TableSkeleton rows={5} cols={6} />
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="alert-danger">
        {error || 'No data found. Please try again.'}
      </div>
    );
  }

  const { statistics, subscription, today_schedule, upcoming_appointments } = dashboardData;

  return (
    <div className="space-y-4">
      {/* Welcome Banner */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900 sm:text-2xl">Welcome, Doctor!</h1>
          <p className="mb-0 text-sm text-slate-500">Review today&apos;s patient list, chamber schedule, and appointments at a glance.</p>
        </div>

        {/* Subscription status pill */}
        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 p-2.5 text-right">
            <span className="block text-xs text-slate-500">Current Plan:</span>
            <strong className="text-emerald-600">{subscription.package_name}</strong>
            {subscription.days_remaining !== null && (
              <span className="badge-amber ml-2">
                {subscription.days_remaining} days left
              </span>
            )}
          </div>
          {subscription.package_name !== 'Premium' && (
            <Link href="/doctor/subscription" className="btn btn-sm btn-outline font-semibold">
              Upgrade
            </Link>
          )}
        </div>
      </div>

      {/* Statistics Cards Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="card-tl h-full border-l-4 border-l-emerald-600 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-sm font-semibold text-slate-500">Today&apos;s Patients</span>
              <span className="block text-2xl font-bold text-slate-900">{statistics.today_appointments}</span>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <i className="bi bi-calendar-event text-xl"></i>
            </div>
          </div>
          <span className="mt-2 block text-xs text-slate-500">Booked for today</span>
        </div>

        <div className="card-tl h-full border-l-4 border-l-amber-400 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-sm font-semibold text-slate-500">Waiting Patients</span>
              <span className="block text-2xl font-bold text-amber-700">{statistics.waiting_patients}</span>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500">
              <i className="bi bi-hourglass-split text-xl"></i>
            </div>
          </div>
          <span className="mt-2 block text-xs text-slate-500">Currently in queue</span>
        </div>

        <div className="card-tl h-full border-l-4 border-l-blue-600 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-sm font-semibold text-slate-500">Completed</span>
              <span className="block text-2xl font-bold text-blue-600">{statistics.completed_appointments}</span>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <i className="bi bi-check2-circle text-xl"></i>
            </div>
          </div>
          <span className="mt-2 block text-xs text-slate-500">Consultations completed</span>
        </div>

        <div className="card-tl h-full border-l-4 border-l-cyan-500 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-sm font-semibold text-slate-500">Active Chambers</span>
              <span className="block text-2xl font-bold text-cyan-700">{statistics.active_chambers}</span>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-50 text-cyan-600">
              <i className="bi bi-hospital text-xl"></i>
            </div>
          </div>
          <span className="mt-2 block text-xs text-slate-500">Total active chambers</span>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="card-tl mb-6 p-4">
        <h6 className="mb-4 text-base font-bold text-slate-900">Quick Actions</h6>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <Link
            href="/doctor/queue"
            className="btn h-auto w-full justify-start gap-4 rounded-xl bg-brand p-4 text-left text-white hover:bg-brand-deep"
          >
            <i className="bi bi-broadcast text-2xl"></i>
            <span>
              <span className="block text-sm font-bold">Live Queue</span>
              <span className="block text-xs opacity-75">Call next patient</span>
            </span>
          </Link>

          <Link
            href="/doctor/appointments?action=new-offline"
            className="btn h-auto w-full justify-start gap-4 rounded-xl border border-slate-200 bg-slate-100 p-4 text-left text-slate-900 hover:border-brand hover:text-slate-900 hover:bg-slate-200"
          >
            <i className="bi bi-person-plus-fill text-2xl text-emerald-600"></i>
            <span>
              <span className="block text-sm font-bold">Walk-in Serial</span>
              <span className="block text-xs text-slate-500">Counter patient</span>
            </span>
          </Link>

          <Link
            href="/doctor/prescriptions/create"
            className="btn h-auto w-full justify-start gap-4 rounded-xl border border-slate-200 bg-slate-100 p-4 text-left text-slate-900 hover:border-brand hover:text-slate-900 hover:bg-slate-200"
          >
            <i className="bi bi-file-earmark-medical text-2xl text-blue-600"></i>
            <span>
              <span className="block text-sm font-bold">Prescription</span>
              <span className="block text-xs text-slate-500">Digital Rx</span>
            </span>
          </Link>

          <Link
            href="/doctor/chambers"
            className="btn h-auto w-full justify-start gap-4 rounded-xl border border-slate-200 bg-slate-100 p-4 text-left text-slate-900 hover:border-brand hover:text-slate-900 hover:bg-slate-200"
          >
            <i className="bi bi-calendar-plus text-2xl text-amber-700"></i>
            <span>
              <span className="block text-sm font-bold">Chamber Schedule</span>
              <span className="block text-xs text-slate-500">Schedules & holidays</span>
            </span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Schedule Card */}
        <div className="lg:col-span-5">
          <div className="card-tl h-full p-4">
            <div className="mb-4 flex items-center justify-between">
              <h6 className="mb-0 text-base font-bold text-slate-900">Today&apos;s Chamber Schedule</h6>
              <Link href="/doctor/schedules" className="text-sm text-brand hover:underline">
                All Schedules &rarr;
              </Link>
            </div>

            {today_schedule && today_schedule.length > 0 ? (
              <div className="space-y-3">
                {today_schedule.map((chamber: any) => (
                  <div key={chamber.id} className="mb-2 rounded-xl border border-slate-200 bg-slate-100 p-3 last:mb-0">
                    <div className="mb-1 flex items-start justify-between">
                      <strong className="text-sm text-slate-900">{chamber.name}</strong>
                      <span className="badge-green">Active Today</span>
                    </div>
                    <span className="mb-2 block text-[0.8rem] text-slate-500">
                      <i className="bi bi-geo-alt mr-1"></i>
                      {chamber.address}
                    </span>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                      <span className="text-sm text-slate-500">Fee: ৳ {chamber.new_patient_fee}</span>
                      <Link
                        href={`/doctor/queue?chamber=${chamber.id}`}
                        className="btn-sm btn-outline-success rounded-full px-3 py-1"
                      >
                        Start Queue
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500">
                <i className="bi bi-calendar-x mb-2 block text-3xl text-slate-500 opacity-50"></i>
                <p className="mb-0 text-sm">No regular chamber schedule for today.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Appointments Table */}
        <div className="lg:col-span-7">
          <div className="card-tl h-full p-4">
            <div className="mb-4 flex items-center justify-between">
              <h6 className="mb-0 text-base font-bold text-slate-900">Upcoming Appointments</h6>
              <Link href="/doctor/appointments" className="text-sm text-brand hover:underline">
                View All &rarr;
              </Link>
            </div>

            {upcoming_appointments && upcoming_appointments.length > 0 ? (
              <div className="table-wrap">
                <table className="table-tl text-[0.85rem]">
                  <thead>
                    <tr>
                      <th>Serial</th>
                      <th>Patient Name</th>
                      <th>Chamber</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming_appointments.map((apt: any) => (
                      <tr key={apt.id}>
                        <td>
                          <span className="badge border border-slate-200 bg-slate-100 font-mono text-slate-900">
                            #{String(apt.serial_number).padStart(3, '0')}
                          </span>
                        </td>
                        <td>
                          <strong className="block text-slate-900">{apt.patient_name}</strong>
                          <span className="text-xs text-slate-500">{apt.patient_phone}</span>
                        </td>
                        <td className="max-w-[140px] truncate" title={apt.chamber?.name}>
                          {apt.chamber?.name}
                        </td>
                        <td>{apt.appointment_date}</td>
                        <td>
                          <span
                            className={`badge ${
                              apt.queue_status === 'consulting'
                                ? 'bg-blue-600 text-white'
                                : apt.queue_status === 'called'
                                ? 'bg-amber-400 text-slate-900'
                                : apt.queue_status === 'completed'
                                ? 'bg-emerald-600 text-white'
                                : apt.queue_status === 'skipped'
                                ? 'bg-slate-500 text-white'
                                : 'border border-slate-200 bg-slate-100 text-slate-900'
                            }`}
                          >
                            {apt.queue_status === 'waiting' && 'Waiting'}
                            {apt.queue_status === 'called' && 'Called'}
                            {apt.queue_status === 'consulting' && 'Consulting'}
                            {apt.queue_status === 'completed' && 'Completed'}
                            {apt.queue_status === 'skipped' && 'Skipped'}
                            {apt.queue_status === 'cancelled' && 'Cancelled'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500">
                <i className="bi bi-inbox mb-2 block text-3xl text-slate-500 opacity-50"></i>
                <p className="mb-0 text-sm">No upcoming appointments found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
