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
    title: 'Lab Technologist (Medical Pathology)',
    company: 'Sohojogi Healthcare Limited',
    location: 'Rangpur Sadar',
    type: 'Full-Time',
    salary: '৳ 18,000 - 25,000',
    deadline: '30 December, 2026',
    category: 'Healthcare',
    experience: '1-3 years',
    description: 'Experience in home sample collection and running pathology tests on modern automated analyzers.',
    skills: ['Diploma in Medical Technology', 'Sample Collection', 'Lab Automation'],
  },
  {
    id: 2,
    title: 'Security Field Supervisor',
    company: 'Sohojogi e-Shurokkha Force',
    location: 'Dhaka & Rangpur',
    type: 'Full-Time',
    salary: '৳ 16,000 - 22,000',
    deadline: '25 December, 2026',
    category: 'Security',
    experience: '2+ years',
    description: 'Manage security guard teams for residential and commercial buildings and supervise CCTV monitoring.',
    skills: ['Guard Monitoring', 'CCTV Surveillance', 'Reporting'],
  },
  {
    id: 3,
    title: 'Junior Web & Software Developer',
    company: 'Sohojogi Digital Lab',
    location: 'Remote / Dhaka',
    type: 'Remote',
    salary: '৳ 25,000 - 40,000',
    deadline: '15 January, 2027',
    category: 'IT & Technology',
    experience: '1-2 years',
    description: 'Full-stack web application development using Next.js, TypeScript, and Laravel REST APIs.',
    skills: ['Next.js', 'Laravel PHP', 'MySQL', 'REST API'],
  },
  {
    id: 4,
    title: 'Customer Care & Support Executive',
    company: 'Sohojogi Hotline Center',
    location: 'Dhaka',
    type: 'Part-Time',
    salary: '৳ 14,000 - 18,000',
    deadline: '20 December, 2026',
    category: 'Customer Support',
    experience: 'Fresher',
    description: 'Provide prompt, polite assistance to patients and customers via phone calls and WhatsApp messages.',
    skills: ['Bangla & English Communication', 'Call Handling', 'Computer Typing'],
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
    location: 'Dhaka',
    type: 'Full-Time',
    salary: '',
    deadline: '31 December, 2026',
    category: 'IT & Technology',
    experience: '1-2 years',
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
      salary: newJob.salary || 'Negotiable',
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
      location: 'Dhaka',
      type: 'Full-Time',
      salary: '',
      deadline: '31 December, 2026',
      category: 'IT & Technology',
      experience: '1-2 years',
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
            <FiArrowLeft /> Back to Home
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 mb-2">
                <FiBriefcase /> Sohojogi Career & Job Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">Find & Apply for Your Next Job</h1>
              <p className="text-xs sm:text-sm text-slate-300 mb-0">
                Verified job opportunities in healthcare, IT, security, and corporate sectors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostModal(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow cursor-pointer"
            >
              <FiPlusCircle /> Post a New Job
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
              placeholder="Search by job title, company, or location..."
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
            <span>Saved Jobs ({savedIds.length})</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar */}
          <aside className="w-full lg:w-68 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-5">
            <div>
              <h3 className="text-xs font-black text-slate-800 mb-2.5">Category</h3>
              <div className="space-y-1.5 text-xs">
                {['all', 'Healthcare', 'IT & Technology', 'Security', 'Customer Support'].map((c) => (
                  <label key={c} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="job_cat"
                      checked={selectedCategory === c}
                      onChange={() => setSelectedCategory(c)}
                      className="accent-slate-900"
                    />
                    <span className={selectedCategory === c ? 'font-bold text-slate-900' : 'text-slate-600'}>
                      {c === 'all' ? 'All Categories' : c}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-black text-slate-800 mb-2.5">Job Type</h3>
              <div className="space-y-1.5 text-xs">
                {['all', 'Full-Time', 'Part-Time', 'Remote'].map((t) => (
                  <label key={t} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="job_type"
                      checked={selectedType === t}
                      onChange={() => setSelectedType(t)}
                      className="accent-slate-900"
                    />
                    <span>{t === 'all' ? 'Any Type' : t}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Job Cards */}
          <div className="flex-1 w-full space-y-3.5">
            <div className="text-xs font-semibold text-slate-600">
              Total <strong className="text-slate-900">{filteredJobs.length}</strong> job openings found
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
                        <span className="text-[11px] text-slate-500">Experience: {job.experience}</span>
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
                        <span className="flex items-center gap-1"><FiClock /> Deadline: {job.deadline}</span>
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
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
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
                        {isApplied ? '✓ Applied' : 'Apply Now'}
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
                Apply Now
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
              <h3 className="text-base font-black text-slate-900 mb-0">Apply: {applyModalJob.title}</h3>
              <button type="button" onClick={() => setApplyModalJob(null)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>

            {appliedSuccess ? (
              <div className="py-6 text-center space-y-3">
                <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                <h4 className="text-base font-extrabold text-slate-900">Your application has been submitted!</h4>
                <p className="text-xs text-slate-500">If shortlisted, the HR team will contact you soon.</p>
                <button type="button" onClick={() => setApplyModalJob(null)} className="rounded-xl bg-slate-900 text-white px-5 py-2 text-xs font-bold cursor-pointer">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-3 text-xs">
                <input type="text" required placeholder="Full Name *" value={applicant.name} onChange={(e) => setApplicant({ ...applicant, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="tel" required placeholder="Mobile Number *" value={applicant.phone} onChange={(e) => setApplicant({ ...applicant, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="email" required placeholder="Email *" value={applicant.email} onChange={(e) => setApplicant({ ...applicant, email: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="url" required placeholder="CV / Resume Google Drive or PDF link *" value={applicant.resume_link} onChange={(e) => setApplicant({ ...applicant, resume_link: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <textarea rows={2} placeholder="Short cover letter (optional)" value={applicant.cover_letter} onChange={(e) => setApplicant({ ...applicant, cover_letter: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <button type="submit" className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white py-2.5 font-bold cursor-pointer">
                  Submit Application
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
              <h3 className="text-base font-black text-slate-900 mb-0">Post a New Job Circular</h3>
              <button type="button" onClick={() => setShowPostModal(false)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            <form onSubmit={handlePostJob} className="space-y-3 text-xs">
              <input type="text" required placeholder="Job Title *" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <input type="text" required placeholder="Company Name *" value={newJob.company} onChange={(e) => setNewJob({ ...newJob, company: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Location" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                <input type="text" placeholder="Salary (e.g. ৳ 20,000)" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <input type="text" placeholder="Skills (comma separated)" value={newJob.skills} onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <textarea rows={3} required placeholder="Job Description *" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <button type="submit" className="w-full rounded-xl bg-slate-900 text-white py-2.5 font-bold cursor-pointer">
                Publish Circular
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
