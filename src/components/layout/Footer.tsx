"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isDoctorPortalRoute } from '@/lib/layoutUtils';
import {
  FiPhone,
  FiMapPin,
  FiMail,
  FiSend,
  FiCheckCircle,
  FiArrowRight,
  FiClock,
} from 'react-icons/fi';
import {
  FaFacebookF,
  FaYoutube,
  FaLinkedinIn,
  FaWhatsapp,
} from 'react-icons/fa';

const linkCls = 'flex items-center gap-1.5 transition hover:translate-x-0.5 hover:text-white';

export default function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  if (isDoctorPortalRoute(pathname)) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  const socialBtn =
    'flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:scale-110';
  const socialStyle = { backgroundColor: 'rgba(255,255,255,0.12)' };

  return (
    <footer
      className="relative overflow-hidden pb-5 pt-7 text-white sm:pt-9"
      style={{ backgroundColor: '#064e3b', borderTop: '1px solid rgba(16,185,129,0.25)' }}
    >
      {/* Ambient glows */}
      <div
        className="pointer-events-none absolute top-0 right-0 rounded-full"
        style={{
          width: 400,
          height: 400,
          background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 rounded-full"
        style={{
          width: 350,
          height: 350,
          background: 'radial-gradient(circle, rgba(56,189,248,0.15) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 border-b pb-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {/* Brand & Contact */}
          <div className="lg:col-span-4">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex max-w-[200px] items-center rounded-xl bg-white px-3 py-1.5 shadow-sm"
              >
                <img
                  src="/assets/images/logo.jpg"
                  alt="Sohojogi"
                  className="h-auto max-h-[38px] w-auto max-w-[170px] object-contain"
                />
              </Link>
            </div>

            <p className="mb-3 max-w-[360px] text-xs leading-relaxed text-emerald-100/85">
              Sohojogi is a trusted integrated digital service platform in Bangladesh — dedicated to delivering
              specialist healthcare, pathology home sample collection, home services, and civic amenities.
            </p>

            {/* Hotline */}
            <div
              className="mb-3 flex items-center gap-3 rounded-xl p-3"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
                style={{
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  boxShadow: '0 2px 8px rgba(245,158,11,0.35)',
                }}
              >
                <FiPhone className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-wide text-emerald-200 uppercase">Emergency Hotline</div>
                <a href="tel:09666767655" className="block text-lg leading-tight font-extrabold tracking-wide text-yellow-300 no-underline">
                  09666 76 76 55
                </a>
                <div className="mt-0.5 text-[11px] text-emerald-100/70">
                  <FiClock className="mr-1 inline" />
                  Sun – Thu &nbsp;•&nbsp; 9:00 AM – 6:00 PM
                </div>
              </div>
            </div>

            {/* Office */}
            <div
              className="mb-3 flex items-center gap-3 rounded-xl p-3"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.35)',
                }}
              >
                <FiMapPin className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold tracking-wide text-emerald-200 uppercase">Head Office</div>
                <div className="text-xs leading-snug font-semibold text-white">
                  Dhap Circuit House Lane (Good Health Hospital Alley), Rangpur
                </div>
              </div>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-2 pt-1">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className={socialBtn} style={socialStyle} title="Facebook">
                <FaFacebookF className="h-4 w-4" />
              </a>
              <a href="https://wa.me/8801798827570" target="_blank" rel="noreferrer" className={socialBtn} style={socialStyle} title="WhatsApp">
                <FaWhatsapp className="h-4 w-4" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className={socialBtn} style={socialStyle} title="YouTube">
                <FaYoutube className="h-4 w-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className={socialBtn} style={socialStyle} title="LinkedIn">
                <FaLinkedinIn className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* eShastho links */}
          <div className="lg:col-span-3">
            <h5 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-white">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              Healthcare (eShastho)
            </h5>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
              <li>
                <Link href="/doctor" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Doctor Appointment &amp; Live Serial</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/home-collection-tests" className={linkCls} style={{ color: '#fde047', fontWeight: 600 }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-yellow-300" />
                  <span>Home Sample Collection (Pathology)</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/blood-donors" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Emergency Blood Donors</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/blood-banks" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Blood Bank Network</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/caregivers" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Caregiver &amp; Nursing Service</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/home-care" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Home Care (Cannula, Saline, Dressing)</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/physiotherapy" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Physiotherapist Service</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/diagnostic-centers" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Diagnostic Centers</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/hospitals" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Hospital &amp; Clinic Directory</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/health-card" className={linkCls} style={{ color: '#fde047', fontWeight: 700 }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-yellow-300" />
                  <span>Sohojogi VIP Health Card (35% Off)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* eSheba & eSurokkha */}
          <div className="lg:col-span-2">
            <h5 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-white">
              <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
              eSheba &amp; Security
            </h5>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
              <li>
                <Link href="/esheba/tuitions" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Teachers &amp; Tutors</span>
                </Link>
              </li>
              <li>
                <Link href="/esheba/car-rental" className={linkCls} style={{ color: '#fde047', fontWeight: 600 }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-yellow-300" />
                  <span>Car Rental Service</span>
                </Link>
              </li>
              <li>
                <Link href="/eshurokkha/cctv" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>CCTV System Builder</span>
                </Link>
              </li>
              <li>
                <Link href="/eshurokkha/guards" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Security Guard Service</span>
                </Link>
              </li>
              <li>
                <Link href="/esheba/photographer" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Photographer &amp; Video</span>
                </Link>
              </li>
              <li>
                <Link href="/esheba/event-boy" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Event Boy &amp; Helper</span>
                </Link>
              </li>
              <li>
                <Link href="/esheba/to-let" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>To-Let (House &amp; Mess)</span>
                </Link>
              </li>
              <li>
                <Link href="/esheba/buy-sell" className={linkCls} style={{ color: '#d1fae5' }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span>Buy & Sell Market</span>
                </Link>
              </li>
              <li>
                <Link href="/eshastho/diagnostic-centers/track" className={linkCls} style={{ color: '#7dd3fc', fontWeight: 600 }}>
                  <FiArrowRight className="h-3 w-3 shrink-0 text-sky-400" />
                  <span>Order Tracker</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h5 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-white">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
              Stay Connected with Sohojogi
            </h5>
            <p className="mb-3 text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
              Subscribe with your email to get regular updates on new services, discount offers, and urgent health tips.
            </p>

            <form onSubmit={handleSubscribe} className="mb-3">
              <div className="relative flex items-center">
                <input
                  type="email"
                  placeholder="Your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border py-2.5 pr-20 pl-3.5 text-xs text-white outline-none transition placeholder:text-emerald-100/50 focus:border-emerald-300"
                  style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.2)' }}
                />
                <button
                  type="submit"
                  className="absolute right-1 flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white transition hover:brightness-110"
                  style={{ backgroundColor: '#ea580c' }}
                >
                  <FiSend className="mr-1 inline h-3 w-3" />
                  <span>Subscribe</span>
                </button>
              </div>
              {subscribed && (
                <div className="mt-2 flex items-center gap-1 text-[11px] text-yellow-300">
                  <FiCheckCircle /> Thank you! Your subscription was successful.
                </div>
              )}
            </form>

            <div className="border-t pt-3" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
              <div className="mb-1 text-[10px] font-bold tracking-wide text-emerald-200 uppercase">
                For support or inquiries:
              </div>
              <div className="flex items-center gap-2 text-xs">
                <FiMail className="text-yellow-300" />
                <a href="mailto:support@sohojogi.com" className="font-semibold text-emerald-200 no-underline hover:text-white">
                  support@sohojogi.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 pt-4 text-center text-xs text-emerald-100/75 sm:flex-row sm:text-left">
          <div>
            &copy; 2026 <strong className="text-white">Sohojogi Services</strong>. All rights reserved. Built with Trust in Bangladesh.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/privacy-policy" className="text-emerald-100/85 no-underline hover:text-white">Privacy Policy</Link>
            <span>•</span>
            <Link href="/terms-of-service" className="text-emerald-100/85 no-underline hover:text-white">Terms of Service</Link>
            <span>•</span>
            <Link href="/faq" className="text-emerald-100/85 no-underline hover:text-white">FAQ</Link>
            <span>•</span>
            <a href="tel:09666767655" className="inline-flex items-center gap-1 font-bold text-yellow-300 no-underline">
              <FiPhone className="h-3 w-3" /> 09666 76 76 55
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
