import React from 'react';

export default function BrandCrest({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Elixir Arca Crest"
    >
      <circle cx="32" cy="32" r="29" stroke="url(#eaGold)" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="24" stroke="url(#eaGold)" strokeWidth="0.75" strokeDasharray="2 2" />
      {/* Botanical laurel leaves */}
      <path
        d="M18 40C14 33 14 24 20 18C20 25 22 31 27 36"
        stroke="url(#eaGold)"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M46 40C50 33 50 24 44 18C44 25 42 31 37 36"
        stroke="url(#eaGold)"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* Central apothecary vessel / droplet */}
      <path
        d="M32 16C32 16 25 25 25 32C25 36.2 28.1 39.5 32 39.5C35.9 39.5 39 36.2 39 32C39 25 32 16 32 16Z"
        stroke="url(#eaGold)"
        strokeWidth="1.5"
        fill="rgba(212,175,55,0.12)"
      />
      <text
        x="32"
        y="50.5"
        textAnchor="middle"
        fill="url(#eaGold)"
        fontSize="7"
        fontFamily="Cormorant Garamond, serif"
        letterSpacing="1.8"
        fontWeight="600"
      >
        EA
      </text>
      <defs>
        <linearGradient id="eaGold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5E4B7" />
          <stop offset="0.5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#9E7922" />
        </linearGradient>
      </defs>
    </svg>
  );
}
