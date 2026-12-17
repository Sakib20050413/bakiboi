"use client";

interface BakiBoiMarkProps {
  className?: string;
}

/** BakiBoi (বাকিবই) brand mark: red khata cover with stitched spine, ledger page and a saffron taka coin */
export function BakiBoiMark({ className = "w-10 h-10" }: BakiBoiMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#B5172B" />
      {/* stitched spine */}
      <path d="M0 14C0 6.268 6.268 0 14 0V64C6.268 64 0 57.732 0 50V14Z" fill="#8C0E20" />
      <path
        d="M11 4L3 18L11 32L3 46L11 60M3 4L11 18L3 32L11 46L3 60"
        stroke="#FFF4E6"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* white label plate */}
      <rect x="20" y="14" width="36" height="30" rx="2" fill="#FFFFFF" />
      <rect x="23" y="17" width="30" height="24" rx="1" stroke="#B5172B" strokeWidth="1.6" />
      <path d="M27 25H49" stroke="#B5172B" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M27 32H45"
        stroke="#B5172B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="1.5 2.5"
      />
      {/* taka coin */}
      <circle cx="47" cy="50" r="8" fill="#C97400" />
      <circle cx="47" cy="50" r="5.5" fill="#F6A81C" />
      <circle cx="47" cy="50" r="3.5" stroke="#C97400" strokeWidth="1" strokeDasharray="1.4 1.6" />
    </svg>
  );
}
