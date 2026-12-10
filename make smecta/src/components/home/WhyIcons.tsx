type P = { size?: number };
export const PlanIcon = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="22" y="6" width="4" height="36" rx="2" fill="#1A2B4A" />
    <rect x="15" y="40" width="18" height="4" rx="2" fill="#1A2B4A" />
    <path d="M11 10h21l5 5-5 5H11z" fill="#1565C0" stroke="#1565C0" strokeWidth="2" strokeLinejoin="round" />
    <path d="M37 24H16l-5 5 5 5h21z" fill="#E53935" stroke="#E53935" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
export const YouIcon = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="21" cy="16" r="7.5" fill="#1565C0" />
    <path d="M7 40c0-8.5 6.3-13.5 14-13.5S35 31.5 35 40z" fill="#1E88E5" />
    <circle cx="35.5" cy="33.5" r="8.5" fill="#E53935" stroke="#EAF3FD" strokeWidth="2.5" />
    <path d="M31.8 33.6l2.6 2.6 4.8-5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const HonestIcon = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 5l14 5.5v12C38 32 32 38.6 24 42.5 16 38.6 10 32 10 22.5v-12z" fill="#1565C0" />
    <path d="M17.5 23.5l4.6 4.6 8.4-9" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="38" cy="9" r="4.5" fill="#E53935" stroke="#EAF3FD" strokeWidth="2" />
  </svg>
);
export const HelpIcon = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="19" y="16" width="24" height="17" rx="6" fill="#E53935" />
    <path d="M35 32l5 6-1-6z" fill="#E53935" />
    <rect x="5" y="8" width="27" height="20" rx="7" fill="#1565C0" />
    <path d="M11 27l-2 7 8-7z" fill="#1565C0" />
    <circle cx="12.5" cy="18" r="2.1" fill="#fff" />
    <circle cx="18.5" cy="18" r="2.1" fill="#fff" />
    <circle cx="24.5" cy="18" r="2.1" fill="#fff" />
  </svg>
);
