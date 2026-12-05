"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  FiBriefcase,
  FiSearch,
  FiMapPin,
  FiClock,
  FiCheckCircle,
  FiBookmark,
  FiPlusCircle,
  FiX,
  FiDollarSign,
  FiArrowLeft,
} from 'react-icons/fi';

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  deadline: string;
  category: string;
  experience: string;
  description: string;
  skills: string[];
}

const INITIAL_JOBS: Job[] = [
  {
    id: 1,
    title: 'ল্যাব টেকনোলজিস্ট (মেডিকেল প্যাথলজি)',
    company: 'সহযোগী হেলথকেয়ার লিমিটেড',
    location: 'রংপুর সদর',
    type: 'ফুল-টাইম',
    salary: '৳ ১৮,০০০ - ২৫,০০০',
    deadline: '৩০ ডিসেম্বর, ২০২৬',
    category: 'স্বাস্থ্যসেবা',
    experience: '১-৩ বছর',
    description: 'হোম স্যাম্পল কালেকশন ও আধুনিক অটোমেটেড অ্যানালাইজারে প্যাথলজি টেস্ট পরিচালনার অভিজ্ঞতা থাকতে হবে।',
    skills: ['ডিপ্লোমা ইন মেডিকেল টেকনোলজি', 'স্যাম্পল কালেকশন', 'ল্যাব অটোমেশন'],
  },
  {
    id: 2,
    title: 'সিকিউরিটি ফিল্ড সুপারভাইজার',
    company: 'সহযোগী ই-সুরক্ষা ফোর্স',
    location: 'ঢাকা ও রংপুর',
    type: 'ফুল-টাইম',
    salary: '৳ ১৬,০০০ - ২২,০০০',
    deadline: '২৫ ডিসেম্বর, ২০২৬',
    category: 'নিরাপত্তা',
    experience: '২+ বছর',
    description: 'আবাসিক ও বাণিজ্যিক ভবনের সিকিউরিটি গার্ড টিম পরিচালনা এবং সিসিটিভি মনিটরিং তদারকি করা।',
    skills: ['গার্ড মনিটরিং', 'সিসিটিভি পর্যবেক্ষণ', 'রিপোর্টিং'],
  },
  {
    id: 3,
    title: 'জুনিয়র ওয়েব ও সফটওয়্যার ডেভেলপার',
    company: 'সহযোগী ডিজিটাল ল্যাব',
    location: 'রিমোট / ঢাকা',
    type: 'রিমোট',
    salary: '৳ ২৫,০০০ - ৪০,০০০',
    deadline: '১৫ জানুয়ারি, ২০২৭',
    category: 'আইটি ও টেকনোলজি',
    experience: '১-২ বছর',
    description: 'Next.js, TypeScript এবং Laravel REST API ব্যবহার করে পূর্ণাঙ্গ ওয়েব অ্যাপ্লিকেশন ডেভেলপমেন্ট।',
    skills: ['Next.js', 'Laravel PHP', 'MySQL', 'REST API'],
  },
  {
    id: 4,
    title: 'কাস্টমার কেয়ার ও সাপোর্ট এক্সিকিউটিভ',
    company: 'সহযোগী হটলাইন সেন্টার',
    location: 'ঢাকা',
    type: 'পার্ট-টাইম',
    salary: '৳ ১৪,০০০ - ১৮,০০০',
    deadline: '২০ ডিসেম্বর, ২০২৬',
    category: 'কাস্টমার সাপোর্ট',
    experience: 'ফ্রেশার',
    description: 'রোগী ও সেবাগ্রহীতাদের ফোন কল ও হোয়াটসঅ্যাপ মেসেজে দ্রুত ও মার্জিতভাবে সহায়তা প্রদান।',
    skills: ['বাংলা ও ইংরেজিতে যোগাযোগ', 'ফোন কল হ্যান্ডলিং', 'কম্পিউটার টাইপিং'],
  },
];

const SAVED_JOBS_KEY = 'sohojogi_saved_jobs_v1';
const APPLIED_JOBS_KEY = 'sohojogi_applied_jobs_v1';

