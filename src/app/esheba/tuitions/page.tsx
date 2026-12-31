"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import { tuitionApi, apiClient } from '@/lib/api';
import {
  FiArrowLeft,
  FiSearch,
  FiMapPin,
  FiClock,
  FiStar,
  FiAward,
  FiSliders,
  FiX,
  FiCheckCircle,
  FiPhone,
  FiUser,
  FiSend,
} from 'react-icons/fi';
import {
  FaGraduationCap,
  FaBook,
  FaBookOpen,
  FaChalkboardTeacher,
  FaCalculator,
  FaAtom,
  FaFlask,
  FaDna,
  FaLanguage,
  FaLaptopCode,
  FaCoins,
  FaChartLine,
  FaMicroscope,
  FaSquareRootAlt,
  FaPiggyBank,
  FaSchool,
} from 'react-icons/fa';

const DEFAULT_CLASS_LEVELS = [
  { id: '', name: 'All Classes', shortName: 'All Classes', bnName: 'All Classes' },
  { id: 'Class 1-5', name: 'Class 1–5 (Primary)', shortName: 'Class 1–5', bnName: 'Class 1–5' },
  { id: 'Class 6-8', name: 'Class 6–8 (Junior)', shortName: 'Class 6–8', bnName: 'Class 6–8' },
  { id: 'Class 9-10', name: 'Class 9–10 (SSC)', shortName: 'SSC (9–10)', bnName: 'SSC (9–10)' },
  { id: 'Class 11-12', name: 'Class 11–12 (HSC)', shortName: 'HSC (11–12)', bnName: 'HSC (11–12)' },
  { id: 'Admission', name: 'Admission Coaching', shortName: 'Admission', bnName: 'Admission' },
  { id: 'Honors', name: 'Honors / Degree', shortName: 'Honors', bnName: 'Honors / Degree' },
  { id: 'IELTS', name: 'IELTS / Spoken', shortName: 'IELTS', bnName: 'IELTS' },
];

const DEFAULT_SUBJECTS = [
  { id: 1, name: 'Mathematics', short: 'Math', bn_name: 'Mathematics' },
  { id: 2, name: 'Higher Mathematics', short: 'Higher Math', bn_name: 'Higher Math' },
  { id: 3, name: 'Physics', short: 'Physics', bn_name: 'Physics' },
  { id: 4, name: 'Chemistry', short: 'Chemistry', bn_name: 'Chemistry' },
  { id: 5, name: 'Biology', short: 'Biology', bn_name: 'Biology' },
  { id: 6, name: 'English', short: 'English', bn_name: 'English' },
  { id: 7, name: 'Bangla', short: 'Bangla', bn_name: 'Bangla' },
  { id: 8, name: 'ICT', short: 'ICT', bn_name: 'ICT' },
  { id: 9, name: 'Accounting', short: 'Accounting', bn_name: 'Accounting' },
  { id: 10, name: 'General Science', short: 'Science', bn_name: 'General Science' },
  { id: 11, name: 'Economics', short: 'Economics', bn_name: 'Economics' },
  { id: 12, name: 'Finance', short: 'Finance', bn_name: 'Finance' },
];

function getSubjectIcon(name: string) {
  const lower = (name || '').toLowerCase();
  if (lower.includes('higher math')) return FaSquareRootAlt;
  if (lower.includes('math')) return FaCalculator;
  if (lower.includes('physics')) return FaAtom;
  if (lower.includes('chemistry')) return FaFlask;
  if (lower.includes('biology')) return FaDna;
  if (lower.includes('english')) return FaLanguage;
  if (lower.includes('bangla')) return FaBook;
  if (lower.includes('ict')) return FaLaptopCode;
  if (lower.includes('accounting')) return FaCoins;
  if (lower.includes('science')) return FaMicroscope;
  if (lower.includes('economics')) return FaChartLine;
  if (lower.includes('finance')) return FaPiggyBank;
  return FaBookOpen;
}

