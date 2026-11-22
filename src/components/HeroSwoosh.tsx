import React from 'react';

/** Red-to-blue light streak that runs behind the hero headline. Decorative only. */
export default function HeroSwoosh() {
  return (
    <svg className="vira-swoosh" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="vira-swoosh-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff3b4a" stopOpacity="0" />
          <stop offset=".22" stopColor="#ff3b4a" />
          <stop offset=".62" stopColor="#5d7bff" />
          <stop offset="1" stopColor="#5d7bff" stopOpacity="0" />
        </linearGradient>
        <filter id="vira-swoosh-blur" x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <path
        d="M0 150 C230 20 560 70 1160 215"
        fill="none"
        stroke="url(#vira-swoosh-grad)"
        strokeWidth="22"
        filter="url(#vira-swoosh-blur)"
        opacity=".75"
      />
      <path d="M0 150 C230 20 560 70 1160 215" fill="none" stroke="url(#vira-swoosh-grad)" strokeWidth="3" />
      <path d="M40 190 C300 70 640 130 1100 270" fill="none" stroke="url(#vira-swoosh-grad)" strokeWidth="1.5" opacity=".6" />
    </svg>
  );
}
