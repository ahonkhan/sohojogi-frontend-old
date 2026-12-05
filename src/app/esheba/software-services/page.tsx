"use client";

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Modal, { ModalCloseButton } from '@/components/common/Modal';

interface ServicePackage {
  title: string;
  price: string;
  duration: string;
  features: string[];
  popular?: boolean;
}

interface TechCategory {
  id: string;
  title: string;
  bnTitle: string;
  icon: string;
  description: string;
  packages: ServicePackage[];
}

const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'website-development',
    title: 'Website Development',
    bnTitle: 'ওয়েবসাইট ডেভেলপমেন্ট',
    icon: 'code',
    description: 'ব্যবসায়িক, ই-কমার্স ও পার্সোনাল পোর্টফোলিও ওয়েবসাইটের আধুনিক, রেসপনসিভ ও এসইও ফ্রেন্ডলি সল্যুশন।',
    packages: [
      {
        title: 'স্টার্টার বিজনেস',
        price: '৳ ১২,০০০',
        duration: '৫-৭ দিন',
        features: ['৫টি ডায়নামিক পেজ', 'মোবাইল রেসপনসিভ ডিজাইন', 'হোয়াটসঅ্যাপ চ্যাট ইন্টিগ্রেশন', 'ফ্রি ডোমেইন ও হোস্টিং সাপোর্ট', '১ মাস ফ্রি টেকনিক্যাল সাপোর্ট'],
      },
      {
        title: 'প্রফেশনাল ই-কমার্স',
        price: '৳ ২৫,০০০',
        duration: '১০-১৫ দিন',
        popular: true,
        features: ['আনলিমিটেড প্রোডাক্ট আপলোড', 'বিকাশ/নগদ পেমেন্ট গেটওয়ে', 'অর্ডার ট্র্যাকিং ও ইনভয়েস', 'কাস্টমার অ্যাকাউন্ট প্যানেল', '৩ মাস ফ্রি মেইনটেন্যান্স'],
      },
      {
        title: 'কাস্টম এন্টারপ্রাইজ',
        price: 'আলোচনা সাপেক্ষে',
        duration: '১৫-৩০ দিন',
        features: ['কাস্টম ফ্রেমওয়ার্ক (Next.js/Laravel)', 'হাই সিকিউরিটি আর্কিটেকচার', 'মাল্টি-ভেন্ডর বা ইআরপি ফিচার', 'ডেডিকেটেড প্রজেক্ট ম্যানেজার', '৬ মাস প্রায়োরিটি সাপোর্ট'],
      },
    ],
  },
  {
    id: 'software-development',
    title: 'Software Development',
    bnTitle: 'কাস্টম সফটওয়্যার তৈরি',
    icon: 'window',
    description: 'হাসপাতাল, ডায়াগনস্টিক, ফার্মেসি, স্কুল-কলেজ ও রিটেইল শপের জন্য ফুল-স্ট্যাক কাস্টম ম্যানেজমেন্ট সফটওয়্যার।',
    packages: [
      {
        title: 'পয়েন্ট অব সেলস (POS)',
        price: '৳ ১৫,০০০',
        duration: '৩-৫ দিন',
        features: ['বারকোড স্ক্যানার ও রসিদ প্রিন্টিং', 'দৈনিক বিক্রি ও লাভ-ক্ষতির হিসাব', 'স্টক ও ইনভেন্টরি এলার্ট', 'অফলাইন ও অনলাইন ব্যাকআপ'],
      },
      {
        title: 'হসপিটাল / ডায়াগনস্টিক ERP',
        price: '৳ ৪০,০০০',
        duration: '১৫-২০ দিন',
        popular: true,
        features: ['রোগীর ডিজিটাল সিরিয়াল ও ফাইল', 'ডাক্তারের প্রেসক্রিপশন মডিউল', 'ল্যাব টেস্ট রিপোর্টিং ও বিলিং', 'অ্যাকাউন্টিং ও স্টাফ রোল ম্যানেজমেন্ট'],
      },
      {
        title: 'কাস্টম ইআরপি সল্যুশন',
        price: 'আলোচনা সাপেক্ষে',
        duration: 'প্রজেক্ট অনুযায়ী',
        features: ['ক্লাউড হোস্টেড আর্কিটেকচার', 'রিয়েল-টাইম ডাটাবেস সিঙ্ক', 'কাস্টম রিপোর্টিং ও অ্যানালিটিক্স', '২৪/৭ ডেডিকেটেড টেকনিক্যাল টিম'],
      },
    ],
  },
  {
    id: 'mobile-app-development',
    title: 'Mobile App Development',
    bnTitle: 'মোবাইল অ্যাপ ডেভেলপমেন্ট',
    icon: 'smartphone',
    description: 'অ্যান্ড্রয়েড এবং আইওএস উভয় প্ল্যাটফর্মের জন্য আধুনিক ও মসৃণ পারফরম্যান্সের নেটিভ ও হাইব্রিড অ্যাপস।',
    packages: [
      {
        title: 'অ্যান্ড্রয়েড বেসিক অ্যাপ',
        price: '৳ ২০,০০০',
        duration: '১০-১২ দিন',
        features: ['অ্যান্ড্রয়েড প্লে স্টোর রেডি', 'পুশ নোটিফিকেশন সিস্টেম', 'ব্যবহারকারী প্রোফাইল ও অথ', 'অফলাইন ক্যাশিং সুবিধা'],
      },
      {
        title: 'ক্রস-প্ল্যাটফর্ম (iOS + Android)',
        price: '৳ ৪৫,০০০',
        duration: '২০-২৫ দিন',
        popular: true,
        features: ['Flutter / React Native টেকনোলজি', 'প্লে স্টোর ও অ্যাপ স্টোর আপলোড', 'পেমেন্ট গেটওয়ে ইন্টিগ্রেশন', 'রিয়েল-টাইম লাইভ ট্র্যাকিং'],
      },
    ],
  },
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    bnTitle: 'গ্রাফিক ডিজাইন ও ব্র্যান্ডিং',
    icon: 'draw',
    description: 'লোগো ডিজাইন, ব্র্যান্ডিং কিট, সোশ্যাল মিডিয়া পোস্টার ও প্রিন্ট মিডিয়ার জন্য প্রিমিয়াম ভিজ্যুয়াল ক্রিয়েটিভ।',
    packages: [
      {
        title: 'ব্র্যান্ড আইডেন্টিটি কিট',
        price: '৳ ৫,০০০',
        duration: '২-৩ দিন',
        features: ['৩টি প্রিমিয়াম লোগো কনসেপ্ট', 'ভিজিটিং কার্ড ও লেটারহেড', 'সোশ্যাল মিডিয়া ব্যানার ও ডিপি', 'ভেক্টর সোর্স ফাইল (AI/PSD/PNG)'],
      },
      {
        title: 'সোশ্যাল মিডিয়া গ্রোথ প্যাক',
        price: '৳ ৮,০০০',
        duration: 'মাসিক',
        popular: true,
        features: ['১৫টি প্রিমিয়াম সোশ্যাল পোস্টার', '২টি মোশন গ্রাফিক্স/রিলস ভিডিও', 'বিজ্ঞাপনের জন্য অপ্টিমাইজড কপি', 'হাই-রেজ্যুলেশন এক্সপোর্ট ফাইল'],
      },
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    bnTitle: 'ডিজিটাল মার্কেটিং ও এসইও',
    icon: 'campaign',
    description: 'গুগল অ্যাডস, সার্চ ইঞ্জিন অপ্টিমাইজেশন (SEO) এবং কনটেন্ট মার্কেটিংয়ের মাধ্যমে আপনার ব্যবসার বিক্রয় বৃদ্ধি করুন।',
    packages: [
      {
        title: 'লোকাল এসইও বুস্ট',
        price: '৳ ৭,৫০০',
        duration: 'মাসিক',
        features: ['গুগল ম্যাপ বিজনেসে শীর্ষস্থান', 'লোকাল সার্চ কি-ওয়ার্ড র‍্যাঙ্কিং', 'কাস্টমার রিভিউ অপ্টিমাইজেশন', 'অন-পেজ এসইও ফিক্স'],
      },
      {
        title: 'ফুল ফানেল মার্কেটিং',
        price: '৳ ১৮,০০০',
        duration: 'মাসিক',
        popular: true,
        features: ['গুগল সার্চ ও ডিসপ্লে অ্যাডস', 'কনভার্সন ট্র্যাকিং ও রিটার্গেটিং', 'অডিয়েন্স রিসার্চ ও স্ট্র্যাটেজি', 'সাপ্তাহিক ও মাসিক পারফরম্যান্স রিপোর্ট'],
      },
    ],
  },
  {
    id: 'facebook-boosting',
    title: 'Facebook Boosting',
    bnTitle: 'ফেসবুক বুস্টিং ও অ্যাডভার্টাইজিং',
    icon: 'ads_click',
    description: 'টার্গেটেড ফেসবুক ও ইনস্টাগ্রাম ক্যাম্পেইন—ন্যূনতম খরচে সঠিক কাস্টমারের কাছে আপনার প্রোডাক্ট পৌঁছে দিন।',
    packages: [
      {
        title: 'স্টার্টার ক্যাম্পেইন ($৫০ স্পেন্ড)',
        price: '৳ ৬,৯০০',
        duration: '৫-৭ দিন',
        features: ['টার্গেটেড এরিয়া ও বয়স নির্বাচন', 'অ্যাড কপি ও ক্রিয়েটিভ সাপোর্ট', 'কনভার্সন ও মেসেজিং গোল', 'ডেইলি বাজেট মনিটরিং'],
      },
      {
        title: 'বিজনেস গ্রোথ ($১৫০ স্পেন্ড)',
        price: '৳ ১৯,৫০০',
        duration: '১৫ দিন',
        popular: true,
        features: ['A/B টেস্ট অডিয়েন্স সেটআপ', 'ফেসবুক পিক্সেল ও ক্যাটালগ অ্যাড', 'হাই-কনভার্টিং ভিডিও অ্যাডভার্টাইজিং', 'ডেডিকেটেড সোশ্যাল অ্যাড ম্যানেজার'],
      },
    ],
  },
];

function SoftwareServicesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'website-development';

  const [activeCategory, setActiveCategory] = useState(
    TECH_CATEGORIES.some((c) => c.id === initialCategory) ? initialCategory : 'website-development'
  );

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    project_details: '',
  });

  const currentCat = TECH_CATEGORIES.find((c) => c.id === activeCategory) || TECH_CATEGORIES[0];

  const handleOrder = (pkgTitle: string) => {
    setSelectedPackage(`${currentCat.bnTitle} - ${pkgTitle}`);
    setOrderModalOpen(true);
    setFormSubmitted(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 py-4 md:py-6">
      <div className="page-container">
        {/* Hero Banner */}
        <div
          className="relative mb-4 overflow-hidden rounded-2xl p-4 text-white shadow-sm md:p-6"
          style={{
            background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)',
          }}
        >
          <div className="mx-auto max-w-3xl text-center">
            <span className="badge mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm">
              💻 Ready Business Software
            </span>
            <h1 className="mb-2 text-2xl font-extrabold text-white sm:text-4xl">
              Smart Software for Smarter Business
            </h1>
            <p className="mx-auto mb-6 max-w-[640px] text-sm leading-relaxed text-white/80 sm:text-base">
              Explore ready-to-use software to simplify business operations, improve productivity and accelerate growth.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="https://wa.me/8801700000000?text=Hello%20Sohojogi,%20I%20need%20tech%20service"
                target="_blank"
                rel="noreferrer"
                className="btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-bold text-white shadow-sm w-full sm:w-auto"
                style={{ backgroundColor: '#25D366', borderColor: '#25D366', color: '#fff' }}
              >
                <i className="bi bi-whatsapp text-xl"></i>
                হোয়াটসঅ্যাপে পরামর্শ নিন
              </a>
              <a
                href="tel:09666767655"
                className="btn inline-flex items-center gap-2 rounded-full border border-white/40 bg-transparent px-4 py-2.5 font-semibold text-white hover:bg-white/10 w-full sm:w-auto"
              >
                <span className="material-symbols-rounded text-[20px]">
                  call
                </span>
                হটলাইন: ০৯৬৬৬ ৭৬ ৭৬ ৫৫
              </a>
            </div>
          </div>
        </div>

        {/* Category Pills Navigation */}
        <div className="card-tl mb-4 border-0 bg-white p-2 sm:p-3">
          <div className="flex gap-2 overflow-x-auto py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TECH_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`btn flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[0.88rem] font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-900 hover:border-indigo-500 hover:text-indigo-700'
                }`}
                style={{
                  backgroundColor: activeCategory === cat.id ? '#312E81' : undefined,
                  borderColor: activeCategory === cat.id ? '#312E81' : undefined,
                }}
              >
                <span className="material-symbols-rounded text-[18px]">
                  {cat.icon}
                </span>
                <span>{cat.bnTitle}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Active Category Header */}
        <div className="mb-4">
          <div className="mb-1 flex items-center gap-2">
            <span className="material-symbols-rounded text-[28px] text-indigo-700">
              {currentCat.icon}
            </span>
            <h3 className="mb-0 text-xl font-bold text-slate-900">{currentCat.bnTitle}</h3>
          </div>
          <p className="mb-0 text-sm text-slate-500">{currentCat.description}</p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {currentCat.packages.map((pkg, idx) => (
            <div
              key={idx}
              className={`card-tl relative flex h-full flex-col border-2 p-4 sm:p-6 ${
                pkg.popular ? '!border-indigo-600' : 'border-slate-100'
              }`}
            >
              {pkg.popular && (
                <span
                  className="badge absolute -top-2 right-4 rounded-full bg-indigo-600 px-3 py-1 text-[0.75rem] font-bold text-white shadow-sm"
                >
                  সবচেয়ে জনপ্রিয়
                </span>
              )}
              <h5 className="mb-1 text-lg font-bold text-slate-900">{pkg.title}</h5>
              <small className="mb-3 block text-sm text-slate-500">ডেলিভারি সময়: {pkg.duration}</small>
              <div className="mb-4">
                <span className="text-2xl font-bold text-slate-900">{pkg.price}</span>
              </div>
              <hr className="my-2 border-slate-200 opacity-25" />
              <ul className="m-3 mb-4 list-none flex-1 space-y-0 p-0">
                {pkg.features.map((feat, fIdx) => (
                  <li className="mb-2.5 flex items-start gap-2 text-sm text-slate-600" key={fIdx}>
                    <span className="material-symbols-rounded shrink-0 text-[18px] text-emerald-600">
                      check_circle
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => handleOrder(pkg.title)}
                className={`btn mt-auto w-full rounded-full py-2.5 font-bold shadow-sm ${
                  pkg.popular ? 'text-white' : 'border-indigo-300 bg-white'
                }`}
                style={{
                  backgroundColor: pkg.popular ? '#312E81' : undefined,
                  borderColor: '#312E81',
                  color: pkg.popular ? '#fff' : '#312E81',
                }}
              >
                অর্ডার বা কোটেশন চান
              </button>
            </div>
          ))}
        </div>

        {/* Trust Badges Bar */}
        <div className="card-tl border-0 p-4 text-center sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-indigo-700">
                verified_user
              </span>
              <strong className="block text-sm text-slate-900">১০০% কোয়ালিটি গ্যারান্টি</strong>
              <small className="text-sm text-slate-500">দক্ষ ও পরীক্ষিত ডেভেলপার টিম</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-emerald-600">
                support_agent
              </span>
              <strong className="block text-sm text-slate-900">২৪/৭ টেকনিক্যাল সাপোর্ট</strong>
              <small className="text-sm text-slate-500">যে কোনো সময় সরাসরি পরামর্শ</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-amber-500">
                schedule
              </span>
              <strong className="block text-sm text-slate-900">সময়মতো ডেলিভারি</strong>
              <small className="text-sm text-slate-500">চুক্তিবদ্ধ নির্দিষ্ট সময়সীমায়</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-cyan-600">
                receipt_long
              </span>
              <strong className="block text-sm text-slate-900">স্বচ্ছ বাজেট ও চুক্তি</strong>
              <small className="text-sm text-slate-500">কোনো লুকানো চার্জ নেই</small>
            </div>
          </div>
        </div>
      </div>

      {/* Order / Quotation Modal */}
      <Modal open={orderModalOpen} onClose={() => setOrderModalOpen(false)} size="md">
        <div className="p-5 sm:p-6">
          <ModalCloseButton onClose={() => setOrderModalOpen(false)} />
          <h5 className="mb-4 pr-8 text-lg font-bold text-slate-900">কোটেশন ও রিকোয়েস্ট পাঠান</h5>
          {formSubmitted ? (
            <div className="py-4 text-center">
              <span className="material-symbols-rounded mb-3 block text-[56px] text-emerald-600">
                task_alt
              </span>
              <h5 className="mb-1 text-lg font-bold text-slate-900">আপনার রিকোয়েস্ট গৃহীত হয়েছে!</h5>
              <p className="mb-6 text-sm text-slate-500">
                আমাদের আইটি ও টেকনিক্যাল টিম খুব শীঘ্রই <strong>{formData.phone}</strong> নম্বরে যোগাযোগ করে বিস্তারিত আলোচনা করবে।
              </p>
              <button
                type="button"
                className="btn rounded-full px-4 py-2 font-semibold text-white w-full sm:w-auto"
                style={{ backgroundColor: '#312E81', borderColor: '#312E81' }}
                onClick={() => setOrderModalOpen(false)}
              >
                ঠিক আছে
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit}>
              <div className="mb-4">
                <label className="label-tl text-xs">নির্বাচিত প্যাকেজ</label>
                <input
                  type="text"
                  className="input-tl bg-slate-100"
                  value={selectedPackage}
                  readOnly
                />
              </div>
              <div className="mb-4">
                <label className="label-tl text-xs">আপনার নাম <span className="text-red-600">*</span></label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="আপনার নাম লিখুন"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="label-tl text-xs">মোবাইল নম্বর <span className="text-red-600">*</span></label>
                <input
                  type="tel"
                  className="input-tl"
                  placeholder="017xxxxxxxx"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="label-tl text-xs">প্রজেক্ট সম্পর্কে সংক্ষেপে লিখুন</label>
                <textarea
                  className="input-tl"
                  rows={3}
                  placeholder="আপনার ব্যবসার ধরন ও কী কী ফিচার চান লিখুন..."
                  value={formData.project_details}
                  onChange={(e) => setFormData({ ...formData, project_details: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="btn w-full rounded-full py-2.5 font-bold text-white shadow-sm"
                style={{ backgroundColor: '#312E81', borderColor: '#312E81' }}
              >
                রিকোয়েস্ট সাবমিট করুন
              </button>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default function SoftwareServicesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center">লোড হচ্ছে...</div>}>
      <SoftwareServicesContent />
    </Suspense>
  );
}
