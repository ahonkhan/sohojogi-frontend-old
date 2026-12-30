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
    bnTitle: 'Website Development',
    icon: 'code',
    description: 'Modern, responsive, and SEO-friendly solutions for business, e-commerce, and personal portfolio websites.',
    packages: [
      {
        title: 'Starter Business',
        price: '৳ 12,000',
        duration: '5-7 Days',
        features: ['5 dynamic pages', 'Mobile-responsive design', 'WhatsApp chat integration', 'Free domain & hosting support', '1-month free technical support'],
      },
      {
        title: 'Professional E-Commerce',
        price: '৳ 25,000',
        duration: '10-15 Days',
        popular: true,
        features: ['Unlimited product uploads', 'bKash/Nagad payment gateway', 'Order tracking & invoicing', 'Customer account panel', '3-month free maintenance'],
      },
      {
        title: 'Custom Enterprise',
        price: 'Negotiable',
        duration: '15-30 Days',
        features: ['Custom framework (Next.js/Laravel)', 'High-security architecture', 'Multi-vendor or ERP features', 'Dedicated project manager', '6-month priority support'],
      },
    ],
  },
  {
    id: 'software-development',
    title: 'Software Development',
    bnTitle: 'Custom Software Development',
    icon: 'window',
    description: 'Full-stack custom management software for hospitals, diagnostics, pharmacies, schools, colleges & retail shops.',
    packages: [
      {
        title: 'Point of Sale (POS)',
        price: '৳ 15,000',
        duration: '3-5 Days',
        features: ['Barcode scanner & receipt printing', 'Daily sales & profit/loss reports', 'Stock & inventory alerts', 'Offline & online backup'],
      },
      {
        title: 'Hospital / Diagnostic ERP',
        price: '৳ 40,000',
        duration: '15-20 Days',
        popular: true,
        features: ['Digital patient serials & records', 'Doctor prescription module', 'Lab test reporting & billing', 'Accounting & staff role management'],
      },
      {
        title: 'Custom ERP Solution',
        price: 'Negotiable',
        duration: 'By Project',
        features: ['Cloud-hosted architecture', 'Real-time database sync', 'Custom reporting & analytics', '24/7 dedicated technical team'],
      },
    ],
  },
  {
    id: 'mobile-app-development',
    title: 'Mobile App Development',
    bnTitle: 'Mobile App Development',
    icon: 'smartphone',
    description: 'Modern, smooth-performing native and hybrid apps for both Android and iOS platforms.',
    packages: [
      {
        title: 'Basic Android App',
        price: '৳ 20,000',
        duration: '10-12 Days',
        features: ['Android Play Store ready', 'Push notification system', 'User profile & authentication', 'Offline caching support'],
      },
      {
        title: 'Cross-Platform (iOS + Android)',
        price: '৳ 45,000',
        duration: '20-25 Days',
        popular: true,
        features: ['Flutter / React Native technology', 'Play Store & App Store upload', 'Payment gateway integration', 'Real-time live tracking'],
      },
    ],
  },
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    bnTitle: 'Graphic Design & Branding',
    icon: 'draw',
    description: 'Premium visual creatives for logo design, branding kits, social media posters & print media.',
    packages: [
      {
        title: 'Brand Identity Kit',
        price: '৳ 5,000',
        duration: '2-3 Days',
        features: ['3 premium logo concepts', 'Business card & letterhead', 'Social media banners & profile picture', 'Vector source files (AI/PSD/PNG)'],
      },
      {
        title: 'Social Media Growth Pack',
        price: '৳ 8,000',
        duration: 'Monthly',
        popular: true,
        features: ['15 premium social posters', '2 motion graphics/reels videos', 'Ad-optimized copywriting', 'High-resolution export files'],
      },
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    bnTitle: 'Digital Marketing & SEO',
    icon: 'campaign',
    description: 'Grow your business sales with Google Ads, Search Engine Optimization (SEO), and content marketing.',
    packages: [
      {
        title: 'Local SEO Boost',
        price: '৳ 7,500',
        duration: 'Monthly',
        features: ['Top Google Maps business ranking', 'Local search keyword ranking', 'Customer review optimization', 'On-page SEO fixes'],
      },
      {
        title: 'Full-Funnel Marketing',
        price: '৳ 18,000',
        duration: 'Monthly',
        popular: true,
        features: ['Google Search & Display Ads', 'Conversion tracking & retargeting', 'Audience research & strategy', 'Weekly & monthly performance reports'],
      },
    ],
  },
  {
    id: 'facebook-boosting',
    title: 'Facebook Boosting',
    bnTitle: 'Facebook Boosting & Advertising',
    icon: 'ads_click',
    description: 'Targeted Facebook & Instagram campaigns—reach the right customers at minimum cost.',
    packages: [
      {
        title: 'Starter Campaign ($50 Spend)',
        price: '৳ 6,900',
        duration: '5-7 Days',
        features: ['Targeted area & age selection', 'Ad copy & creative support', 'Conversion & messaging goals', 'Daily budget monitoring'],
      },
      {
        title: 'Business Growth ($150 Spend)',
        price: '৳ 19,500',
        duration: '15 Days',
        popular: true,
        features: ['A/B test audience setup', 'Facebook Pixel & catalog ads', 'High-converting video advertising', 'Dedicated social ad manager'],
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
                Consult on WhatsApp
              </a>
              <a
                href="tel:09666767655"
                className="btn inline-flex items-center gap-2 rounded-full border border-white/40 bg-transparent px-4 py-2.5 font-semibold text-white hover:bg-white/10 w-full sm:w-auto"
              >
                <span className="material-symbols-rounded text-[20px]">
                  call
                </span>
                Hotline: 09666 76 76 55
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
                  Most Popular
                </span>
              )}
              <h5 className="mb-1 text-lg font-bold text-slate-900">{pkg.title}</h5>
              <small className="mb-3 block text-sm text-slate-500">Delivery Time: {pkg.duration}</small>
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
                Order or Request Quote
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
              <strong className="block text-sm text-slate-900">100% Quality Guarantee</strong>
              <small className="text-sm text-slate-500">Skilled & vetted developer team</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-emerald-600">
                support_agent
              </span>
              <strong className="block text-sm text-slate-900">24/7 Technical Support</strong>
              <small className="text-sm text-slate-500">Direct consultation anytime</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-amber-500">
                schedule
              </span>
              <strong className="block text-sm text-slate-900">On-Time Delivery</strong>
              <small className="text-sm text-slate-500">Within the agreed timeline</small>
            </div>
            <div>
              <span className="material-symbols-rounded mb-1 block text-[32px] text-cyan-600">
                receipt_long
              </span>
              <strong className="block text-sm text-slate-900">Transparent Budget & Contract</strong>
              <small className="text-sm text-slate-500">No hidden charges</small>
            </div>
          </div>
        </div>
      </div>

      {/* Order / Quotation Modal */}
      <Modal open={orderModalOpen} onClose={() => setOrderModalOpen(false)} size="md">
        <div className="p-5 sm:p-6">
          <ModalCloseButton onClose={() => setOrderModalOpen(false)} />
          <h5 className="mb-4 pr-8 text-lg font-bold text-slate-900">Request a Quotation</h5>
          {formSubmitted ? (
            <div className="py-4 text-center">
              <span className="material-symbols-rounded mb-3 block text-[56px] text-emerald-600">
                task_alt
              </span>
              <h5 className="mb-1 text-lg font-bold text-slate-900">Your Request Has Been Received!</h5>
              <p className="mb-6 text-sm text-slate-500">
                Our IT & technical team will reach out shortly at <strong>{formData.phone}</strong> to discuss the details.
              </p>
              <button
                type="button"
                className="btn rounded-full px-4 py-2 font-semibold text-white w-full sm:w-auto"
                style={{ backgroundColor: '#312E81', borderColor: '#312E81' }}
                onClick={() => setOrderModalOpen(false)}
              >
                OK
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit}>
              <div className="mb-4">
                <label className="label-tl text-xs">Selected Package</label>
                <input
                  type="text"
                  className="input-tl bg-slate-100"
                  value={selectedPackage}
                  readOnly
                />
              </div>
              <div className="mb-4">
                <label className="label-tl text-xs">Your Name <span className="text-red-600">*</span></label>
                <input
                  type="text"
                  className="input-tl"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="label-tl text-xs">Mobile Number <span className="text-red-600">*</span></label>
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
                <label className="label-tl text-xs">Brief Project Details</label>
                <textarea
                  className="input-tl"
                  rows={3}
                  placeholder="Describe your business type and desired features..."
                  value={formData.project_details}
                  onChange={(e) => setFormData({ ...formData, project_details: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="btn w-full rounded-full py-2.5 font-bold text-white shadow-sm"
                style={{ backgroundColor: '#312E81', borderColor: '#312E81' }}
              >
                Submit Request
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
    <Suspense fallback={<div className="py-12 text-center">Loading...</div>}>
      <SoftwareServicesContent />
    </Suspense>
  );
}
