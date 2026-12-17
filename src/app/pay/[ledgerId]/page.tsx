"use client";

import { use, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { formatTaka } from "@/lib/money";
import { BakiBoiMark } from "@/components/BakiBoiLogo";
import { PayDuePanel } from "@/components/PayDuePanel";
import { useCustomerProfiles } from "@/lib/use-profiles";
import { usePaymentSource } from "@/lib/payment-source";
import type { LedgerApiPayload } from "@/lib/client-utils";

/**
 * Customer-facing payment link / QR target: /pay/<ledgerId>
 * Shows the customer's confirmed due for one shop and lets them pay (demo gateway).
 */
export default function PayPage({ params }: { params: Promise<{ ledgerId: string }> }) {
  const { ledgerId } = use(params);
  const [data, setData] = useState<LedgerApiPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/ledger", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: LedgerApiPayload) => {
        if (!alive) return;
        if (json.ok) setData(json);
        else setError("হিসাব লোড করা যায়নি");
      })
      .catch(() => alive && setError("ইন্টারনেট সংযোগ দেখুন"));
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const entries = useCustomerProfiles(data);
  const { record, serverMode } = usePaymentSource(data);
  const entry = entries.find((e) => e.ledger.id === ledgerId);
  const shopName = entry?.retailer?.shop_name || entry?.retailer?.display_name || "দোকান";
  const customerName = entry?.consumer?.display_name || "ক্রেতা";

  return (
    <div className="min-h-screen bg-surface">
      <header className="vault-stage text-vault-ink">
        <div className="max-w-md mx-auto px-5 pt-5 pb-7 space-y-6">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BakiBoiMark className="w-9 h-9 rounded-xl" />
              <span className="khata-wordmark text-2xl leading-none">বাকিবই</span>
            </span>
            <span className="bn-text text-sm text-vault-muted truncate max-w-[50%]">{shopName}</span>
          </div>
          <div>
            <p className="bn-text text-base text-vault-muted">
              {entry ? `${customerName}, আপনার বাকি` : "আপনার বাকি"}
            </p>
            <p className="taka text-5xl font-extrabold leading-tight">
              {entry ? formatTaka(entry.profile.outstandingPaisa) : "—"}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-5 space-y-4">
        {!data && !error && (
          <p className="bn-text text-center text-on-surface-variant py-10 flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" /> হিসাব লোড হচ্ছে...
          </p>
        )}
        {error && <p className="bn-text text-center text-khata font-semibold py-10">{error}</p>}
        {data && !entry && (
          <p className="bn-text text-center text-khata font-semibold py-10">এই পেমেন্ট লিংকটি সঠিক নয়।</p>
        )}
        {entry && (
          <PayDuePanel
            ledgerId={entry.ledger.id}
            shopName={shopName}
            customerName={customerName}
            duePaisa={entry.profile.outstandingPaisa}
            serverMode={serverMode}
            onPay={async (amountPaisa, method) => {
              const rec = await record({ ledgerId: entry.ledger.id, amountPaisa, method, recordedBy: "consumer" });
              setReloadKey((k) => k + 1);
              return rec;
            }}
          />
        )}
        <p className="bn-text text-center text-xs text-on-surface-variant">
          হিসাবে ভুল আছে? সরাসরি দোকানে যোগাযোগ করুন।
        </p>
      </main>
    </div>
  );
}
