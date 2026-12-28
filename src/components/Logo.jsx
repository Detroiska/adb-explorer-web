import { useId } from 'react';

export default function Logo({ size = 36, className = '' }) {
  const gradientId = `logo-${useId().replace(/:/g, '')}`;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5b8cff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="38" height="38" rx="11" fill={`url(#${gradientId})`} />
      <rect x="9" y="8" width="10" height="20" rx="2.6" stroke="#fff" strokeWidth="1.9" />
      <path d="M13 24.5h2" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M20 14.5a2 2 0 0 1 2-2h4l1.6 1.6H31a2 2 0 0 1 2 2V26a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V14.5z"
        fill="#fff"
        fillOpacity=".22"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M22.5 21.5h6M25.5 18.5l3 3-3 3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
