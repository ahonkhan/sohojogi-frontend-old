"use client";

import React, { useState } from 'react';
import { getFullImageUrl } from '@/lib/api';

const DEFAULT_DONOR_IMGS = [
  '/assets/images/blood-donation.jpg',
  '/assets/images/doctor-3.jpg',
  '/assets/images/doctor-2.jpg',
  '/assets/images/doctor-1.jpg',
];

export interface BloodDonorCardProps {
  donor: any;
  index?: number;
}

export default function BloodDonorCard({ donor, index = 0 }: BloodDonorCardProps) {
  const [phoneRevealed, setPhoneRevealed] = useState(false);

  const fallbackImg = DEFAULT_DONOR_IMGS[index % DEFAULT_DONOR_IMGS.length];
  const donorPhoto = getFullImageUrl(donor.photo || donor.avatar) || fallbackImg;
  const isReady = donor.is_available !== false && donor.is_eligible !== false;

  const locationName =
    donor.upazila?.bn_name || donor.upazila?.name
      ? `${donor.upazila?.bn_name || donor.upazila?.name}, ${donor.district?.bn_name || donor.district?.name || ''}`
      : donor.district?.bn_name || donor.district?.name || donor.district_name || 'ঢাকা';

  const lastDonationLabel =
    donor.last_donation_date || donor.last_donation_label || 'রক্তদানে প্রস্তুত';

  return (
    <article className="rounded-2xl border border-[#DCEBE4] bg-white p-4 flex flex-col justify-between shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md h-full">
      {/* Top Row: Circular Avatar + Floating Group Pill | Name & Meta */}
      <div className="flex items-start gap-3 pb-3.5 border-b border-[#EDF4F1]">
        <div className="relative shrink-0 pb-2">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#DCEBE4] bg-[#F2F9F6]">
            <img
              src={donorPhoto}
              alt={donor.full_name}
              className="w-full h-full object-cover object-top"
              onError={(e) => {
                (e.target as HTMLImageElement).src = fallbackImg;
              }}
            />
          </div>
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#C81E32] text-white text-[10px] font-bold shadow-sm border border-white leading-none">
            {donor.blood_group}
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-sm font-bold text-navy flex items-center gap-1 truncate" title={donor.full_name}>
            <i className="bi bi-person-fill text-[#C81E32] shrink-0 text-xs" />
            <span className="truncate">{donor.full_name}</span>
          </h3>
          <p className="text-[11px] text-bodytext flex items-center gap-1 truncate">
            <i className="bi bi-check2 text-[#C81E32] shrink-0" />
            <span className="truncate">স্বেচ্ছাসেবী রক্তদাতা</span>
          </p>
          <p className={`text-[11px] font-semibold flex items-center gap-1 truncate ${isReady ? 'text-[#0F6B4A]' : 'text-bodytext'}`}>
            <i className={`bi ${isReady ? 'bi-patch-check-fill text-[#0F6B4A]' : 'bi-clock-history text-bodytext'} shrink-0`} />
            <span className="truncate">{isReady ? 'রক্তদানে প্রস্তুত' : 'বিরতিতে আছেন'}</span>
          </p>
          <p className="text-[11px] text-bodytext flex items-center gap-1 truncate">
            <i className="bi bi-geo-alt-fill text-[#C81E32] shrink-0" />
            <span className="truncate">{locationName}</span>
          </p>
        </div>
      </div>

      {/* Middle Status Section */}
      <div className="py-3 space-y-2">
        <p className="text-xs font-bold text-navy flex items-center gap-1.5">
          <i className="bi bi-droplet-fill text-[#C81E32] shrink-0" />
          <span>রক্তের গ্রুপ অবস্থা</span>
        </p>
        <span className="inline-block px-3 py-1 rounded-full bg-[#FDF2F3] text-[#C81E32] text-xs font-bold">
          {donor.blood_group} গ্রুপ
        </span>
        <p className="text-[11px] text-bodytext flex items-center gap-1.5 pt-0.5">
          <i className="bi bi-calendar-event text-[#C81E32] shrink-0" />
          <span>
            শেষ রক্তদান: <strong className="text-navy">{lastDonationLabel}</strong>
          </span>
        </p>
      </div>

      {/* Bottom Dual Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EDF4F1]">
        <button
          type="button"
          className="view-donor-profile-btn py-2 px-2 rounded-xl border border-[#0F6B4A]/30 bg-white hover:bg-[#F2F9F6] text-[#0F6B4A] text-xs font-bold text-center transition-colors cursor-pointer"
          data-name={donor.full_name || ''}
          data-blood={donor.blood_group || ''}
          data-phone={donor.phone || 'Not provided'}
          data-email={donor.email || 'Not provided'}
          data-address={locationName}
          data-location={locationName}
          data-weight={donor.weight || '60'}
          data-age={donor.age || '25'}
          data-last-donation={lastDonationLabel}
          data-avatar={donorPhoto}
          data-available={isReady ? '1' : '0'}
        >
          প্রোফাইল দেখুন
        </button>
        {phoneRevealed ? (
          <a
            href={`tel:${donor.phone}`}
            className="btn bg-[#C81E32] hover:bg-[#A61829] text-white py-2 px-2 text-xs rounded-xl font-bold flex items-center justify-center gap-1"
          >
            <i className="bi bi-telephone-fill text-[11px]" />
            <span className="truncate">{donor.phone}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setPhoneRevealed(true)}
            className="btn bg-[#C81E32] hover:bg-[#A61829] text-white py-2 px-2 text-xs rounded-xl font-bold flex items-center justify-center gap-1"
          >
            <i className="bi bi-telephone-fill text-[11px]" />
            <span>কল করুন</span>
          </button>
        )}
      </div>
    </article>
  );
}