function TuitionsContent() {
  const [tuitions, setTuitions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [upazilas, setUpazilas] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>(DEFAULT_SUBJECTS);
  const [classLevels, setClassLevels] = useState<any[]>(DEFAULT_CLASS_LEVELS);
  const [loading, setLoading] = useState(true);

  // Active Filter States
  const [query, setQuery] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [subject, setSubject] = useState('');
  const [medium, setMedium] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');

  // Request Modal State
  const [selectedTutor, setSelectedTutor] = useState<any | null>(null);
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqClass, setReqClass] = useState('');
  const [reqSubjects, setReqSubjects] = useState('');
  const [reqMessage, setReqMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState('');

  const fetchTuitions = async (overrideParams: any = {}) => {
    setLoading(true);
    try {
      const params = {
        query: overrideParams.query !== undefined ? overrideParams.query : query,
        class_level: overrideParams.class_level !== undefined ? overrideParams.class_level : classLevel,
        subject: overrideParams.subject !== undefined ? overrideParams.subject : subject,
        medium: overrideParams.medium !== undefined ? overrideParams.medium : medium,
        district_id: overrideParams.district_id !== undefined ? overrideParams.district_id : districtId,
        upazila_id: overrideParams.upazila_id !== undefined ? overrideParams.upazila_id : upazilaId,
      };

      const data = await tuitionApi.getAll(params);
      setTuitions(data.tuitions?.data || data.tuitions || []);
      setDistricts(data.districts || []);
      if (data.subjects && data.subjects.length > 0) {
        setSubjects(data.subjects);
      }
      if (data.class_levels && data.class_levels.length > 0) {
        setClassLevels(data.class_levels);
      }
    } catch (err) {
      console.error('Failed to load tuitions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTuitions();
  }, []);

  const handleDistrictChange = async (dId: string) => {
    setDistrictId(dId);
    setUpazilaId('');

    if (dId) {
      try {
        const res = await apiClient.get(`/districts/${dId}/upazilas`);
        setUpazilas(res.data.data || res.data || []);
      } catch (err) {
        console.error('Failed to load upazilas:', err);
        setUpazilas([]);
      }
    } else {
      setUpazilas([]);
    }
    fetchTuitions({ district_id: dId, upazila_id: '' });
  };

  const handleUpazilaChange = (uId: string) => {
    setUpazilaId(uId);
    fetchTuitions({ upazila_id: uId });
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTuitions();
  };

  const handleClearFilters = () => {
    setQuery('');
    setClassLevel('');
    setSubject('');
    setMedium('');
    setDistrictId('');
    setUpazilaId('');
    fetchTuitions({
      query: '',
      class_level: '',
      subject: '',
      medium: '',
      district_id: '',
      upazila_id: '',
    });
  };

  // Instant Class Click
  const handleClassClick = (clsId: string) => {
    const nextClass = classLevel === clsId ? '' : clsId;
    setClassLevel(nextClass);
    fetchTuitions({ class_level: nextClass });
  };

  // Instant Subject Click
  const handleSubjectClick = (subName: string) => {
    const nextSubject = subject === subName ? '' : subName;
    setSubject(nextSubject);
    fetchTuitions({ subject: nextSubject });
  };

  // Instant Medium Click
  const handleMediumClick = (med: string) => {
    const nextMedium = medium === med ? '' : med;
    setMedium(nextMedium);
    fetchTuitions({ medium: nextMedium });
  };

  const openRequestModal = (tutor: any) => {
    setSelectedTutor(tutor);
    setReqClass(tutor.class_levels ? tutor.class_levels.split(',')[0].trim() : '');
    setReqSubjects(tutor.interested_subjects ? tutor.interested_subjects.split(',')[0].trim() : '');
    setRequestSuccess(false);
    setRequestError('');
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTutor) return;
    setSubmitting(true);
    setRequestError('');
    try {
      await tuitionApi.requestTutor(selectedTutor.id, {
        contact_name: reqName,
        phone: reqPhone,
        class_level: reqClass,
        subjects: reqSubjects,
        message: reqMessage,
      });
      setRequestSuccess(true);
      setReqName('');
      setReqPhone('');
      setReqMessage('');
    } catch (err: any) {
      setRequestError(err.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen text-slate-800 pb-20">
      {/* 1. HERO BANNER (Matching Sohojogi Brand & Standard Edge-to-Edge Layout) */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 50%, #047857 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> Back to Home
          </Link>

          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 mb-3 backdrop-blur-xs">
              <FaGraduationCap className="text-amber-300 text-sm" />
              <span>Tutor</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight mb-2.5"
              style={{ color: '#ffffff' }}
            >
              Find the Right Tutor for Your Future
            </h1>
            <p
              className="mx-auto text-emerald-100 text-sm md:text-base max-w-2xl leading-relaxed mb-6"
              style={{ color: '#d1fae5' }}
            >
              Connect with qualified tutors to make learning easier, smarter and more effective.
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="#tutor-list"
                className="bg-white text-slate-900 hover:bg-slate-100 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition inline-flex items-center gap-2"
              >
                <FiSearch /> Browse Tutors
              </a>
              <Link
                href="/esheba/tutor/join"
                className="bg-white/15 hover:bg-white/25 text-white font-semibold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition border border-white/20 inline-flex items-center gap-2"
                style={{ color: '#ffffff' }}
              >
                <FaChalkboardTeacher /> Join as a Tutor
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Container with Card Overlap */}
      <div className="max-w-6xl mx-auto px-4 -mt-6">
        {/* 2. CLASS-WISE FILTER SECTION (Matching Reference) */}
        <div
          className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/90 shadow-sm mb-6"
          style={{ padding: '24px 28px' }}
        >
          {/* Corner Ribbons: Orange top-left, Green top-right */}
          <svg className="pointer-events-none absolute top-0 left-0 h-14 w-14" viewBox="0 0 60 60" fill="none" aria-hidden="true">
            <path d="M0 0H52C24 6 6 24 0 52V0Z" fill="#f97316" />
          </svg>
          <svg className="pointer-events-none absolute top-0 right-0 h-14 w-14" viewBox="0 0 60 60" fill="none" aria-hidden="true">
            <path d="M60 0H8C36 6 54 24 60 52V0Z" fill="#16a34a" />
          </svg>

          <div className="relative z-10 flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-emerald-100 text-[#14532D] flex items-center justify-center text-base shrink-0 shadow-xs">
                <FaSchool />
              </span>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-0.5">
                  Class-wise Filter
                </h3>
                <p className="text-xs text-slate-500 mb-0">Select your student&apos;s class to find tutors</p>
              </div>
            </div>
            {classLevel && (
              <button
                onClick={() => handleClassClick('')}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
              >
                <FiX /> Reset Class
              </button>
            )}
          </div>

          {/* Horizontal Scrollable Class Pills */}
          <div className="relative z-10 flex items-center gap-2.5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {classLevels.map((cls: any) => {
              const isActive = (classLevel === cls.id) || (!classLevel && cls.id === '');
              return (
                <button
                  key={cls.id || 'all'}
                  type="button"
                  onClick={() => handleClassClick(cls.id)}
                  className="px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 border"
                  style={
                    isActive
                      ? {
                          background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                          color: '#ffffff',
                          borderColor: '#ea580c',
                          boxShadow: '0 4px 14px rgba(234, 88, 12, 0.35)',
                        }
                      : {
                          backgroundColor: '#f8fafc',
                          color: '#334155',
                          borderColor: '#e2e8f0',
                        }
                  }
                >
                  <FaGraduationCap className={isActive ? 'text-white' : 'text-slate-500'} />
                  <span>{cls.name || cls.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. SUBJECT-WISE FILTER SECTION (Matching Reference) */}
        <div
          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm mb-8"
          style={{ padding: '24px 28px' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-xl text-white flex items-center justify-center text-base shrink-0 shadow-sm"
                style={{ background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' }}
              >
                <FaBook />
              </span>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-0.5">
                  Subject-wise Filter
                </h3>
                <p className="text-xs text-slate-500 mb-0">Click a subject to find private tutoring</p>
              </div>
            </div>
            {subject && (
              <button
                onClick={() => handleSubjectClick('')}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
              >
                <FiX /> Reset Subject
              </button>
            )}
          </div>

          {/* Subject Cards Grid — Alternating Green & Orange Accents */}
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
            }}
          >
            {subjects.map((sub: any, idx: number) => {
              const isActive = subject.toLowerCase() === sub.name.toLowerCase() || (sub.short && subject.toLowerCase() === sub.short.toLowerCase());
              const isOrange = idx % 2 === 1;
              const IconComp = getSubjectIcon(sub.name);
              return (
                <button
                  key={sub.id || sub.name}
                  type="button"
                  onClick={() => handleSubjectClick(sub.name)}
                  className="p-3 rounded-2xl text-left border transition-all flex items-center gap-2.5 hover:-translate-y-0.5 hover:shadow-md"
                  style={
                    isActive
                      ? {
                          backgroundColor: isOrange ? '#ea580c' : '#14532D',
                          color: '#ffffff',
                          borderColor: isOrange ? '#ea580c' : '#14532D',
                          boxShadow: isOrange ? '0 4px 12px rgba(234, 88, 12, 0.25)' : '0 4px 12px rgba(20, 83, 45, 0.25)',
                        }
                      : {
                          backgroundColor: '#ffffff',
                          color: '#1e293b',
                          borderColor: isOrange ? '#fdba74' : '#86efac',
                        }
                  }
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isActive
                        ? 'rgba(255, 255, 255, 0.2)'
                        : isOrange
                          ? '#fff7ed'
                          : '#ecfdf5',
                      color: isActive ? '#ffffff' : isOrange ? '#ea580c' : '#16a34a',
                    }}
                  >
                    <IconComp className="text-base" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs truncate leading-tight" style={{ color: isActive ? '#ffffff' : '#0f172a' }}>
                      {sub.name}
                    </div>
                    <div
                      className="text-[10.5px] truncate mt-0.5"
                      style={{ color: isActive ? 'rgba(255,255,255,0.85)' : '#64748b' }}
                    >
                      Private Tutor
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. MAIN LISTING & COMPREHENSIVE SIDEBAR FILTERS */}
        <div id="tutor-list" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filters Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="relative overflow-hidden bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm sticky top-6 space-y-4">
              {/* Corner Ribbons: Orange top-left & bottom-right, Green bottom-left */}
              <svg className="pointer-events-none absolute top-0 left-0 h-12 w-12" viewBox="0 0 60 60" fill="none" aria-hidden="true">
                <path d="M0 0H46C22 6 6 22 0 46V0Z" fill="#f97316" />
              </svg>
              <svg className="pointer-events-none absolute bottom-0 left-0 h-12 w-12" viewBox="0 0 60 60" fill="none" aria-hidden="true">
                <path d="M0 60H46C22 54 6 38 0 14V60Z" fill="#16a34a" />
              </svg>
              <svg className="pointer-events-none absolute bottom-0 right-0 h-12 w-12" viewBox="0 0 60 60" fill="none" aria-hidden="true">
                <path d="M60 60H14C38 54 54 38 60 14V60Z" fill="#f97316" />
              </svg>

              <div className="relative z-10 flex justify-between items-center pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm">
                  <FiSliders className="text-emerald-600" />
                  All Filters
                </h3>
                {(query || classLevel || subject || medium || districtId || upazilaId) && (
                  <button
                    onClick={handleClearFilters}
                    className="text-xs text-rose-600 font-bold hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <form onSubmit={handleFilterSubmit} className="relative z-10 space-y-4">
                {/* Keyword / Name Search */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Search Tutor or Keyword
                  </label>
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                    <input
                      type="text"
                      className="input-tl !text-xs !pl-8 !pr-3 !py-2.5 !rounded-xl"
                      placeholder="Tutor name, university or area..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* Class / Level Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Select Class
                  </label>
                  <select
                    className="select-tl !text-xs !px-3 !py-2.5 !rounded-xl"
                    value={classLevel}
                    onChange={(e) => {
                      setClassLevel(e.target.value);
                      fetchTuitions({ class_level: e.target.value });
                    }}
                  >
                    <option value="">All Classes</option>
                    {classLevels.filter(c => c.id).map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Select Subject
                  </label>
                  <select
                    className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      fetchTuitions({ subject: e.target.value });
                    }}
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((s: any) => (
                      <option key={s.id || s.name} value={s.name}>
                        {s.name} ({s.bn_name || ''})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Medium (Bangla/English/Both) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Medium
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: '', label: 'All' },
                      { id: 'Bangla', label: 'Bangla' },
                      { id: 'English', label: 'English' },
                    ].map((med) => {
                      const isActive = medium === med.id;
                      return (
                        <button
                          key={med.id}
                          type="button"
                          onClick={() => handleMediumClick(med.id)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition ${
                            isActive
                              ? 'bg-[#14532D] text-white border-[#14532D]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                          style={isActive ? { backgroundColor: '#14532D', color: '#ffffff' } : {}}
                        >
                          {med.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* District */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    District
                  </label>
                  <SearchableSelect
                    options={districts?.map((d: any) => ({
                      value: d.id,
                      label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                    })) || []}
                    value={districtId}
                    onChange={handleDistrictChange}
                    placeholder="All Districts"
                    searchPlaceholder="Search district..."
                  />
                </div>

                {/* Upazila */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Upazila / Area
                  </label>
                  <SearchableSelect
                    options={upazilas?.map((u: any) => ({
                      value: u.id,
                      label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                    })) || []}
                    value={upazilaId}
                    onChange={handleUpazilaChange}
                    disabled={!districtId || upazilas.length === 0}
                    placeholder="All Upazilas"
                    searchPlaceholder="Search upazila..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#14532D] hover:bg-emerald-900 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <FiSliders />
                  Apply Filters
                </button>
              </form>
            </div>
          </div>

          {/* Tutors Grid */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            {/* Header Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Available Tutors ({tuitions.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Find the best tutor matching your preferred class and subject
                </p>
              </div>
              <Link
                href="/esheba/tutor/join"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl hover:bg-emerald-100 transition self-start sm:self-auto"
              >
                <FaChalkboardTeacher />
                Are you a tutor? Register
              </Link>
            </div>

            {/* Active Filter Pills Bar */}
            {(query || classLevel || subject || medium || districtId || upazilaId) && (
              <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <span className="text-xs font-bold text-slate-500">Active Filters:</span>
                {classLevel && (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                    Class: {classLevel}
                    <button
                      onClick={() => handleClassClick('')}
                      className="hover:text-emerald-950 font-bold ml-1 text-sm"
                    >
                      ×
                    </button>
                  </span>
                )}
                {subject && (
                  <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-800 border border-purple-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                    Subject: {subject}
                    <button
                      onClick={() => handleSubjectClick('')}
                      className="hover:text-purple-950 font-bold ml-1 text-sm"
                    >
                      ×
                    </button>
                  </span>
                )}
                {medium && (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                    Medium: {medium}
                    <button
                      onClick={() => handleMediumClick('')}
                      className="hover:text-amber-950 font-bold ml-1 text-sm"
                    >
                      ×
                    </button>
                  </span>
                )}
                {query && (
                  <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 border border-blue-200 text-xs px-2.5 py-1 rounded-full font-semibold">
                    Search: {query}
                    <button
                      onClick={() => {
                        setQuery('');
                        fetchTuitions({ query: '' });
                      }}
                      className="hover:text-blue-950 font-bold ml-1 text-sm"
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-rose-600 hover:underline ml-auto"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Tutors Listing Cards */}
            {loading ? (
              <CardGridSkeleton count={6} />
            ) : tuitions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {tuitions.map((tutor: any) => {
                  const startingPrice =
                    tutor.prices && tutor.prices.length > 0 ? tutor.prices[0].price : null;

                  // Classes array
                  const tutorClasses = tutor.class_levels
                    ? tutor.class_levels.split(',').map((c: string) => c.trim()).filter(Boolean)
                    : [];

                  // Subjects array
                  const tutorSubjects = tutor.interested_subjects
                    ? tutor.interested_subjects.split(',').map((s: string) => s.trim()).filter(Boolean)
                    : [];

                  return (
                    <div
                      key={tutor.id}
                      className="bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden"
                    >
                      {/* Card Header with Photo & Basic Info */}
                      <div>
                        <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex items-start gap-3">
                          <img
                            src={
                              tutor.image_url ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                tutor.name
                              )}&background=064e3b&color=fff&size=140&bold=true&rounded=true`
                            }
                            alt={tutor.name}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-xs shrink-0"
                            onError={(e: any) => {
                              e.target.onerror = null;
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                tutor.name
                              )}&background=064e3b&color=fff&size=140&bold=true&rounded=true`;
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="font-extrabold text-slate-900 text-sm truncate">
                                {tutor.name}
                              </h4>
                              {tutor.plan?.badge && (
                                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                                  {tutor.plan.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-emerald-700 font-bold truncate mt-0.5">
                              {tutor.qualification || 'Tutor'}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {tutor.institution || 'Top University'}
                            </p>
                          </div>
                        </div>

                        {/* Card Body: Classes & Subjects Details */}
                        <div className="p-4 text-xs space-y-3">
                          {/* Classes Taught Badges */}
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                              Classes Taught:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {tutorClasses.length > 0 ? (
                                tutorClasses.map((clsName: string, i: number) => (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() => handleClassClick(clsName)}
                                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] px-2 py-0.5 rounded-md font-semibold transition"
                                    title="Click to filter by this class"
                                  >
                                    {clsName}
                                  </button>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[11px]">All Primary & Secondary</span>
                              )}
                            </div>
                          </div>

                          {/* Subjects Badges */}
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                              Subjects:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {tutorSubjects.length > 0 ? (
                                tutorSubjects.map((subName: string, i: number) => (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() => handleSubjectClick(subName)}
                                    className="bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-[11px] px-2 py-0.5 rounded-md font-semibold transition"
                                    title="Click to filter by this subject"
                                  >
                                    {subName}
                                  </button>
                                ))
                              ) : (
                                <span className="text-slate-400 text-[11px]">General Subjects</span>
                              )}
                            </div>
                          </div>

                          {/* Location & Medium */}
                          <div className="pt-1 flex items-center justify-between text-slate-500 text-[11px]">
                            <div className="flex items-center gap-1 truncate">
                              <FiMapPin className="text-rose-500 text-xs shrink-0" />
                              <span className="truncate">
                                {tutor.upazila?.name ? `${tutor.upazila.name}, ` : ''}
                                {tutor.district?.name || 'Rangpur'}
                              </span>
                            </div>
                            {tutor.medium && (
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium shrink-0">
                                {tutor.medium}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Pricing & CTA */}
                      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            Starting Fee
                          </span>
                          <span className="text-sm font-extrabold text-emerald-800">
                            {startingPrice
                              ? `৳ ${Number(startingPrice).toLocaleString()}`
                              : 'Negotiable'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/esheba/tuitions/${tutor.id}`}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition"
                          >
                            Profile
                          </Link>
                          <button
                            onClick={() => openRequestModal(tutor)}
                            className="bg-[#14532D] hover:bg-emerald-900 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-xs"
                          >
                            Hire Now
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
                <FiSearch className="text-5xl text-emerald-500/50 mx-auto mb-3" />
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  No Tutors Found
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mb-4 max-w-sm mx-auto">
                  No tutors are currently listed for your selected class or subject. Try selecting other classes or subjects.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="bg-[#14532D] text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-emerald-900 transition"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. REQUEST TUTOR MODAL */}
      {selectedTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedTutor(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4 pb-3 border-b">
              <img
                src={
                  selectedTutor.image_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    selectedTutor.name
                  )}&background=064e3b&color=fff&size=100&bold=true&rounded=true`
                }
                alt={selectedTutor.name}
                className="w-12 h-12 rounded-2xl object-cover border"
              />
              <div>
                <h3 className="font-bold text-slate-900 text-base">{selectedTutor.name}</h3>
                <p className="text-xs text-emerald-700 font-semibold">
                  {selectedTutor.institution || selectedTutor.qualification}
                </p>
              </div>
            </div>

            {requestSuccess ? (
              <div className="text-center py-6">
                <FiCheckCircle className="text-emerald-600 text-5xl mx-auto mb-2" />
                <h4 className="text-lg font-bold text-slate-900 mb-1">
                  Request Sent Successfully!
                </h4>
                <p className="text-xs text-slate-600 mb-4">
                  Your contact details and tuition request have been shared with the tutor. They will contact you shortly.
                </p>
                <button
                  onClick={() => setSelectedTutor(null)}
                  className="bg-[#14532D] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-900 transition"
                >
                  OK
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-3.5">
                <h4 className="font-bold text-slate-900 text-sm">Tuition Request Form</h4>

                {requestError && (
                  <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">
                    {requestError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="Guardian or student name..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Class *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqClass}
                      onChange={(e) => setReqClass(e.target.value)}
                      placeholder="e.g. Class 9"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Subjects *
                    </label>
                    <input
                      type="text"
                      required
                      value={reqSubjects}
                      onChange={(e) => setReqSubjects(e.target.value)}
                      placeholder="e.g. Physics, Math"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Message or Special Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={reqMessage}
                    onChange={(e) => setReqMessage(e.target.value)}
                    placeholder="Days per week, preferred time & area..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#14532D] hover:bg-emerald-900 text-white font-bold py-3 rounded-xl text-xs sm:text-sm transition disabled:opacity-50 mt-2 shadow-sm"
                >
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TuitionsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading tutors...</div>}>
      <TuitionsContent />
    </Suspense>
  );
}
