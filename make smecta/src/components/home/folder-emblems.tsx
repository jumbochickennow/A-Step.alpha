import type { ReactNode } from 'react';

/** Feature emblems for the hero folders (120 × 120, `currentColor`), inlined so each folder can tint them. */
function Emblem({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const GuidesEmblem = () => (
  <Emblem>
    <g fill="currentColor" stroke="none">
      <circle cx="20" cy="40" r="3.4" /><circle cx="26.8" cy="30.4" r="3.4" /><circle cx="34.9" cy="22.8" r="3.4" /><circle cx="43.9" cy="17.3" r="3.4" />
      <circle cx="53.5" cy="13.8" r="3.4" /><circle cx="63.3" cy="12.4" r="3.4" /><circle cx="72.9" cy="13.3" r="3.4" /><circle cx="81.9" cy="16.5" r="3.4" />
      <path d="M98 34C91 26 88 21 88 16A10 10 0 0 1 108 16C108 21 105 26 98 34Z" />
    </g>
    <path d="M60 54C48 46 30 44 14 48L14 100C30 96 48 98 60 106" />
    <path d="M60 54C72 46 90 44 106 48L106 100C90 96 72 98 60 106" />
    <path d="M60 54L60 106" />
  </Emblem>
);

export const ResourcesEmblem = () => (
  <Emblem>
    <path d="M30 98L30 30Q30 22 38 22L82 22" />
    <rect x="42" y="34" width="58" height="76" rx="8" />
    <path d="M54 62H88M54 76H88M54 90H74" />
    <path strokeWidth="6" d="M84 18L84 46A7 7 0 0 1 70 46L70 26A4.5 4.5 0 0 1 79 26L79 42" />
  </Emblem>
);

export const ConsultationEmblem = () => (
  <Emblem>
    <path d="M24 18H66Q78 18 78 30V52Q78 64 66 64H36L20 76V62Q12 58 12 50V30Q12 18 24 18Z" />
    <g fill="currentColor" stroke="none"><circle cx="32" cy="41" r="4" /><circle cx="45" cy="41" r="4" /><circle cx="58" cy="41" r="4" /></g>
    <path d="M92 62Q106 62 106 74V92Q106 100 100 102V112L88 104H66Q54 104 54 92V80" />
    <path d="M66 92H92" />
  </Emblem>
);

export const OpportunitiesEmblem = () => (
  <Emblem>
    <path d="M26 26H94Q106 26 106 38V98Q106 110 94 110H26Q14 110 14 98V38Q14 26 26 26Z" />
    <path d="M14 46H106M38 14V34M82 14V34" />
    <g fill="currentColor" stroke="none">
      <circle cx="34" cy="64" r="4" /><circle cx="34" cy="82" r="4" /><circle cx="34" cy="98" r="4" /><circle cx="52" cy="64" r="4" />
      <circle cx="52" cy="82" r="4" /><circle cx="52" cy="98" r="4" /><circle cx="70" cy="64" r="4" /><circle cx="70" cy="98" r="4" />
      <circle cx="88" cy="64" r="4" /><circle cx="88" cy="82" r="4" /><circle cx="88" cy="98" r="4" />
      <path d="M64 71H76Q81 71 81 76V88Q81 93 76 93H64Q59 93 59 88V76Q59 71 64 71Z" />
    </g>
  </Emblem>
);
