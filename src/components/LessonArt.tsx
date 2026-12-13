import type { LessonId } from "../data/lessons";

export function BrandMark() {
  return (
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none" aria-hidden="true">
      <rect
        x="1"
        y="1"
        width="27"
        height="27"
        rx="6"
        fill="#f8ce55"
        stroke="#272b21"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 9.5h10M9.5 13.5h10M13 9.5c2.4 0 4 1.3 4 3.4 0 2.2-1.7 3.6-4.4 3.6H10l6.8 6.5"
        stroke="#272b21"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LessonArt({ id }: { id: LessonId }) {
  switch (id) {
    case "cashflow":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="118" cy="24" r="15" fill="#f8ce55" opacity="0.85" />
          <rect x="26" y="42" width="32" height="52" rx="2" fill="#dc8a6d" stroke="#272b21" strokeWidth="1.5" />
          <rect x="64" y="56" width="32" height="38" rx="2" fill="#e6b344" stroke="#272b21" strokeWidth="1.5" />
          <rect x="102" y="28" width="32" height="66" rx="2" fill="#85a477" stroke="#272b21" strokeWidth="1.5" />
          <line x1="16" y1="94" x2="144" y2="94" stroke="#272b21" strokeWidth="1.5" />
          <path d="M34 52h16M72 66h16M110 40h16M110 48h12" stroke="#272b21" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "emergency":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="116" cy="22" r="14" fill="#f8ce55" opacity="0.85" />
          <path
            d="M42 54C42 30 62 16 86 16C110 16 130 30 130 54H42Z"
            fill="#71acaa"
            stroke="#272b21"
            strokeWidth="1.5"
          />
          <path
            d="M86 16V84C86 89 82 92 77 92C73 92 70 89 70 85"
            stroke="#272b21"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M58 54C58 34 70 20 86 16C102 20 114 34 114 54" stroke="#272b21" strokeWidth="1.2" opacity="0.55" />
          <line x1="18" y1="94" x2="144" y2="94" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
    case "inflation":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="122" cy="24" r="14" fill="#f8ce55" opacity="0.85" />
          <rect x="28" y="34" width="66" height="36" rx="4" fill="#e6b344" stroke="#272b21" strokeWidth="1.5" />
          <circle cx="61" cy="52" r="10" fill="#fbf5e5" stroke="#272b21" strokeWidth="1.4" />
          <rect x="76" y="54" width="54" height="28" rx="3" fill="#dc8a6d" stroke="#272b21" strokeWidth="1.5" />
          <path d="M104 38L128 38L128 48" stroke="#272b21" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="18" y1="94" x2="144" y2="94" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
    case "compounding":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="118" cy="22" r="15" fill="#f8ce55" opacity="0.85" />
          <path
            d="M24 88C54 86 78 74 96 54C110 38 122 26 134 18V94H24V88Z"
            fill="#95ba7c"
            stroke="#272b21"
            strokeWidth="1.5"
          />
          <path
            d="M24 91C58 90 88 86 134 74V94H24V91Z"
            fill="#e6b344"
            stroke="#272b21"
            strokeWidth="1.4"
          />
          <circle cx="96" cy="54" r="3.5" fill="#fffaf0" stroke="#272b21" strokeWidth="1.5" />
          <circle cx="122" cy="26" r="3.5" fill="#fffaf0" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
    case "allocation":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="122" cy="22" r="13" fill="#f8ce55" opacity="0.85" />
          <line x1="84" y1="24" x2="84" y2="92" stroke="#272b21" strokeWidth="1.7" />
          <line x1="42" y1="36" x2="126" y2="30" stroke="#272b21" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M32 62H62L47 36L32 62Z" fill="#71acaa" stroke="#272b21" strokeWidth="1.5" />
          <path d="M106 56H136L121 30L106 56Z" fill="#85a477" stroke="#272b21" strokeWidth="1.5" />
          <rect x="64" y="86" width="40" height="8" rx="2" fill="#d8a373" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
    case "debt":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="120" cy="24" r="14" fill="#f8ce55" opacity="0.85" />
          <rect x="28" y="48" width="46" height="22" rx="11" fill="#dc8a6d" stroke="#272b21" strokeWidth="1.5" />
          <rect x="86" y="34" width="46" height="22" rx="11" fill="#85a477" stroke="#272b21" strokeWidth="1.5" />
          <path d="M72 44L84 36M76 58L88 64" stroke="#272b21" strokeWidth="1.7" strokeLinecap="round" />
          <line x1="18" y1="94" x2="144" y2="94" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
    case "freedom":
      return (
        <svg className="playbook-art" viewBox="0 0 150 96" fill="none" aria-hidden="true">
          <circle cx="116" cy="24" r="16" fill="#f8ce55" opacity="0.88" />
          <path d="M22 94L62 42L94 74L114 52L144 94H22Z" fill="#85a477" stroke="#272b21" strokeWidth="1.5" />
          <line x1="62" y1="20" x2="62" y2="42" stroke="#272b21" strokeWidth="1.7" />
          <path d="M62 20L84 26L62 33V20Z" fill="#dc8a6d" stroke="#272b21" strokeWidth="1.4" />
          <line x1="14" y1="94" x2="146" y2="94" stroke="#272b21" strokeWidth="1.5" />
        </svg>
      );
  }
}
