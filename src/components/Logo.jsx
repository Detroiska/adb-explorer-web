export default function Logo({ size = 30, className = '' }) {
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
      <rect x="1" y="1" width="38" height="38" rx="8" fill="#4f8cff" />
      <rect x="9" y="8" width="10" height="20" rx="2.2" stroke="#fff" strokeWidth="2" />
      <path d="M13 24.5h2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M20 14.5a2 2 0 0 1 2-2h4l1.6 1.6H31a2 2 0 0 1 2 2V26a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V14.5z"
        fill="#0e1014"
        fillOpacity=".82"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M22.5 21.5h6M25.5 18.5l3 3-3 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
