"use client";

import React, { useState, useEffect } from 'react';

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

      if (scrollTop > 260) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }

      if (scrollHeight > 0) {
        const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="উপরে যান (Back to top)"
      className={`app-float fixed z-50 inline-flex items-center justify-center rounded-full transition-all duration-300 ${
        isVisible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      }`}
      style={{
        right: '24px',
        width: '46px',
        height: '46px',
        background: 'linear-gradient(135deg, #14532D 0%, #15803d 100%)',
        boxShadow: '0 6px 18px rgba(20, 83, 45, 0.4)',
        cursor: 'pointer',
      }}
    >
      {/* SVG Circular Progress Ring */}
      <svg
        className="pointer-events-none absolute"
        style={{
          inset: 0,
          transform: 'rotate(-90deg)',
          width: '46px',
          height: '46px',
        }}
        viewBox="0 0 46 46"
      >
        <circle
          cx="23"
          cy="23"
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.25)"
          strokeWidth="2.5"
        />
        <circle
          cx="23"
          cy="23"
          r={radius}
          fill="none"
          stroke="#34d399"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 120ms ease-out' }}
        />
      </svg>

      {/* Upward Chevron Icon */}
      <i
        className="bi bi-chevron-up relative text-base font-bold text-white"
        style={{ zIndex: 2 }}
      />
    </button>
  );
}

