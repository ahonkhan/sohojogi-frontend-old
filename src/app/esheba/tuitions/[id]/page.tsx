"use client";

import React, { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { tuitionApi } from '@/lib/api';
import {
  FiArrowLeft,
  FiMapPin,
  FiCheckCircle,
  FiUser,
  FiBook,
  FiAward,
  FiBriefcase,
  FiDollarSign,
  FiSend,
  FiCheck,
} from 'react-icons/fi';
import { FaGraduationCap, FaChalkboardTeacher, FaLanguage } from 'react-icons/fa';

function TutorProfileContent({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const id = unwrappedParams.id;

  const [tutor, setTutor] = useState<any | null>(null);
  const [similarTutors, setSimilarTutors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Request form state
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [subjects, setSubjects] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    tuitionApi.getById(id)
      .then(data => {
        if (data.tutor) {
          setTutor(data.tutor);
          setSimilarTutors(data.similar_tutors || []);
          if (data.tutor.class_levels) {
            setClassLevel(data.tutor.class_levels.split(',')[0].trim());
          }
          if (data.tutor.interested_subjects) {
            setSubjects(data.tutor.interested_subjects.split(',')[0].trim());
          }
        } else {
          setError('শিক্ষকের প্রোফাইল পাওয়া যায়নি।');
        }
      })
      .catch(err => {
        console.error(err);
        setError('শিক্ষকের তথ্য লোড করতে সমস্যা হয়েছে।');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutor) return;
    setSubmitting(true);
    setRequestError('');
    try {
      await tuitionApi.requestTutor(tutor.id, {
        contact_name: contactName,
        phone,
        class_level: classLevel,
        subjects,
        message,
      });
      setRequestSuccess(true);
      setContactName('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setRequestError(err.response?.data?.message || 'রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-500 font-semibold text-sm">শিক্ষকের প্রোফাইল লোড হচ্ছে...</span>
        </div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center py-20 px-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border shadow-sm">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-black">!</div>
          <h2 className="text-lg font-bold text-slate-800 mb-2">{error || 'Tutor not found'}</h2>
          <p className="text-xs text-slate-500 mb-6">অনুরোধকৃত শিক্ষকের প্রোফাইলটি এই মুহূর্তে সক্রিয় নেই।</p>
          <Link href="/esheba/tuitions" className="bg-[#14532D] text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-emerald-900 transition">
            টিউটর তালিকায় ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-20">
      {/* Top Banner Header */}
      <div
        className="w-full text-white py-12 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #14532D 0%, #15803d 50%, #047857 100%)' }}
      >
        <div className="max-w-6xl mx-auto">
          <Link
            href="/esheba/tuitions"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> সকল টিউটর তালিকায় ফিরুন
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={
                  tutor.image_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    tutor.name
                  )}&background=064e3b&color=fff&size=200&bold=true`
                }
                alt={tutor.name}
                className="w-20 h-20 md:w-24 md:h-24 rounded-3xl object-cover border-4 border-white/20 shadow-md"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-white" style={{ color: '#ffffff' }}>
                    {tutor.name}
                  </h1>
                  {tutor.plan?.badge && (
                    <span className="bg-amber-400 text-slate-900 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {tutor.plan.badge}
                    </span>
                  )}
                </div>
                <p className="text-emerald-200 font-bold text-xs md:text-sm mt-0.5">
                  {tutor.qualification || 'শিক্ষক / টিউটর'}
                </p>
                <p className="text-emerald-100/90 text-xs mt-1 flex items-center gap-1.5">
                  <FaGraduationCap />
                  {tutor.institution || 'শীর্ষ বিশ্ববিদ্যালয়'} • {tutor.department || 'General'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 md:justify-end">
              {tutor.district && (
                <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs px-3.5 py-1.5 rounded-full border border-white/20 backdrop-blur-xs">
                  <FiMapPin className="text-amber-300" />
                  {tutor.upazila ? `${tutor.upazila.name}, ` : ''}{tutor.district.name}
                </span>
              )}
              {tutor.medium && (
                <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs px-3.5 py-1.5 rounded-full border border-white/20 backdrop-blur-xs">
                  <FaLanguage />
                  {tutor.medium} মাধ্যম
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-200 text-xs px-3.5 py-1.5 rounded-full border border-emerald-400/30">
                <FiCheckCircle className="text-emerald-300" />
                ভেরিফাইড শিক্ষক
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-6xl mx-auto px-4 -mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Tutor Details */}
          <div className="lg:col-span-8 space-y-6">
            {/* Bio Section */}
            {tutor.about_me && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 text-base mb-3 flex items-center gap-2">
                  <FiUser className="text-[#14532D]" />
                  শিক্ষকের পরিচিতি ও পাঠদান পদ্ধতি
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                  {tutor.about_me}
                </p>
              </div>
            )}

            {/* Preferred Subjects & Classes */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                <FaChalkboardTeacher className="text-[#14532D]" />
                পাঠদানের বিষয় ও শ্রেণী স্পেশালাইজেশন
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1.5 font-bold uppercase tracking-wider">যেসব বিষয় পড়ান:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.interested_subjects ? (
                      tutor.interested_subjects.split(',').map((sub: string, idx: number) => (
                        <span key={idx} className="bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-lg border border-emerald-200">
                          {sub.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">সকল সাধারণ বিষয়</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1.5 font-bold uppercase tracking-wider">শ্রেণীসমূহ (Class Levels):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.class_levels ? (
                      tutor.class_levels.split(',').map((lvl: string, idx: number) => (
                        <span key={idx} className="bg-slate-100 text-slate-800 font-bold px-2.5 py-1 rounded-lg border border-slate-200">
                          {lvl.trim()}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">সকল শ্রেণী</span>
                    )}
                  </div>
                </div>
                <div className="md:col-span-2 pt-3 border-t border-slate-100">
                  <span className="text-slate-400 block mb-1 font-bold uppercase tracking-wider">যেসব এলাকায় গিয়ে পড়াতে পারবেন:</span>
                  <p className="text-slate-700 font-semibold">{tutor.teaching_area || `${tutor.upazila?.name || ''}, ${tutor.district?.name || 'রংপুর'}`}</p>
                </div>
              </div>
            </div>

            {/* Pricing & Fees Breakdown */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                <FiDollarSign className="text-emerald-700" />
                টিউশন পারিশ্রমিক ও রেটচার্ট
              </h3>
              {tutor.prices && tutor.prices.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tutor.prices.map((pr: any) => (
                    <div key={pr.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between hover:border-emerald-400 transition">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{pr.title}</h4>
                          <span className="text-xs text-slate-500">{pr.subject || 'All Subjects'}</span>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 font-black text-sm px-2.5 py-1 rounded-xl">
                          ৳ {Number(pr.price).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                        <span>{pr.days_per_week || '৩-৪ দিন / সপ্তাহ'}</span>
                        <span className="font-bold text-emerald-800">{pr.duration_type || 'মাসিক'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center text-slate-500 text-xs">
                  শিক্ষার্থীর ক্লাস ও দূরত্ব অনুযায়ী পারিশ্রমিক আলোচনা সাপেক্ষ। বিস্তারিত জানতে সরাসরি রিকোয়েস্ট পাঠান।
                </div>
              )}
            </div>

            {/* Educational Background */}
            {tutor.educations && tutor.educations.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <FaGraduationCap className="text-[#14532D]" />
                  শিক্ষাগত যোগ্যতা
                </h3>
                <div className="space-y-3">
                  {tutor.educations.map((edu: any) => (
                    <div key={edu.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                      <div>
                        <h5 className="font-bold text-slate-900">{edu.degree_name}</h5>
                        <p className="text-slate-500 mt-0.5">{edu.institution}</p>
                      </div>
                      <div className="text-right">
                        {edu.result && <span className="font-bold text-emerald-800 block">{edu.result}</span>}
                        {edu.passing_year && <span className="text-slate-400">{edu.passing_year}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Request Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg">
              <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-lg">
                  <FiSend />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">টিউশন রিকোয়েস্ট পাঠান</h3>
                  <p className="text-[11px] text-slate-500">{tutor.name}-এর সাথে যোগাযোগ করুন</p>
                </div>
              </div>

              {requestSuccess ? (
                <div className="text-center py-6">
                  <FiCheckCircle className="text-5xl text-emerald-600 mx-auto mb-2" />
                  <h4 className="font-extrabold text-slate-900 text-base mb-1">রিকোয়েস্ট সফলভাবে পাঠানো হয়েছে!</h4>
                  <p className="text-xs text-slate-600 mb-5 leading-relaxed">
                    আপনার অনুসন্ধান শিক্ষকের নিকট পৌঁছে দেওয়া হয়েছে। আমাদের প্রতিনিধি এবং শিক্ষক দ্রুত যোগাযোগ করবেন।
                  </p>
                  <button
                    onClick={() => setRequestSuccess(false)}
                    className="text-xs text-emerald-800 font-bold hover:underline"
                  >
                    আরেকটি রিকোয়েস্ট পাঠান
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3.5">
                  {requestError && (
                    <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                      {requestError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">আপনার নাম *</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={e => setContactName(e.target.value)}
                      placeholder="অভিভাবক বা শিক্ষার্থীর নাম..."
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="017xxxxxxxx"
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">শ্রেণী *</label>
                      <input
                        type="text"
                        required
                        value={classLevel}
                        onChange={e => setClassLevel(e.target.value)}
                        placeholder="যেমন: Class 9"
                        className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">বিষয় *</label>
                      <input
                        type="text"
                        required
                        value={subjects}
                        onChange={e => setSubjects(e.target.value)}
                        placeholder="যেমন: Math, Physics"
                        className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">বার্তা বা এলাকা সম্পর্কে</label>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      placeholder="বাসার এলাকা, সময় ইত্যাদি..."
                      className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#14532D] hover:bg-emerald-900 text-white font-bold py-3 rounded-xl text-xs transition disabled:opacity-50 mt-2 shadow-sm"
                  >
                    {submitting ? 'পাঠানো হচ্ছে...' : 'হায়ার রিকোয়েস্ট পাঠান →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TutorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400">Loading profile...</div>}>
      <TutorProfileContent params={params} />
    </Suspense>
  );
}
