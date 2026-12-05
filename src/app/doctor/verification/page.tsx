"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Skeleton } from '@/components/common/Skeleton';
import { doctorAuthApi } from '@/lib/api';

export default function DoctorVerificationPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Upload state
  const [docType, setDocType] = useState('bmdc_certificate');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await doctorAuthApi.getProfile();
      setProfile(data);
    } catch (err) {
      console.error('Error loading verification:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('অনুগ্রহ করে একটি ফাইল নির্বাচন করুন।');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('document_type', docType);
      formData.append('file', file);

      await doctorAuthApi.uploadDocument(formData);
      setMessage('ডকুমেন্ট সফলভাবে আপলোড হয়েছে। কর্তৃপক্ষ কর্তৃক পর্যালোচনায় রয়েছে।');
      setFile(null);
      loadProfile();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'ডকুমেন্ট আপলোড ব্যর্থ হয়েছে।');
    } finally {
      setUploading(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="card-tl p-6">
        <Skeleton width="40%" height="28px" className="mb-4" />
        <Skeleton width="60%" height="16px" className="mb-6" />
        <div className="mb-6 rounded-xl bg-slate-100 p-6">
          <Skeleton width="100%" height="60px" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton height="42px" borderRadius="8px" />
          <Skeleton height="42px" borderRadius="8px" />
        </div>
      </div>
    );
  }

  const isVerified = profile.verification_status === 'verified';
  const isRejected = profile.verification_status === 'rejected';
  const isPending = profile.verification_status === 'pending';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="card-tl mb-6 flex flex-col items-start justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <h1 className="mb-1 text-xl font-bold text-slate-900">বিএমডিসি ভেরিফিকেশন ও সনদপত্র</h1>
          <p className="mb-0 text-sm text-slate-500">আপনার বাংলাদেশ মেডিকেল অ্যান্ড ডেন্টাল কাউন্সিল (BMDC) রেজিস্ট্রেশন ও সনদপত্রের স্ট্যাটাস</p>
        </div>
      </div>

      {/* STATUS BADGE BANNER */}
      <div className="card-tl mb-6 p-6">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full text-[1.8rem] ${
                isVerified
                  ? 'bg-emerald-600 text-white'
                  : isRejected
                  ? 'bg-red-600 text-white'
                  : 'bg-amber-400 text-slate-900'
              }`}
            >
              {isVerified && <i className="bi bi-patch-check-fill"></i>}
              {isRejected && <i className="bi bi-x-circle-fill"></i>}
              {isPending && <i className="bi bi-hourglass-split"></i>}
            </div>

            <div>
              <span className="block text-sm font-bold uppercase text-slate-500">ভেরিফিকেশন স্ট্যাটাস</span>
              <h4 className="mb-0 text-xl font-bold text-slate-900">
                {isVerified && 'ভেরিফাইড ডাক্তার (Verified Practitioner)'}
                {isRejected && 'আবেদন প্রত্যাখ্যাত (Rejected)'}
                {isPending && 'পর্যালোচনায় রয়েছে (Under Review)'}
              </h4>
              <span className="text-sm text-slate-500">
                BMDC Reg: <strong className="font-mono text-slate-900">{profile.bmdc_number}</strong> ({profile.bmdc_type === 'medical' ? 'MBBS' : 'BDS'})
              </span>
            </div>
          </div>

          <div>
            {isVerified && (
              <span className="badge bg-emerald-600 px-3 py-2 font-mono text-base text-white">
                VERIFIED & APPROVED
              </span>
            )}
            {isPending && (
              <span className="badge-amber px-3 py-2 text-base">
                ভেরিফিকেশন অপেক্ষমান
              </span>
            )}
            {isRejected && (
              <span className="badge bg-red-600 px-3 py-2 text-base text-white">
                REJECTED
              </span>
            )}
          </div>
        </div>

        {isRejected && profile.rejection_reason && (
          <div className="alert-danger mt-4 mb-0 text-sm">
            <strong>প্রত্যাখ্যানের কারণ: </strong>{profile.rejection_reason}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* UPLOAD NEW DOCUMENT */}
        <div className="lg:col-span-5">
          <div className="card-tl h-full p-6">
            <h5 className="mb-2 text-lg font-bold text-slate-900">সনদপত্র আপলোড করুন</h5>
            <p className="mb-4 text-sm text-slate-500">
              আপনার BMDC সনদ, জাতীয় পরিচয়পত্র (NID) অথবা অভিজ্ঞতা সনদপত্রের স্ক্যান কপি আপলোড করুন (PDF বা JPG)।
            </p>

            {message && (
              <div className="alert-success mb-4 px-3 py-2 text-sm">
                {message}
              </div>
            )}

            {error && (
              <div className="alert-danger mb-4 px-3 py-2 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleUpload}>
              <div className="mb-4">
                <label className="label-tl">ডকুমেন্টের ধরন *</label>
                <select
                  className="select-tl"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                >
                  <option value="bmdc_certificate">BMDC রেজিস্ট্রেশন সনদপত্র</option>
                  <option value="nid">জাতীয় পরিচয়পত্র (NID)</option>
                  <option value="experience_cert">অভিজ্ঞতা / পোস্টগ্র্যাজুয়েশন সনদ</option>
                  <option value="other">অন্যান্য ডকুমেন্ট</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="label-tl">ফাইল নির্বাচন করুন (সর্বোচ্চ ১০MB) *</label>
                <input
                  type="file"
                  className="input-tl py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="btn-primary w-full"
              >
                {uploading ? 'আপলোড হচ্ছে...' : 'আপলোড নিশ্চিত করুন'}
              </button>
            </form>
          </div>
        </div>

        {/* UPLOADED DOCUMENTS LIST */}
        <div className="lg:col-span-7">
          <div className="card-tl h-full p-6">
            <h5 className="mb-4 text-lg font-bold text-slate-900">আপলোডকৃত নথিপত্র ({profile.documents?.length || 0})</h5>

            {profile.documents && profile.documents.length > 0 ? (
              <div className="table-wrap">
                <table className="table-tl text-[0.85rem]">
                  <thead>
                    <tr>
                      <th>নথির নাম</th>
                      <th>ধরন</th>
                      <th>তারিখ</th>
                      <th>স্ট্যাটাস</th>
                      <th className="text-right">ফাইল</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.documents.map((doc: any) => (
                      <tr key={doc.id}>
                        <td>
                          <strong className="block max-w-[150px] truncate text-slate-900">
                            {doc.file_name}
                          </strong>
                          <span className="text-[0.75rem] text-slate-500">
                            {(doc.file_size / 1024).toFixed(1)} KB
                          </span>
                        </td>
                        <td>
                          <span className="badge border border-slate-200 bg-slate-100 text-slate-600">
                            {doc.document_type === 'bmdc_certificate' && 'BMDC সনদ'}
                            {doc.document_type === 'nid' && 'NID'}
                            {doc.document_type === 'experience_cert' && 'অভিজ্ঞতা'}
                            {doc.document_type === 'other' && 'অন্যান্য'}
                          </span>
                        </td>
                        <td>{new Date(doc.created_at).toLocaleDateString('bn-BD')}</td>
                        <td>
                          <span
                            className={`${
                              doc.verification_status === 'verified'
                                ? 'badge-green'
                                : doc.verification_status === 'rejected'
                                ? 'badge-red'
                                : 'badge-amber'
                            }`}
                          >
                            {doc.verification_status === 'verified' && 'অনুমোদিত'}
                            {doc.verification_status === 'rejected' && 'বাতিল'}
                            {doc.verification_status === 'pending' && 'পর্যালোচনায়'}
                          </span>
                        </td>
                        <td className="text-right">
                          <a
                            href={doc.file_path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-sm btn-outline rounded-full px-2.5 py-1"
                          >
                            <i className="bi bi-box-arrow-up-right mr-1"></i>দেখুন
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-10 text-center text-slate-500">
                <i className="bi bi-folder-x mb-2 block text-4xl text-slate-400 opacity-50"></i>
                <p className="mb-0">এখনো কোনো নথি আপলোড করা হয়নি।</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
