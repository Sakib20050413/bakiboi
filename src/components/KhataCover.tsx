"use client";

import { useEffect, useState } from "react";

interface KhataCoverProps {
  shopName?: string;
  /** Called once the cover has finished turning open. */
  onOpened: () => void;
}

const BN_YEAR = "১৪৩৩";

/** Row of stacked taka coins drawn along the top edge of the cover. */
function CoinArc() {
  const coins: { x: number; y: number; dark: boolean }[] = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = -8 + t * 406;
    const y = -6 + Math.sin(t * Math.PI) * 150;
    coins.push({ x, y, dark: i % 3 === 0 });
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 390 200"
      preserveAspectRatio="xMidYMin slice"
      className="absolute inset-x-0 top-0 w-full h-[200px] pointer-events-none"
    >
      {coins.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y})`}>
          <circle r="16" fill={c.dark ? "#A84A00" : "#C97400"} />
          <circle
            r="14"
            fill="none"
            stroke={c.dark ? "#EE7D11" : "#F6A81C"}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="0 8"
          />
          <circle r="9" fill={c.dark ? "#EE7D11" : "#F6A81C"} />
          <circle
            r="6"
            fill="none"
            stroke={c.dark ? "#A84A00" : "#C97400"}
            strokeWidth="1.5"
            strokeDasharray="2 2.5"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * Full-screen red khata cover shown when the app first opens.
 * "খাতা খুলুন" swings the cover open like a book page, then reveals the app.
 */
export function KhataCover({ shopName, onOpened }: KhataCoverProps) {
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onOpened, reduce ? 0 : 950);
    return () => window.clearTimeout(timer);
  }, [opening, onOpened]);

  return (
    <div
      className="fixed inset-0 z-50 [perspective:1600px]"
      role="dialog"
      aria-modal="true"
      aria-label="বাকিবই খাতা"
    >
      <div
        className="absolute inset-0 khata-spine overflow-hidden flex flex-col origin-left transition-transform duration-[1s] ease-[cubic-bezier(.5,.05,.2,1)] [backface-visibility:hidden]"
        style={{
          backgroundColor: "#B5172B",
          transform: opening ? "rotateY(-100deg)" : "rotateY(0deg)",
        }}
      >
        <CoinArc />

        <div className="relative flex-1 flex items-center justify-center pl-[52px] pr-6 py-10">
          <div className="w-full max-w-sm flex flex-col">
            <div className="bg-white p-2 rounded-[4px] shadow-[0_18px_40px_-18px_rgba(42,14,18,0.6)]">
              <div className="border-2 border-khata rounded-[2px] px-5 pt-6 pb-7 flex flex-col gap-4">
                <h1 className="khata-wordmark text-center text-khata text-[56px] sm:text-[64px] whitespace-nowrap">
                  বাকিবই
                </h1>
                <p className="bn-text text-center text-on-surface text-lg font-medium -mt-1 mb-1">
                  দোকানের সব বাকি এক খাতায়
                </p>
                <div className="khata-field">
                  <span className="bn-text text-khata font-semibold">দোকান</span>
                  {shopName ? (
                    <span className="bn-text text-on-surface text-lg font-semibold truncate">
                      {shopName}
                    </span>
                  ) : (
                    <span className="bn-text text-on-surface-variant text-sm">
                      লগইনের পর আসবে
                    </span>
                  )}
                </div>
                <div className="khata-field">
                  <span className="bn-text text-khata font-semibold">সাল</span>
                  <span className="bn-text text-on-surface text-lg font-semibold">{BN_YEAR}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => setOpening(true)}
              disabled={opening}
              className="mt-12 min-h-[58px] rounded-[10px] bg-accent hover:bg-accent-hover text-on-accent text-xl font-bold bn-text cursor-pointer tactile-press focus-visible:outline-white"
            >
              খাতা খুলুন
            </button>
            <p className="bn-text mt-4 text-center text-[15px] text-[#FFE3E5]">
              ছবি বা মুখে বলে হিসাব • ক্রেতা নিজে ✅ দিয়ে নিশ্চিত করেন
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
