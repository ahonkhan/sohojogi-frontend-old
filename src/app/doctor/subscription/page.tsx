"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Skeleton } from '@/components/common/Skeleton';
import Modal, { ModalCloseButton } from '@/components/common/Modal';
import { doctorAuthApi } from '@/lib/api';

export default function DoctorSubscriptionPage() {
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Upgrade / Renew Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [durationMonths, setDurationMonths] = useState<1 | 3 | 6 | 12>(1);
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      const data = await doctorAuthApi.getSubscription();
      setSubscriptionData(data);
    } catch (err) {
      console.error('Error loading subscription:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscription();
  }, []);

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackageId) return;

    setError(null);
    setSubmitting(true);

    try {
      await doctorAuthApi.renewSubscription({
        package_id: selectedPackageId,
        duration_months: durationMonths,
        payment_method: paymentMethod,
        sender_number: senderNumber,
        trx_id: trxId,
      });

      setModalMessage('সাবস্ক্রিপশন আবেদন সফলভাবে জমা হয়েছে। এডমিন ভেরিফিকেশনের পর সক্রিয় হবে।');
      setTimeout(() => {
        setShowModal(false);
        setModalMessage(null);
        setSenderNumber('');
        setTrxId('');
        loadSubscription();
      }, 2000);
    } catch (err: any) {
      console.error('Renew error:', err);
      setError(err.response?.data?.message || 'পেমেন্ট জমা করতে ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !subscriptionData) {
    return (
      <div className="space-y-4">
        <div className="card-tl mb-6 p-6">
          <Skeleton width="30%" height="24px" className="mb-2" />
          <Skeleton width="50%" height="14px" className="mb-4" />
          <Skeleton width="100%" height="70px" borderRadius="10px" />
        </div>
        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="card-tl p-4">
              <Skeleton width="50%" height="18px" className="mb-3" />
              <Skeleton width="35%" height="26px" className="mb-3" />
              <Skeleton width="100%" height="14px" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { current_subscription, entitlements, available_packages, history } = subscriptionData;
  const currentPkg = current_subscription?.package;
  const currentPkgName = currentPkg?.name || 'Starter (Free)';
  const isPremium = currentPkgName.toLowerCase().includes('premium');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card-tl mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900">সাবস্ক্রিপশন ও প্ল্যান ব্যবস্থাপনা</h1>
          <p className="mb-0 text-sm text-slate-500">আপনার বর্তমান প্যাকেজের স্থিতি, ফিচারসমূহ এবং রিনিউয়াল হিস্টোরি</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowModal(true);
            if (available_packages && available_packages.length > 0) {
              const prem = available_packages.find((p: any) => p.slug === 'premium') || available_packages[0];
              setSelectedPackageId(prem.id);
            }
          }}
          className="btn-primary w-full sm:w-auto"
        >
          <i className="bi bi-stars"></i>
          <span>প্ল্যান আপগ্রেড / রিনিউ করুন</span>
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* CURRENT PLAN CARD */}
        <div className="lg:col-span-7">
          <div className="card-tl h-full border-t-4 border-t-emerald-500 p-6">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <span className="badge-green mb-1">বর্তমান সক্রিয় প্ল্যান</span>
                <h3 className="mb-0 text-2xl font-bold text-slate-900">{currentPkgName}</h3>
              </div>
              <span className="badge bg-emerald-600 px-3 py-1.5 font-mono text-base text-white">
                {current_subscription?.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              {currentPkg?.description || 'ফ্রি স্টার্টার প্ল্যান: পাবলিক প্রোফাইল লিস্টিং ও চেম্বার তথ্য প্রদর্শনের জন্য উপযুক্ত।'}
            </p>

            <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-100 p-4 text-sm text-slate-600 sm:grid-cols-2">
              <div>
                <span className="block text-[0.75rem] text-slate-500">শুরুর তারিখ:</span>
                <strong className="text-slate-900">
                  {current_subscription?.starts_at ? new Date(current_subscription.starts_at).toLocaleDateString('bn-BD') : 'আজীবন'}
                </strong>
              </div>
              <div>
                <span className="block text-[0.75rem] text-slate-500">মেয়াদ উত্তীর্ণের তারিখ:</span>
                <strong className="text-slate-900">
                  {current_subscription?.expires_at ? new Date(current_subscription.expires_at).toLocaleDateString('bn-BD') : 'আজীবন সক্রিয়'}
                </strong>
              </div>
            </div>

            {/* Feature Entitlements Checklist */}
            <h6 className="mb-4 text-sm font-bold text-slate-900">আপনার প্ল্যানের সক্রিয় সুবিধাসমূহ:</h6>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <i className="bi bi-check-circle-fill text-emerald-600"></i>
                  <span>পাবলিক প্রোফাইল লিস্টিং</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <i className="bi bi-check-circle-fill text-emerald-600"></i>
                  <span>একাধিক চেম্বার তথ্য প্রদর্শন</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <i className={`bi ${entitlements?.can_book_online ? 'bi-check-circle-fill text-emerald-600' : 'bi-x-circle-fill text-slate-500'}`}></i>
                  <span className={entitlements?.can_book_online ? 'text-slate-900' : 'text-slate-500 line-through'}>
                    অনলাইন রোগী সিরিয়াল বুকিং
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <i className={`bi ${entitlements?.can_prescribe ? 'bi-check-circle-fill text-emerald-600' : 'bi-x-circle-fill text-slate-500'}`}></i>
                  <span className={entitlements?.can_prescribe ? 'text-slate-900' : 'text-slate-500 line-through'}>
                    ডিজিটাল প্রেসক্রিপশন ক্রিয়েটর
                  </span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <i className={`bi ${entitlements?.has_advanced_queue ? 'bi-check-circle-fill text-emerald-600' : 'bi-x-circle-fill text-slate-500'}`}></i>
                  <span className={entitlements?.has_advanced_queue ? 'text-slate-900' : 'text-slate-500 line-through'}>
                    লাইভ কিউ কলিং কন্ট্রোলার
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* UPGRADE PROMO CARD */}
        <div className="lg:col-span-5">
          <div className="card-tl flex h-full flex-col justify-between border-0 bg-brand p-6 text-white">
            <div>
              <span className="badge mb-2 bg-amber-400 font-bold text-slate-900">PREMIUM UPGRADE</span>
              <h4 className="mb-2 text-xl font-bold text-white">স্মার্ট প্রেসক্রিপশন ও লাইভ কিউ কন্ট্রোলার</h4>
              <p className="mb-6 text-sm text-white/60">
                প্রিমিয়াম প্ল্যানে আপগ্রেড করে ডিজিটাল প্রেসক্রিপশন লিখুন, রোগীকে A4 প্রেসক্রিপশন প্রিন্ট দিন এবং লাইভ টোকেন স্ক্রিন দিয়ে চেম্বার ভিড় নিয়ন্ত্রণ করুন।
              </p>

              <div className="mb-6 font-mono text-3xl font-bold">
                ৳ ১,২০০ <span className="text-base font-normal text-white/60">/মাস</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowModal(true);
                const prem = available_packages.find((p: any) => p.slug === 'premium');
                if (prem) setSelectedPackageId(prem.id);
              }}
              className="btn-accent w-full"
            >
              এখনই প্রিমিয়ামে আপগ্রেড করুন
            </button>
          </div>
        </div>
      </div>

      {/* SUBSCRIPTION BILLING HISTORY TABLE */}
      <div className="card-tl p-6">
        <h5 className="mb-4 text-lg font-bold text-slate-900">সাবস্ক্রিপশন ও পেমেন্ট হিস্টোরি</h5>
        {history && history.length > 0 ? (
          <div className="table-wrap">
            <table className="table-tl text-[0.85rem]">
              <thead>
                <tr>
                  <th>প্যাকেজ নাম</th>
                  <th>শুরুর তারিখ</th>
                  <th>মেয়াদ শেষ</th>
                  <th>স্ট্যাটাস</th>
                </tr>
              </thead>
              <tbody>
                {history.map((sub: any) => (
                  <tr key={sub.id}>
                    <td>
                      <strong className="text-slate-900">{sub.package?.name}</strong>
                    </td>
                    <td>{sub.starts_at ? new Date(sub.starts_at).toLocaleDateString('bn-BD') : '—'}</td>
                    <td>{sub.expires_at ? new Date(sub.expires_at).toLocaleDateString('bn-BD') : 'আজীবন'}</td>
                    <td>
                      <span
                        className={`${
                          sub.status === 'active'
                            ? 'badge-green'
                            : sub.status === 'pending'
                            ? 'badge-amber'
                            : 'badge-slate'
                        }`}
                      >
                        {sub.status === 'active' && 'সক্রিয়'}
                        {sub.status === 'pending' && 'পেমেন্ট ভেরিফিকেশন অপেক্ষমান'}
                        {sub.status === 'expired' && 'মেয়াদোত্তীর্ণ'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mb-0 text-sm text-slate-500">কোনো অতীত সাবস্ক্রিপশন হিস্টোরি নেই।</p>
        )}
      </div>

      {/* RENEW / UPGRADE MODAL */}
      <Modal open={showModal} onClose={() => setShowModal(false)} size="lg">
        <ModalCloseButton onClose={() => setShowModal(false)} />
        <div className="border-b border-slate-100 px-6 pt-6 pb-3">
          <h5 className="text-lg font-bold text-slate-900">সাবস্ক্রিপশন প্ল্যান নির্বাচন ও পেমেন্ট</h5>
        </div>

        <form onSubmit={handleRenewSubmit}>
          <div className="p-6">
            {modalMessage && (
              <div className="alert-success mb-4 px-3 py-2 text-sm">
                {modalMessage}
              </div>
            )}

            {error && (
              <div className="alert-danger mb-4 px-3 py-2 text-sm">
                {error}
              </div>
            )}

            {/* Package Selector */}
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {available_packages.map((pkg: any) => {
                const isSelected = selectedPackageId === pkg.id;
                return (
                  <div key={pkg.id}>
                    <div
                      onClick={() => setSelectedPackageId(pkg.id)}
                      className={`h-full cursor-pointer rounded-xl border-2 p-4 transition ${
                        isSelected ? 'border-emerald-500 bg-emerald-50 shadow-sm' : 'border-slate-100 bg-slate-100'
                      }`}
                    >
                      <h6 className="mb-1 text-base font-bold text-slate-900">{pkg.name}</h6>
                      <strong className="mb-1 block font-mono text-lg text-slate-900">৳ {pkg.price} <small className="text-[0.75rem] font-normal text-slate-500">/মাস</small></strong>
                      <span className="block text-[0.75rem] text-slate-500">{pkg.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Multi-duration selection & discounts */}
            {selectedPackageId && (() => {
              const selPkg = available_packages.find((p: any) => p.id === selectedPackageId);
              if (!selPkg || Number(selPkg.price) === 0) return null;

              const mPrice = Number(selPkg.price || 0);
              let dPercent = 0;
              if (durationMonths === 3) dPercent = Number(selPkg.discount_3_months ?? 5);
              else if (durationMonths === 6) dPercent = Number(selPkg.discount_6_months ?? 10);
              else if (durationMonths === 12) dPercent = Number(selPkg.discount_12_months ?? 20);

              const bTotal = mPrice * durationMonths;
              const dAmt = Math.round((bTotal * dPercent) / 100);
              const fPrice = Math.max(0, bTotal - dAmt);

              return (
                <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <div className="mb-2 flex items-center justify-between">
                    <h6 className="mb-0 text-sm font-bold text-slate-900">
                      <i className="bi bi-clock-history mr-1 text-emerald-600"></i>সাবস্ক্রিপশনের মেয়াদ ও ছাড় নির্বাচন করুন:
                    </h6>
                    {dPercent > 0 && (
                      <span className="badge-red rounded-full">
                        {dPercent}% বিশেষ ছাড়
                      </span>
                    )}
                  </div>

                  <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                    {[
                      { m: 1, label: '১ মাস (৩০ দিন)', badge: null },
                      { m: 3, label: '৩ মাস (৯০ দিন)', badge: `${selPkg.discount_3_months ?? 5}% OFF` },
                      { m: 6, label: '৬ মাস (১৮০ দিন)', badge: `${selPkg.discount_6_months ?? 10}% OFF` },
                      { m: 12, label: '১২ মাস / ১ বছর (৩৬৫ দিন)', badge: `${selPkg.discount_12_months ?? 20}% OFF` },
                    ].map((opt) => {
                      const isCur = durationMonths === opt.m;
                      let dp = 0;
                      if (opt.m === 3) dp = Number(selPkg.discount_3_months ?? 5);
                      else if (opt.m === 6) dp = Number(selPkg.discount_6_months ?? 10);
                      else if (opt.m === 12) dp = Number(selPkg.discount_12_months ?? 20);
                      const optFinal = Math.max(0, mPrice * opt.m - Math.round((mPrice * opt.m * dp) / 100));

                      return (
                        <div key={opt.m}>
                          <div
                            onClick={() => setDurationMonths(opt.m as any)}
                            className={`h-full cursor-pointer rounded-lg border p-2 text-center transition ${
                              isCur ? 'border-emerald-500 bg-emerald-50 shadow-2xs ring-1 ring-emerald-500' : 'border-slate-100 bg-slate-100'
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-center gap-1">
                              <strong className="text-[0.78rem] text-slate-900">{opt.label}</strong>
                            </div>
                            <div className="text-sm font-bold text-emerald-600">৳ {optFinal}</div>
                            {opt.badge && (
                              <span className="badge mt-1 bg-red-600 text-[0.65rem] text-white">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bill Breakdown */}
                  <div className="rounded-lg border border-slate-200 bg-slate-100 p-2.5 text-sm text-slate-600">
                    <div className="mb-1 flex justify-between">
                      <span>মূল ফি ({durationMonths} মাস x ৳{mPrice}):</span>
                      <span>৳ {bTotal}</span>
                    </div>
                    {dPercent > 0 && (
                      <div className="mb-1 flex justify-between text-red-600">
                        <span>ডিসকাউন্ট ({dPercent}% ছাড়):</span>
                        <span>- ৳ {dAmt}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-slate-200 pt-1 text-base font-bold text-slate-900">
                      <span>মোট প্রদেয় বিল:</span>
                      <span className="text-emerald-600">৳ {fPrice}</span>
                    </div>
                  </div>

                  <div className="mt-2 text-[0.75rem] text-slate-500">
                    <i className="bi bi-info-circle mr-1 text-blue-600"></i>
                    <strong>মেয়াদ বৃদ্ধি নিয়ম:</strong> আপনার বর্তমান সাবস্ক্রিপশনে যদি এখনও দিন বাকি থাকে, নতুন 
                    {durationMonths === 1 ? ' ৩০ দিন' : durationMonths === 3 ? ' ৯০ দিন' : durationMonths === 6 ? ' ১৮০ দিন' : ' ৩৬৫ দিন'} বিদ্যমান মেয়াদের সাথে যোগ হয়ে স্বয়ংক্রিয়ভাবে এক্সপায়ার ডেট বৃদ্ধি পাবে।
                  </div>
                </div>
              );
            })()}

            {/* Payment Details */}
            <div className="mb-4 rounded-xl border border-slate-200 bg-slate-100 p-4">
              <h6 className="mb-2 text-sm font-bold text-slate-900">পেমেন্ট তথ্য (Send Money / Payment)</h6>
              <p className="mb-4 text-sm text-slate-500">
                নিচের নম্বরে ফি পাঠিয়ে আপনার প্রেরক নম্বর এবং TrxID দিন:
                <br />
                <strong className="text-slate-900">bKash (Merchant): 01700-112233</strong> | <strong className="text-slate-900">Nagad: 01800-445566</strong>
              </p>

              <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                <div>
                  <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">পেমেন্ট মেথড *</label>
                  <select
                    className="select-tl py-2 text-[0.85rem]"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                    <option value="Bank">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">প্রেরকের নম্বর *</label>
                  <input
                    type="text"
                    className="input-tl py-2 text-[0.85rem]"
                    placeholder="01xxxxxxxxx"
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label-tl mb-1 text-[0.75rem] font-medium text-slate-500">ট্রানজেকশন আইডি (TrxID) *</label>
                  <input
                    type="text"
                    className="input-tl py-2 text-[0.85rem] font-mono"
                    placeholder="TRX-ABC12345"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="btn-outline sm:w-auto"
              onClick={() => setShowModal(false)}
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-6"
            >
              {submitting ? 'জমা হচ্ছে...' : 'পেমেন্ট জমা দিন'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
