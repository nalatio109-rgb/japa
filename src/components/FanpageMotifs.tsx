import React from 'react';

/**
 * Exact golden Seigaiha concentric wave linework tucked into the bottom-right corner
 * matching JAPA Fanpage Post #1 ("Bữa Trưa Tại JAPA Restaurant").
 */
export const SeigaihaCornerWaves: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <defs>
      <linearGradient id="japaWaveGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F7D774" stopOpacity="0.42" />
        <stop offset="60%" stopColor="#D49B27" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#9E6A0C" stopOpacity="0.06" />
      </linearGradient>
    </defs>
    {[
      { cx: 310, cy: 215, r: 95 },
      { cx: 215, cy: 225, r: 85 },
      { cx: 120, cy: 235, r: 75 },
      { cx: 265, cy: 150, r: 70 },
      { cx: 345, cy: 135, r: 65 },
      { cx: 175, cy: 175, r: 60 },
    ].map((arc, idx) => (
      <g key={idx} stroke="url(#japaWaveGold)" strokeWidth="1.15">
        <circle cx={arc.cx} cy={arc.cy} r={arc.r} />
        <circle cx={arc.cx} cy={arc.cy} r={arc.r - 12} />
        <circle cx={arc.cx} cy={arc.cy} r={arc.r - 24} />
        <circle cx={arc.cx} cy={arc.cy} r={arc.r - 36} />
      </g>
    ))}
  </svg>
);

/**
 * Thin gold/cream decorative bow/knot divider inspired by JAPA Fanpage Post #2 (20/11 Graphic).
 */
export const GoldKnotDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 max-w-[110px] bg-gradient-to-r from-transparent via-[#D49B27]/75 to-[#F7D774]" />
    <svg viewBox="0 0 36 16" className="w-8 h-4 text-[#F7D774] shrink-0" fill="none">
      <path
        d="M18 8C14.5 2.5 8 2 6 8C8 14 14.5 13.5 18 8ZM18 8C21.5 2.5 28 2 30 8C28 14 21.5 13.5 18 8Z"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="18" cy="8" r="2.2" fill="#B91C1C" stroke="#F7D774" strokeWidth="1" />
    </svg>
    <span className="h-px flex-1 max-w-[110px] bg-gradient-to-l from-transparent via-[#D49B27]/75 to-[#F7D774]" />
  </div>
);

/**
 * Authentic golden dry-brush calligraphy stroke (transparent PNG) placed beneath the hero script headline.
 */
export const GoldBrushSwash: React.FC<{ className?: string }> = ({ className = '' }) => (
  <img
    src="/assets/gold-brush-swash.png"
    alt=""
    aria-hidden="true"
    className={`pointer-events-none select-none object-fill ${className}`}
  />
);

/**
 * Official Transparent PNG Logo of JAPA Restaurant (from D:\Quản lý website + SEO\JAPA res\assets\logo-japa.png)
 */
export const JapaOfficialLogo: React.FC<{ className?: string }> = ({ className = 'h-10 sm:h-11' }) => (
  <img
    src="/assets/logo-japa.png"
    alt="JAPA Restaurant — 食文化"
    className={`${className} w-auto object-contain select-none`}
  />
);
