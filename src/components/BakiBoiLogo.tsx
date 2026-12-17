"use client";

interface BakiBoiMarkProps {
  className?: string;
}

/** Custom BakiBoi (বাকিবই) vector brand mark: open ledger khata + two-party emerald verification seal */
export function BakiBoiMark({ className = "w-10 h-10" }: BakiBoiMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#065F46" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        stroke="#D9F8E8"
        strokeOpacity="0.24"
        strokeWidth="2"
      />
      {/* Left warm paper khata page */}
      <path
        d="M13 19C13 16.7909 14.7909 15 17 15H28.5C30.433 15 32 16.567 32 18.5V47.5C32 46.1193 30.8807 45 29.5 45H17C14.7909 45 13 43.2091 13 41V19Z"
        fill="#FAF8F5"
      />
      {/* Right verified mint ledger page */}
      <path
        d="M51 19C51 16.7909 49.2091 15 47 15H35.5C33.567 15 32 16.567 32 18.5V47.5C32 46.1193 33.1193 45 34.5 45H47C49.2091 45 51 43.2091 51 41V19Z"
        fill="#ECFDF5"
      />
      {/* Book spine */}
      <path d="M32 18.5V47.5" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
      {/* Ledger entries */}
      <path d="M18 23.5H27.5" stroke="#065F46" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M18 30H27.5"
        stroke="#065F46"
        strokeOpacity="0.65"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M18 36.5H24.5" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
      {/* Verified two-party check seal */}
      <circle cx="42" cy="31" r="8.5" fill="#065F46" />
      <path
        d="M38.2 31.2L40.8 33.8L46 28.4"
        stroke="#D9F8E8"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
