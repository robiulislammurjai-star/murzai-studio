import React from 'react';

interface MurzaiStudioLogoProps {
  size?: number;
  className?: string;
  showGlow?: boolean;
}

export const MurzaiStudioLogo: React.FC<MurzaiStudioLogoProps> = ({
  size = 40,
  className = '',
  showGlow = true,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={`inline-block select-none ${className}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/* Background Gradient */}
        <linearGradient id="murzaiBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E3C72" />
          <stop offset="50%" stopColor="#2A5298" />
          <stop offset="100%" stopColor="#0F2027" />
        </linearGradient>

        {/* 'M' Vector Shape Gradient */}
        <linearGradient id="murzaiVectorGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00F2FE" />
          <stop offset="100%" stopColor="#4FACFE" />
        </linearGradient>

        {/* Center Stylus Nib Gradient */}
        <linearGradient id="murzaiNibGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFA500" />
        </linearGradient>

        {/* Glow Filter */}
        {showGlow && (
          <filter id="murzaiGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#00F2FE" floodOpacity="0.45" />
          </filter>
        )}
      </defs>

      {/* App Squircle Base */}
      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="108"
        fill="url(#murzaiBgGrad)"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth="4"
      />

      {/* Subtle Studio Artboard Grid Lines */}
      <g opacity="0.09" stroke="#ffffff" strokeWidth="2.5">
        <line x1="120" y1="60" x2="120" y2="452" />
        <line x1="256" y1="60" x2="256" y2="452" />
        <line x1="392" y1="60" x2="392" y2="452" />
        <line x1="60" y1="120" x2="452" y2="120" />
        <line x1="60" y1="256" x2="452" y2="256" />
        <line x1="60" y1="392" x2="452" y2="392" />
      </g>

      {/* Signature 'M' Vector Stroke */}
      <path
        d="M 120 370 L 120 180 Q 188 300 256 310 Q 324 300 392 180 L 392 370"
        fill="none"
        stroke="url(#murzaiVectorGrad)"
        strokeWidth="36"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={showGlow ? 'url(#murzaiGlow)' : undefined}
      />

      {/* Bézier Anchor Point Boxes */}
      <rect x="106" y="166" width="28" height="28" rx="5" fill="#ffffff" stroke="#1E3C72" strokeWidth="4" />
      <rect x="378" y="166" width="28" height="28" rx="5" fill="#ffffff" stroke="#1E3C72" strokeWidth="4" />
      <rect x="242" y="296" width="28" height="28" rx="5" fill="#ffffff" stroke="#1E3C72" strokeWidth="4" />

      {/* Center Golden Pen Nib */}
      <g transform="translate(256, 175)">
        <path d="M 0 -65 L 26 -10 L 15 25 L -15 25 L -26 -10 Z" fill="url(#murzaiNibGrad)" stroke="#ffffff" strokeWidth="3" />
        <circle cx="0" cy="0" r="5" fill="#1E3C72" />
        <line x1="0" y1="5" x2="0" y2="25" stroke="#1E3C72" strokeWidth="3" />
      </g>

      {/* Vector Accent Sparkles */}
      <circle cx="392" cy="120" r="8" fill="#00F2FE" />
      <circle cx="120" cy="370" r="7" fill="#4FACFE" />
    </svg>
  );
};
