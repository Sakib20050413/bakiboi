# 🧠 BakiBoi (বাকিবই) — FULL HIGH-CONTEXT ORCHESTRATOR HANDOFF (ZERO SECRETS)

> **Event:** GDG DevFest Hackathon by BAIUST Computer Club (17 Dec 2026, BAIUST Auditorium, Cumilla)  
> **Team:** **Avengers (`BCC-34`)** — 4 Members, Level 3 Term II | Sector: `FinTech & SMEs` | Competing: `46` Teams  
> **Hard Freeze:** `12:30 PM` | **Judgment:** `1:01–1:30 PM` (`30` mins / `46` teams -> **30-second crisp live demo!**)

---

## 1. Live Infrastructure Identifiers (ZERO Secrets Here — All Secrets Live In Vercel!)
- **GitHub Repository:** `https://github.com/Sakib20050413/bakiboi` (branch `main`, repo-local author `Sakib20050413`)
- **Production HTTPS URL:** `https://bakiboi.vercel.app` (Vercel Project `prj_l4tEiqstDrdhqeCn77omsb6Mez63`, Team `team_Z6yC6197OK5xAGThVSACLOp9`, Region `sin1` Singapore)
- **Supabase Project:** `bakiboi-hackathon` (`qihmyjccstctpfhscbkn`, Org `lmupmoarqwqztuuurmra`, Region `ap-southeast-1` Singapore, `ACTIVE_HEALTHY`)
- **Verified Gemini Model:** `gemini-2.5-flash` (`thinkingConfig: { thinkingBudget: 0 }`, sent via `x-goog-api-key` header; `gemini-2.5-flash-lite` is 404 deprecated!)
- **GCP Event Credit Project:** `gdp-event-utnymd` (note: previous pasted key `...Vm2Ztji` had 52 chars / HTTP 401 — if Sakib copies the full 53-char key from AI Studio, live-test it BEFORE swapping `.env.local` + Vercel!)

---

## 2. Everything Already Built, Audited by Claude Pro CLI & Live-Verified
1. **Integer Paisa Engine (`src/lib/money.ts`)**: `BIGINT` integer paisa ONLY (`৳70 = 7000`), rejects floats/negatives/`paid > total`, strictly separates Confirmed (`৳1,200`) vs Pending (`+ ৳20`)!
2. **Server-Authenticated `HMAC-SHA256` Hash Chain (`src/lib/chain.ts` + `POST /api/verify-chain`)**:
   - Canonical sorted JSON (`TEXT`, not JSONB) + `confirmed_at_iso TEXT` (prevents Postgres roundtrip drift).
   - Non-null `"GENESIS"` head, `UNIQUE(ledger_id, prev_hash)`, atomic `SELECT ... FOR UPDATE` Postgres RPCs (`rpc_create_pending_tx`, `rpc_confirm_tx`, `rpc_dispute_tx`), RLS blocking direct `anon` writes.
   - **Claude Security Fix Applied:** `GET /api/ledger` & `GET /api/transactions/[id]` NEVER expose `confirm_token` or `pin_demo`! QR links strictly verify `?t=[token]`!
   - **Real Server Tamper Proof (`POST /api/verify-chain`):** Clicking `DEMO: টেম্পার পরীক্ষা করুন (Simulate Tamper)` executes the REAL server HMAC verifier on an in-memory altered copy (never mutates DB) and renders actual `storedServerHmac ≠ recomputedServerHmac` in crimson!
3. **Browser Web Crypto `AES-256-GCM` Encrypted Backup (`src/lib/vault.ts` + `AuthModal.tsx`)**:
   - `PBKDF2-HMAC-SHA256` (`100,000` iters, fresh random `16B` salt, fresh random `96-bit` IV per write, `128-bit` GCM tag + AAD, `CryptoKey` strictly in RAM).
   - Export `.json` & Verify Restore `.json` in Account Modal — wrong PIN throws genuine `AES-GCM Auth Failed` crimson error!
