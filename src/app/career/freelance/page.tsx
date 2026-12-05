"use client";

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  FiSearch,
  FiStar,
  FiPlusCircle,
  FiCheckCircle,
  FiX,
  FiArrowLeft,
  FiClock,
} from 'react-icons/fi';

interface Gig {
  id: number;
  title: string;
  freelancer: string;
  rating: number;
  reviews: number;
  startingPrice: number;
  deliveryDays: string;
  category: string;
  badge: string;
  description: string;
}

const INITIAL_GIGS: Gig[] = [
  {
    id: 1,
    title: 'প্রফেশনাল ওয়ার্ডপ্রেস ও ই-কমার্স ওয়েবসাইট সেটআপ',
    freelancer: 'আরিফুল ইসলাম',
    rating: 4.9,
    reviews: 42,
    startingPrice: 5000,
    deliveryDays: '৫ দিন',
    category: 'ওয়েব ডেভেলপমেন্ট',
    badge: 'টপ রেটেড',
    description: 'রেসপন্সিভ ই-কমার্স ওয়েবসাইট, বিকাশ/নগদ পেমেন্ট গেটওয়ে এবং এসইও অপ্টিমাইজড ডিজাইন।',
  },
  {
    id: 2,
    title: 'সোশ্যাল মিডিয়া ব্যানার ও ফেসবুক পোস্ট ডিজাইন',
    freelancer: 'নাদিয়া সুলতানা',
    rating: 4.8,
    reviews: 29,
    startingPrice: 1500,
    deliveryDays: '২ দিন',
    category: 'গ্রাফিক্স',
    badge: 'লেভেল ২',
    description: 'ব্র্যান্ডের সাথে মানানসই আধুনিক সোশ্যাল মিডিয়া ক্রিয়েটিভ এবং প্রিন্ট-রেডি ফাইল।',
  },
  {
    id: 3,
    title: 'ইউটিউব ও ফেসবুক ভিডিও এডিটিং ও কালার গ্রেডিং',
    freelancer: 'মেহেদী হাসান',
    rating: 5.0,
    reviews: 18,
    startingPrice: 2500,
    deliveryDays: '৩ দিন',
    category: 'ভিডিও এডিটিং',
    badge: 'টপ রেটেড',
    description: 'মোশন গ্রাফিক্স, সাবটাইটেল এবং সাউন্ড ডিজাইনসহ প্রফেশনাল ভিডিও এডিটিং।',
  },
  {
    id: 4,
    title: 'বাংলা ও ইংরেজি কনটেন্ট রাইটিং এবং ব্লগ এসইও',
    freelancer: 'শাফায়েত আহমেদ',
    rating: 4.9,
    reviews: 35,
    startingPrice: 1000,
    deliveryDays: '২ দিন',
    category: 'কনটেন্ট রাইটিং',
    badge: 'লেভেল ২',
    description: '১০০% ইউনিক, রিসার্চ-ভিত্তিক এবং এসইও-ফ্রেন্ডলি আর্টিকেল ও প্রোডাক্ট ডিসক্রিপশন।',
  },
];

