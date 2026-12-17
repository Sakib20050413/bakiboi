# BakiBoi (বাকিবই) — DokanLens AI (SMEChain Edition)

> **Team Avengers (`BCC-34`)** • GDG DevFest Hackathon by BAIUST Computer Club (17 Dec 2026)  
> **Sector:** FinTech & SMEs | **Track:** Development and AI

## Problem
Bangladesh has `1.17+ crore` MSMEs and neighborhood *Mudir Dokans* relying on paper *baki khatas*. Manual typing apps fail at the counter during rush hours, one-sided entries trigger frequent customer disputes (*"আমি এত টাকা বাকি নেইনি!"*), fake bKash/Nagad SMS scams hurt micro-merchants, and informal paper records block CMSME bank credit access.

## Solution (Zero Generic Chatbot)
**BakiBoi** eliminates typing and builds two-party verified trust:
1. **Zero-Typing Capture:** Scan packaged product MRP photos (`POST /api/scan-mrp`) or speak loose items in Bangla (`POST /api/voice-bill`) via **Google Gemini 2.5 Flash** (structured Zod-validated JSON only — **100% deterministic integer-paisa `BIGINT` math** handles all totals and dues).
2. **Two-Party Dual-Account Confirmation + Judge QR:** Saving a bill creates a `PENDING_CONFIRM` entry and generates a live **Customer QR Code** (`/c/[txId]?t=[token]`). The customer scans on their phone and taps **`✅ ঠিক আছে`** (or **`❌ ভুল আছে`** to dispute).
3. **Server-Authenticated, Tamper-Evident `HMAC-SHA256` Hash Chain (`SMEChain`):** Confirmed bills are sealed atomically in Supabase PostgreSQL (`SELECT ... FOR UPDATE`, non-null `GENESIS` anchor, `UNIQUE(ledger_id, prev_hash)`, RLS blocking direct client mutations). Includes a live **`DEMO: চুরি করে দেখুন (Simulate Tamper)`** verifier that flags altered blocks in crimson.
4. **Simulated bKash/Nagad Proof Screener:** Deterministic sender/TrxID rules + Gemini visual screening with 3 honest verdicts advising merchants to confirm balance in their official wallet app.
5. **CMSME Bank-Ready A4 PDF:** Strictly separates `Dual-Verified Hash-Chained` from `Pending/Disputed` balances with default customer anonymization + bank document checklist.

## Stack
- **Frontend:** Next.js 16 (App Router, TypeScript), Tailwind CSS v4 (`@theme` semantic tokens, self-hosted `Plus Jakarta Sans`, `Noto Sans Bengali`, `Spline Sans Mono`), WCAG 2.2 AA (`min-h-[44px]`, `#64748B` input borders, `#92400E` amber text).
- **AI:** Google Gemini `gemini-2.5-flash` (`thinkingBudget: 0`, server-side only, 10s timeout, Zod validation).
- **Database & Security:** Supabase PostgreSQL (`ap-southeast-1`, `BIGINT` paisa, RLS + `SECURITY DEFINER` atomic RPCs, server `HMAC-SHA256`).
- **Testing & Hosting:** Vitest unit/crypto suite + Vercel HTTPS (`sin1`).

## Run Locally
```bash
npm install
npm test
npm run dev
```
Set `GEMINI_API_KEY`, `GEMINI_MODEL_ID`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `LEDGER_HMAC_SECRET` in `.env.local`.
