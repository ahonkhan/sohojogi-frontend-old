"use client";

import { careerApi } from '@/lib/api';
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
    title: 'Professional WordPress & E-Commerce Website Setup',
    freelancer: 'Ariful Islam',
    rating: 4.9,
    reviews: 42,
    startingPrice: 5000,
    deliveryDays: '5 days',
    category: 'Web Development',
    badge: 'Top Rated',
    description: 'Responsive e-commerce website with bKash/Nagad payment gateway and SEO-optimized design.',
  },
  {
    id: 2,
    title: 'Social Media Banner & Facebook Post Design',
    freelancer: 'Nadia Sultana',
    rating: 4.8,
    reviews: 29,
    startingPrice: 1500,
    deliveryDays: '2 days',
    category: 'Graphics',
    badge: 'Level 2',
    description: 'Modern, on-brand social media creatives and print-ready files.',
  },
  {
    id: 3,
    title: 'YouTube & Facebook Video Editing and Color Grading',
    freelancer: 'Mehedi Hasan',
    rating: 5.0,
    reviews: 18,
    startingPrice: 2500,
    deliveryDays: '3 days',
    category: 'Video Editing',
    badge: 'Top Rated',
    description: 'Professional video editing including motion graphics, subtitles, and sound design.',
  },
  {
    id: 4,
    title: 'Bangla & English Content Writing and Blog SEO',
    freelancer: 'Shafayet Ahmed',
    rating: 4.9,
    reviews: 35,
    startingPrice: 1000,
    deliveryDays: '2 days',
    category: 'Content Writing',
    badge: 'Level 2',
    description: '100% unique, research-based, and SEO-friendly articles and product descriptions.',
  },
];

export default function CareerFreelancePage() {
  const [gigs, setGigs] = useState<Gig[]>([]);
  React.useEffect(() => {
    careerApi.getGigs().then((data) => setGigs(Array.isArray(data) ? data.map((g: any) => ({ id: g.id, title: g.title, freelancer: g.seller_name || 'Freelancer', rating: Number(g.rating || 5), reviews: Number(g.orders_count || 0), startingPrice: Number(String(g.budget || '0').replace(/[^0-9.]/g, '')) || 0, deliveryDays: g.delivery_time || '3 Days', category: g.category || 'General', badge: 'Verified', description: g.description || '' })) : [])).catch(() => setGigs([]));
  }, []);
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
    deliveryDays: '3 days',
    category: 'Web Development',
    description: '',
  });

  const categories = ['all', 'Web Development', 'Graphics', 'Video Editing', 'Content Writing'];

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

  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hireGig) return;
    try {
      await careerApi.hireGig(hireGig.id, {
        client_name: 'Client',
        phone: 'N/A',
        project_details: 'Hire request from Freelance Marketplace',
      });
      setHireSent(true);
    } catch {
      alert('Failed to send hire request. Please try again.');
    }
  };

  const handleCreateGig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await careerApi.postGig({
        title: newGig.title,
        seller_name: newGig.freelancer,
        category: newGig.category,
        budget: String(newGig.startingPrice || 1500),
        delivery_time: newGig.deliveryDays,
        description: newGig.description,
      });
      alert('Gig submitted for admin approval. It will appear live once approved.');
      setShowPostGig(false);
    } catch {
      alert('Failed to submit gig. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">
      <div
        className="w-full text-white py-10 px-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-teal-100 hover:text-white mb-3">
            <FiArrowLeft /> Back to Home
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300 mb-2">
                💻 Freelancer Marketplace
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">Find Skilled Freelancers & Order Projects</h1>
              <p className="text-xs sm:text-sm text-teal-100 mb-0">
                Directly hire local freelancers for design, development, video editing, and content writing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPostGig(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold shadow cursor-pointer"
            >
              <FiPlusCircle /> Add Freelancer Service (Gig)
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
              placeholder="Search services or freelancer name..."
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
                {c === 'all' ? 'All Categories' : c}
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
                  <span className="text-[10px] text-slate-400 block">Starting at</span>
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
                  Hire Now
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
              <h3 className="text-base font-black text-slate-900 mb-0">Order / Project Request</h3>
              <button type="button" onClick={() => setHireGig(null)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            {hireSent ? (
              <div className="py-6 text-center space-y-3">
                <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
                <h4 className="text-base font-extrabold text-slate-900">Project request sent!</h4>
                <p className="text-xs text-slate-500">{hireGig.freelancer} will contact you shortly.</p>
                <button type="button" onClick={() => setHireGig(null)} className="rounded-xl bg-teal-700 text-white px-5 py-2 text-xs font-bold cursor-pointer">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleHireSubmit} className="space-y-3 text-xs">
                <p className="font-bold text-teal-800 mb-1">{hireGig.title}</p>
                <input type="text" required placeholder="Your Name *" value={hireForm.name} onChange={(e) => setHireForm({ ...hireForm, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="tel" required placeholder="Mobile Number *" value={hireForm.phone} onChange={(e) => setHireForm({ ...hireForm, phone: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <input type="text" placeholder={`Budget (starting ৳${hireGig.startingPrice})`} value={hireForm.budget} onChange={(e) => setHireForm({ ...hireForm, budget: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <textarea rows={3} required placeholder="Describe your project details *" value={hireForm.brief} onChange={(e) => setHireForm({ ...hireForm, brief: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
                <button type="submit" className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 font-bold cursor-pointer">
                  Confirm Order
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
              <h3 className="text-base font-black text-slate-900 mb-0">Add New Freelance Service (Gig)</h3>
              <button type="button" onClick={() => setShowPostGig(false)} className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center cursor-pointer">
                <FiX />
              </button>
            </div>
            <form onSubmit={handleCreateGig} className="space-y-3 text-xs">
              <input type="text" required placeholder="Service Title *" value={newGig.title} onChange={(e) => setNewGig({ ...newGig, title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <input type="text" required placeholder="Your Name *" value={newGig.freelancer} onChange={(e) => setNewGig({ ...newGig, freelancer: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <select value={newGig.category} onChange={(e) => setNewGig({ ...newGig, category: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5">
                <option value="Web Development">Web Development</option>
                <option value="Graphics">Graphics</option>
                <option value="Video Editing">Video Editing</option>
                <option value="Content Writing">Content Writing</option>
              </select>
              <input type="number" required placeholder="Starting Price (৳) *" value={newGig.startingPrice} onChange={(e) => setNewGig({ ...newGig, startingPrice: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <textarea rows={3} required placeholder="Service Description *" value={newGig.description} onChange={(e) => setNewGig({ ...newGig, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
              <button type="submit" className="w-full rounded-xl bg-teal-700 text-white py-2.5 font-bold cursor-pointer">
                Publish Gig
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