export default function CareerJobsPage() {
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [appliedIds, setAppliedIds] = useState<number[]>([]);

  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [applyModalJob, setApplyModalJob] = useState<Job | null>(null);
  const [appliedSuccess, setAppliedSuccess] = useState(false);
  const [applicant, setApplicant] = useState({ name: '', phone: '', email: '', resume_link: '', cover_letter: '' });

  // Post Job Modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: 'ঢাকা',
    type: 'ফুল-টাইম',
    salary: '',
    deadline: '৩১ ডিসেম্বর, ২০২৬',
    category: 'আইটি ও টেকনোলজি',
    experience: '১-২ বছর',
    description: '',
    skills: '',
  });

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(SAVED_JOBS_KEY) || '[]');
      const a = JSON.parse(localStorage.getItem(APPLIED_JOBS_KEY) || '[]');
      if (Array.isArray(s)) setSavedIds(s);
      if (Array.isArray(a)) setAppliedIds(a);
    } catch {
      // ignore
    }
  }, []);

  const toggleSave = (id: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      if (showSavedOnly && !savedIds.includes(j.id)) return false;
      if (selectedCategory !== 'all' && j.category !== selectedCategory) return false;
      if (selectedType !== 'all' && j.type !== selectedType) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        if (
          !j.title.toLowerCase().includes(q) &&
          !j.company.toLowerCase().includes(q) &&
          !j.location.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, showSavedOnly, savedIds, selectedCategory, selectedType, searchTerm]);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyModalJob) {
      setAppliedIds((prev) => {
        const next = prev.includes(applyModalJob.id) ? prev : [...prev, applyModalJob.id];
        localStorage.setItem(APPLIED_JOBS_KEY, JSON.stringify(next));
        return next;
      });
    }
    setAppliedSuccess(true);
  };

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Job = {
      id: Date.now(),
      title: newJob.title,
      company: newJob.company,
      location: newJob.location,
      type: newJob.type,
      salary: newJob.salary || 'আলোচনা সাপেক্ষে',
      deadline: newJob.deadline,
      category: newJob.category,
      experience: newJob.experience,
      description: newJob.description,
      skills: newJob.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    setJobs((prev) => [created, ...prev]);
    setShowPostModal(false);
    setNewJob({
      title: '',
      company: '',
      location: 'ঢাকা',
      type: 'ফুল-টাইম',
      salary: '',
      deadline: '৩১ ডিসেম্বর, ২০২৬',
      category: 'আইটি ও টেকনোলজি',
      experience: '১-২ বছর',
      description: '',
      skills: '',
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      {/* Header */}
      <div
        className="w-full text-white py-10 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white mb-3">
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 mb-2">
                <FiBriefcase /> সহযোগী ক্যারিয়ার ও জব পোর্টাল
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">পছন্দের চাকরি খুঁজুন ও আবেদন করুন</h1>
              <p className="text-xs sm:text-sm text-slate-300 mb-0">
                স্বাস্থ্যসেবা, আইটি, নিরাপত্তা ও কর্পোরেট সেক্টরে যাচাইকৃত চাকরির সুযোগ।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostModal(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow cursor-pointer"
            >
              <FiPlusCircle /> নতুন চাকরি পোস্ট করুন
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6">
        {/* Search Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs mb-6 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="পদের নাম, কোম্পানির নাম বা এলাকা দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:border-slate-500 focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              showSavedOnly ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <FiBookmark className={showSavedOnly ? 'fill-amber-600' : ''} />
            <span>সেভড জব ({savedIds.length})</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar */}
          <aside className="w-full lg:w-68 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-5">
            <div>
              <h3 className="text-xs font-black text-slate-800 mb-2.5">ক্যাটাগরি</h3>
              <div className="space-y-1.5 text-xs">
                {['all', 'স্বাস্থ্যসেবা', 'আইটি ও টেকনোলজি', 'নিরাপত্তা', 'কাস্টমার সাপোর্ট'].map((c) => (
                  <label key={c} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="job_cat"
                      checked={selectedCategory === c}
                      onChange={() => setSelectedCategory(c)}
                      className="accent-slate-900"
                    />
                    <span className={selectedCategory === c ? 'font-bold text-slate-900' : 'text-slate-600'}>
                      {c === 'all' ? 'সকল ক্যাটাগরি' : c}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-black text-slate-800 mb-2.5">চাকরির ধরন</h3>
              <div className="space-y-1.5 text-xs">
                {['all', 'ফুল-টাইম', 'পার্ট-টাইম', 'রিমোট'].map((t) => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="job_type"
                      checked={selectedType === t}
                      onChange={() => setSelectedType(t)}
                      className="accent-slate-900"
                    />
                    <span>{t === 'all' ? 'যেকোনো ধরন' : t}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Job Cards */}
          <div className="flex-1 w-full space-y-3.5">
            <div className="text-xs font-semibold text-slate-600">
              মোট <strong className="text-slate-900">{filteredJobs.length}</strong> টি চাকরির বিজ্ঞপ্তি পাওয়া গেছে
            </div>

            {filteredJobs.map((job) => {
              const isSaved = savedIds.includes(job.id);
              const isApplied = appliedIds.includes(job.id);
              return (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md hover:border-slate-300 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          {job.category}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                          {job.type}
                        </span>
                        <span className="text-[11px] text-slate-500">অভিজ্ঞতা: {job.experience}</span>
                      </div>

                      <h2
                        onClick={() => setDetailJob(job)}
                        className="text-base sm:text-lg font-extrabold text-slate-900 hover:text-emerald-700 cursor-pointer mb-1"
                      >
                        {job.title}
                      </h2>
                      <p className="text-xs font-bold text-slate-600 mb-2">{job.company}</p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mb-3">
                        <span className="flex items-center gap-1"><FiMapPin className="text-rose-500" /> {job.location}</span>
                        <span className="flex items-center gap-1 font-bold text-emerald-700"><FiDollarSign /> {job.salary}</span>
                        <span className="flex items-center gap-1"><FiClock /> শেষ তারিখ: {job.deadline}</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {job.skills.map((sk, idx) => (
                          <span key={idx} className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-700">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSave(job.id)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-1"
                      >
                        <FiBookmark className={isSaved ? 'fill-amber-500 text-amber-500' : ''} />
                        <span>{isSaved ? 'সেভড' : 'সেভ'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAppliedSuccess(false);
                          setApplyModalJob(job);
                        }}
                        className={`rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer transition ${
                          isApplied
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {isApplied ? '✓ আবেদন করা হয়েছে' : 'আবেদন করুন'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Job Detail Modal */}
      {detailJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 mb-0.5">{detailJob.title}</h3>
                <p className="text-xs font-bold text-emerald-700 mb-0">{detailJob.company}</p>
              </div>
              <button type="button" onClick={() => setDetailJob(null)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{detailJob.description}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const j = detailJob;
                  setDetailJob(null);
                  setAppliedSuccess(false);
                  setApplyModalJob(j);
                }}
                className="rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                এখনই আবেদন করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 mb-0">আবেদন করুন: {applyModalJob.title}</h3>
              <button type="button" onClick={() => setApplyModalJob(null)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>

            {appliedSuccess ? (
              <div className="py-6 text-center space-y-3">
                <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                <h4 className="text-base font-extrabold text-slate-900">আপনার আবেদন সফলভাবে জমা হয়েছে!</h4>
                <p className="text-xs text-slate-500">শর্টলিস্ট হলে এইচআর টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।</p>
                <button type="button" onClick={() => setApplyModalJob(null)} className="rounded-xl bg-slate-900 text-white px-5 py-2 text-xs font-bold cursor-pointer">
                  বন্ধ করুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-3 text-xs">
                <input type="text" required placeholder="আপনার পূর্ণ নাম *" value={applicant.name} onChange={(e) => setApplicant({ ...applicant, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="tel" required placeholder="মোবাইল নম্বর *" value={applicant.phone} onChange={(e) => setApplicant({ ...applicant, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="email" required placeholder="ইমেইল *" value={applicant.email} onChange={(e) => setApplicant({ ...applicant, email: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="url" required placeholder="CV / Resume Google Drive বা PDF লিংক *" value={applicant.resume_link} onChange={(e) => setApplicant({ ...applicant, resume_link: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <textarea rows={2} placeholder="সংক্ষিপ্ত কভার লেটার (ঐচ্ছিক)" value={applicant.cover_letter} onChange={(e) => setApplicant({ ...applicant, cover_letter: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <button type="submit" className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 font-bold cursor-pointer">
                  আবেদন জমা দিন
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Post Job Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl my-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 mb-0">নতুন চাকরির বিজ্ঞপ্তি দিন</h3>
              <button type="button" onClick={() => setShowPostModal(false)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            <form onSubmit={handlePostJob} className="space-y-3 text-xs">
              <input type="text" required placeholder="পদের নাম *" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <input type="text" required placeholder="কোম্পানির নাম *" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="লোকেশন" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                <input type="text" placeholder="বেতন (যেমন: ৳ ২০,০০০)" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <input type="text" placeholder="দক্ষতা (কমা দিয়ে লিখুন)" value={newJob.skills} onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <textarea rows={3} required placeholder="চাকরির বিবরণ *" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <button type="submit" className="w-full rounded-xl bg-slate-900 text-white py-2.5 font-bold cursor-pointer">
                সার্কুলার পাবলিশ করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