4. **Zero-Typing Capture (`POST /api/scan-mrp`, `POST /api/voice-bill`, `src/lib/audio-wav.ts`)**:
   - Client Canvas JPEG compression (`<=1024px`, `64x64` local thumbnail) + **16kHz Mono PCM WAV** browser audio encoder (`45s` cap — works on Android Chrome & iPhone Safari!).
   - Gemini API key moved to `x-goog-api-key` header + `try/catch JSON.parse` + Zod validation + **Inline Price Editing** (marks `• দোকানদার সংশোধিত`).
5. **All 4 Platforms (Desktop `1440px` + Mobile `390px`, WCAG 2.2 AA, Zero AI Slop)**:
   - Landing Page (`LandingView.tsx` — subtle CSS 3D serrated receipt card, `"Mudir Dokan"`, honest copy)
   - Retailer 4-Tab Dashboard (`Quick Bill`, `Customer Khata & SMEChain` + 2 deterministic Bangla Insight Chips + 3-Tone Tagada, `Simulated bKash Screener`, `CMSME Bank A4 PDF` with default Anonymize ON)
   - Consumer Portal (`ConsumerPortal.tsx`) + Standalone QR Confirm Page (`/c/[txId]?t=[token]`)
   - Mutual-Exclusion Auth + AES-256-GCM Backup Modal (`AuthModal.tsx` with `role="dialog"`, `Esc`, `aria-live`)
6. **Automated Tests:** `npm test` (`13/13` Vitest: integer paisa, 6-block HMAC chain & 1-paisa tamper detection, bKash scam rule, Zod rejection, AND 4 real Web Crypto `AES-256-GCM` tests!).

---

## 3. Exact Steps On The New Laptop (3 Minutes Total)
```powershell
git clone https://github.com/Sakib20050413/bakiboi.git
cd bakiboi
git config user.name "Sakib20050413"; git config user.email "md.najmus.sakib.rahatul.2005@gmail.com"
npm install --legacy-peer-deps
# Option A (fastest): pull all 5 verified secrets straight from Vercel!
npx vercel login; npx vercel link --project bakiboi; npx vercel env pull .env.local
# Option B: copy .env.example to .env.local and paste keys from Sakib's private note
npm test; npm run build
```

---

## 4. 30-Second Championship Stage Demo Script (46 Teams ÷ 30 Min = ~39s/Team!)
1. **0:00–0:10 (Zero-Typing Capture):** Pre-add Potato Chips MRP `৳10` (or snap packet) -> tap **Bangla Voice** `"আলু ১ কেজি ৬০ টাকা, নগদ ৫০ দিয়েছে"` -> instant itemized receipt (`Total ৳70 | Paid ৳50 | Baki ৳20`) -> click **`বিল সেভ ও ক্রেতাকে পাঠান`** -> QR pops up!
2. **0:10–0:18 (Two-Party Confirm — Teammate Phone Primary, Judge Phone Bonus!):** Teammate scans QR on 4G phone -> taps **`✅ ঠিক আছে`** -> laptop flips **GREEN `🔒 Dual-Verified`** within `1.5s`!
3. **0:18–0:25 (Server Tamper Proof):** Switch to **Khata** -> tap **`DEMO: টেম্পার পরীক্ষা করুন`** -> server `/api/verify-chain` flashes **RED & TORN** showing `Stored HMAC ≠ Recomputed HMAC` -> tap **`Restore Clean Chain`** -> green!
4. **0:25–0:30 (Closing Punch):** Show **AES-256-GCM Encrypted Backup** (wrong PIN fails) + **Simulated bKash Screener** + **A4 CMSME Bank PDF** (`Anonymize ON`).

---

## 5. 1-Click Auto-Cleanup Before Final Submission (Deletes All Non-Project Files!)
When ready to freeze & submit, run:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "_handoff_temp\cleanup_for_submission.ps1"
```
This automatically deletes `_handoff_temp/` and non-project boilerplate (`AGENTS.md`, temp logs), scans every tracked file for accidental secrets, runs `npm test` + `npm run build`, and commits & pushes a 100% clean production repo!