export default function CareerFreelancePage() {
  const [gigs, setGigs] = useState<Gig[]>(INITIAL_GIGS);
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [hireGig, setHireGig] = useState<Gig | null>(null);
  const [hireSent, setHireSent] = useState(false);
  const [hireForm, setHireForm] = useState({ name: '', phone: '', budget: '', brief: '' });

  const [showPostGig, setShowPostGig] = useState(false);
  const [newGig, setNewGig] = useState({
    title: '',
    freelancer: '',
    startingPrice: '',
    deliveryDays: '৩ দিন',
    category: 'ওয়েব ডেভেলপমেন্ট',
    description: '',
  });

  const categories = ['all', 'ওয়েব ডেভেলপমেন্ট', 'গ্রাফিক্স', 'ভিডিও এডিটিং', 'কনটেন্ট রাইটিং'];

  const filtered = useMemo(() => {
    return gigs.filter((g) => {
      if (selectedCat !== 'all' && g.category !== selectedCat) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return g.title.toLowerCase().includes(q) || g.freelancer.toLowerCase().includes(q);
      }
      return true;
    });
  }, [gigs, selectedCat, search]);

  const handleHireSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHireSent(true);
  };

  const handleCreateGig = (e: React.FormEvent) => {
    e.preventDefault();
    setGigs((prev) => [
      {
        id: Date.now(),
        title: newGig.title,
        freelancer: newGig.freelancer,
        rating: 5.0,
        reviews: 1,
        startingPrice: Number(newGig.startingPrice) || 1500,
        deliveryDays: newGig.deliveryDays,
        category: newGig.category,
        badge: 'নতুন',
        description: newGig.description,
      },
      ...prev,
    ]);
    setShowPostGig(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      <div
        className="w-full text-white py-10 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-teal-100 hover:text-white mb-3">
            <FiArrowLeft /> হোম পেজে ফিরে যান
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 mb-2">
                💻 ফ্রিল্যান্সার মার্কেটপ্লেস
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">দক্ষ ফ্রিল্যান্সার খুঁজুন ও প্রজেক্ট অর্ডার করুন</h1>
              <p className="text-xs sm:text-sm text-teal-100 mb-0">
                ডিজাইন, ডেভেলপমেন্ট, ভিডিও এডিটিং ও কনটেন্ট রাইটিংয়ের জন্য দেশি ফ্রিল্যান্সারদের সরাসরি হায়ার করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostGig(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow cursor-pointer"
            >
              <FiPlusCircle /> ফ্রিল্যান্সার সার্ভিস (Gig) যোগ করুন
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="সার্ভিস বা ফ্রিল্যান্সারের নাম খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-xs sm:text-sm outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto w-full md:w-auto">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCat(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap border cursor-pointer ${
                  selectedCat === c
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {c === 'all' ? 'সকল ক্যাটাগরি' : c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((gig) => (
            <div key={gig.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {gig.category}
                  </span>
                  <span className="text-[10px] font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    {gig.badge}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 mb-1.5 leading-snug">{gig.title}</h3>
                <p className="text-[11px] text-slate-500 line-clamp-2 mb-3">{gig.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-600 mb-3">
                  <span className="font-bold">{gig.freelancer}</span>
                  <span className="flex items-center gap-1 font-bold text-amber-600">
                    <FiStar className="fill-amber-400 text-amber-400" /> {gig.rating} ({gig.reviews})
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">শুরু মাত্র</span>
                  <span className="text-base font-black text-teal-800">৳{gig.startingPrice.toLocaleString()}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHireSent(false);
                    setHireGig(gig);
                  }}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  হায়ার করুন
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hire Modal */}
      {hireGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 mb-0">অর্ডার / প্রজেক্ট রিকোয়েস্ট</h3>
              <button type="button" onClick={() => setHireGig(null)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            {hireSent ? (
              <div className="py-6 text-center space-y-3">
                <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                <h4 className="text-base font-extrabold text-slate-900">প্রজেক্ট রিকোয়েস্ট পাঠানো হয়েছে!</h4>
                <p className="text-xs text-slate-500">{hireGig.freelancer} শীঘ্রই আপনার সাথে যোগাযোগ করবেন।</p>
                <button type="button" onClick={() => setHireGig(null)} className="rounded-xl bg-teal-700 text-white px-5 py-2 text-xs font-bold cursor-pointer">
                  বন্ধ করুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleHireSubmit} className="space-y-3 text-xs">
                <p className="font-bold text-teal-800 mb-1">{hireGig.title}</p>
                <input type="text" required placeholder="আপনার নাম *" value={hireForm.name} onChange={(e) => setHireForm({ ...hireForm, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="tel" required placeholder="মোবাইল নম্বর *" value={hireForm.phone} onChange={(e) => setHireForm({ ...hireForm, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="text" placeholder={`বাজেট (শুরু ৳${hireGig.startingPrice})`} value={hireForm.budget} onChange={(e) => setHireForm({ ...hireForm, budget: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <textarea rows={3} required placeholder="প্রজেক্টের বিস্তারিত লিখুন *" value={hireForm.brief} onChange={(e) => setHireForm({ ...hireForm, brief: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <button type="submit" className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 font-bold cursor-pointer">
                  অর্ডার কনফার্ম করুন
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Post Gig Modal */}
      {showPostGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 mb-0">নতুন ফ্রিল্যান্সিং সার্ভিস (Gig) যোগ করুন</h3>
              <button type="button" onClick={() => setShowPostGig(false)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            <form onSubmit={handleCreateGig} className="space-y-3 text-xs">
              <input type="text" required placeholder="সার্ভিসের শিরোনাম *" value={newGig.title} onChange={(e) => setNewGig({ ...newGig, title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <input type="text" required placeholder="আপনার নাম *" value={newGig.freelancer} onChange={(e) => setNewGig({ ...newGig, freelancer: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <select value={newGig.category} onChange={(e) => setNewGig({ ...newGig, category: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5">
                <option value="ওয়েব ডেভেলপমেন্ট">ওয়েব ডেভেলপমেন্ট</option>
                <option value="গ্রাফিক্স">গ্রাফিক্স</option>
                <option value="ভিডিও এডিটিং">ভিডিও এডিটিং</option>
                <option value="কনটেন্ট রাইটিং">কনটেন্ট রাইটিং</option>
              </select>
              <input type="number" required placeholder="শুরুর মূল্য (৳) *" value={newGig.startingPrice} onChange={(e) => setNewGig({ ...newGig, startingPrice: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <textarea rows={3} required placeholder="সার্ভিস বিবরণ *" value={newGig.description} onChange={(e) => setNewGig({ ...newGig, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <button type="submit" className="w-full rounded-xl bg-teal-700 text-white py-2.5 font-bold cursor-pointer">
                গিগ পাবলিশ করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
