# Sakib Hackathon Live Cross-App Bridge (Antigravity <-> Claude Desktop)

> **Auto-Sync Rule:** Both Antigravity IDE and Claude Desktop (`filesystem` MCP) share this exact file in real time.
> After every major architectural decision, feature milestone, or fix, append 3-5 concise bullets here so the other app stays 100% in sync without copy-paste!

## 1. Hackathon Project & Goal
- **Event:** GDG DevFest Hackathon by BAIUST Computer Club (BAIUST Auditorium, Cumilla — 17 Dec 2026)
- **Team:** **Avengers (`BCC-34`)** — 4 Members, Level 3 Term II | Track: `Development and AI` | Competing: `46` Teams
- **Schedule:** Reporting `09:00–09:30 AM` | Sitting `09:31–10:00 AM` | Build `10:01 AM–1:00 PM` (Code Freeze `12:30 PM`) | Judgment `1:01–1:30 PM` (`~40s–2m`/team) | Prize Giving `1:31–2:00 PM`
- **Locked Sector & Project:** **`FinTech & SMEs`** — **`BakiBoi (বাকিবই) — DokanLens AI (SMEChain Edition)`**
- **Target Stack:** Google Antigravity 2.0 + Next.js (App Router, TS, Tailwind) + Google Gemini API (server-side only, Zod-validated JSON) + Supabase PostgreSQL/Realtime (`BIGINT` integer paisa) + Web Crypto `AES-256-GCM` Local Vault + Server `HMAC-SHA256` Hash Chain (`SMEChain`) + Vercel HTTPS (deploy in Stage 1 for phone camera/mic/WebCrypto!)
- **Clean Code Folder (Wait for Official Start!):** `E:\BakiBoi` (verified completely empty & isolated from `C:\Users\USER` git root!) — or `%USERPROFILE%\Hackathon_Workspace\bakiboi-app` (with explicit `git init` inside it). **ZERO app code before official build start!**
- **Demo URL:** `https://bakiboi.vercel.app` (deploying from `Sakib20050413/bakiboi` commit `1794260`)

## 2. Complete Reference Specs (Phase-1 Zero-Code — Shared Across Antigravity & Claude Desktop)
All 3 unabridged master documents are mirrored here for zero-loss access by both Antigravity and Claude Desktop (`filesystem` MCP):
1. `C:\Users\USER\Hackathon_Workspace\bakiboi_specs\01_BAKIBOI_MASTER_META_PROMPT.txt` — Master Execution Contract + 7-Stage Gated Pipeline (`S0`–`S7`)
2. `C:\Users\USER\Hackathon_Workspace\bakiboi_specs\02_BAKIBOI_COMPLETE_ARCHITECTURE_BLUEPRINT.md` — DB (`accounts`, `ledgers`, `transactions`), Concurrency (`head_hash='GENESIS'`, `SELECT ... FOR UPDATE`, `idempotency_key`), `AES-256-GCM` + `HMAC-SHA256`, 4 Gemini APIs, Vitest + Playwright Suite, Cut Order & 40s Demo Script
3. `C:\Users\USER\Hackathon_Workspace\bakiboi_specs\03_STITCH_DESIGN_DNA_AND_8SCREEN_SPEC.md` — Google Stitch 8-Screen Pixel Spec (4 Platforms × Desktop `1440px` / Mobile `390px`), Semantic Color Tokens, WCAG 2.2 AA (`min-h-[44px]`, `#64748B` input borders, `#92400E` amber text), Self-Hosted Fonts (`Plus Jakarta Sans`, `Noto Sans Bengali >=13px lh>=1.55`, `Spline Sans Mono`), & Mandatory Copy Corrections

## 3. Non-Negotiable Invariants & Honest Claims Kill-List
- **Integer Paisa Only:** All money stored/computed as integer paisa (`BIGINT`, e.g., `৳70 = 7000`); Gemini AI NEVER calculates totals/dues/ageing.
- **Zero Generic Chatbot:** Strictly NO chatbot window anywhere (BCC PDF Page 5).
- **Mandatory Copy Fixes (Override Stitch Mockups):**
  - NEVER `"Kirana"` -> ALWAYS `"Mudir Dokan"` / `"মুদি দোকান"`.
  - NEVER `"96% (14/14 settled)"` -> `"14/14 Settled"`.
  - NEVER mix pending into confirmed -> `"৳1,200 Confirmed"` + separate Amber `"+ ৳20 Pending"` pill.
  - NEVER `"tamper-proof"` / `"Bank-Grade"` / `"immutable blockchain"` -> `"Server-Authenticated, Tamper-Evident HMAC-SHA256 Hash Chain"`.
  - NEVER `"Unhackable PIN"` / `"Offline AI"` -> `"PBKDF2-Protected Convenience PIN (optional high-entropy Vault Passphrase)"` & `"Offline-First AES-256-GCM Encrypted Local Vault + Sync Queue"`.
  - NEVER `"এই টাকা আসেনি"` as proof -> `"Simulated bKash/Nagad Proof Screener"` with 3 honest verdicts advising check in official bKash/Nagad app.
  - Label navbar role toggle explicitly as **`DEMO SWITCH`**.
- **Anti-Slop Palette:** `#FAF8F5` Warm Paper Ivory, `#FFFFFF` cards, `#065F46` Deep Emerald, `#0F172A` Slate Ink, `#64748B` input borders, `#E5E7EB` non-interactive dividers only, `#DC2626/#FEF2F2/#991B1B` Crimson, `#FFFBEB/#92400E` Warm Amber. ZERO purple/indigo gradients, ZERO dark neon, ZERO CDN fonts!
- **Ruthless Cut Order:** #1 Paper Khata cursive OCR -> #2 Bangla Insights & Landing extras -> #3 Local AES-GCM vault (only if broken; remove label!) -> **NEVER CUT:** MRP Photo + Bangla Voice Quick Bill -> Two-Device QR Confirm -> Server `HMAC-SHA256` Chain + `"চুরি করে দেখুন"` Tamper Proof -> Passing Automated Tests!

## 4. Live Progress & Decisions Log
- [INIT] Capsule v15.0 loaded: 10 Master Domain Hubs (95 Subdomains) + Full Offline Memory Bridge + `fugu_memory.db` (32 Playbooks, 18 Lessons).
- [15 Dec 2026, 15:02] **STATUS: Claude Code CLI Active | Antigravity resumes after 7h token reset**
  - Checked: `fugu-gateway` responds (10 servers listed), 10/10 Domain Hubs have `SKILL.md`, `README_SPRINT.md` created.
  - WARNING: `C:/Users/USER` is a git root — always isolate app repo (`E:\BakiBoi` is verified OUTSIDE `C:/Users/USER` git root!).
- [17 Dec 2026, 09:32] **STATUS: Phase-1 Complete Context Ingested (Antigravity Gemini 4 Neon)**
  - Ingested all 3 unabridged BakiBoi master specs (`01_BAKIBOI_MASTER_META_PROMPT.txt`, `02_BAKIBOI_COMPLETE_ARCHITECTURE_BLUEPRINT.md`, `03_STITCH_DESIGN_DNA_AND_8SCREEN_SPEC.md`) into both `%USERPROFILE%\.gemini\memory_bridge\bakiboi_specs\` and `%USERPROFILE%\Hackathon_Workspace\bakiboi_specs\`.
  - Updated `00_LATEST_CROSS_AI_CONTEXT.md`, `00_MASTER_ORCHESTRATOR_ALL_PROJECTS.md`, `02_LIVING_MEMORY.md`, `LIVE_BRIDGE.md`, and SQLite `fugu_memory.db` (`projects`, `playbooks`, `lessons` + FTS5 index rebuilt).
  - Verified laptop toolchain: **Node `v24.12.0`**, **npm `11.6.2`**, **Git `2.46.2`**, **Python `3.12.4`**, **Claude Code CLI (`C:\nvm4w\nodejs\claude.ps1`)**, **Claude Desktop `filesystem` MCP** mapped to `Hackathon_Workspace`.
  - Kept `E:\BakiBoi` **100% empty & clean** per Phase-1 Compliance & Invariant #1 (waiting for official coding start!).
- [17 Dec 2026, 11:36] **STATUS: Claude Pro CLI Security Audit 100% Patched + Portable Laptop Migration Bundle Pushed!**
  - **API Key Guard:** New `gdp-event-utnymd` pasted key (`...Vm2Ztji`, 52 chars) failed live check (`HTTP 401`) -> kept verified working 53-char `GEMINI_API_KEY` (`200 OK`) intact on local & Vercel!
  - **Claude Security & Audit Fixes Applied:** Removed `confirm_token` & `pin_demo` from `GET /api/ledger` & `GET /api/transactions/[id]`; moved Gemini API key from URL query to `x-goog-api-key` header; wrapped `JSON.parse` in safe `422` try/catch; fixed seed `seq++` bug; added WCAG `role="dialog"` + `Esc` + `aria-live` + `htmlFor`/`id` + `aria-pressed`; fixed `14 Settled Bills`.
  - **Upgrades Shipped:** Real server `POST /api/verify-chain` (computes actual `storedServerHmac ≠ recomputedServerHmac`), genuine Web Crypto `AES-256-GCM` Encrypted Backup Export/Restore (`src/lib/vault.ts` + 4 Vitest tests -> `13/13 PASS`), 16kHz Mono WAV browser audio encoder (`45s` cap), inline price editing (`• দোকানদার সংশোধিত`), & 2 deterministic Bangla Financial Insight Chips.
  - **Portable New-Laptop Bundle:** `_handoff_temp/` (`NEW_LAPTOP_RESUME_PROMPT.md`, `FULL_CONTEXT_HANDOFF.md`, `specs/01..03`, `LIVE_BRIDGE_SNAPSHOT.md`, and 1-click `cleanup_for_submission.ps1`) + `.env.example` + `supabase/migrations/001_bakiboi_core_schema.sql` (ZERO secrets in Git!).
- [17 Dec 2026, 10:40] **STATUS: Full-Stack BakiBoi MVP Built, Tested (9/9 Vitest PASS), Next.js Build PASS, Pushed to GitHub & Deploying to Vercel HTTPS!**
  - Repo: `E:\BakiBoi\bakiboi-app` (`Sakib20050413/bakiboi` commit `1794260`, repo-local Git `Sakib20050413`, `.env.local` gitignored).
  - Supabase: `bakiboi-hackathon` (`qihmyjccstctpfhscbkn`, `ap-southeast-1`) migrated with `accounts`, `ledgers`, `transactions`, RLS + 3 atomic `SECURITY DEFINER` RPCs (`rpc_create_pending_tx`, `rpc_confirm_tx`, `rpc_dispute_tx`).
  - Vercel: `prj_l4tEiqstDrdhqeCn77omsb6Mez63` (`sin1`) configured with all 5 env vars (`GEMINI_API_KEY`, `GEMINI_MODEL_ID=gemini-2.5-flash`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `LEDGER_HMAC_SECRET`).
  - Tests & Build: `npm test` (`9/9 PASS` in `562ms`), `npm run build` (`0 TS errors`, `10/10` routes built in `1s`).
  - Remaining: Verify live Vercel HTTPS URL + live E2E flow (MRP/Voice -> QR Confirm -> Tamper RED/GREEN -> bKash -> PDF) on 390px phone & desktop!
  - **Gemini API:** Live-verified `gemini-2.5-flash` (`1.85s` JSON PASS on `generativelanguage.googleapis.com/v1beta`). `gemini-2.5-flash-lite` is HTTP 404 (deprecated — DO NOT USE; use `gemini-2.5-flash` with `thinkingBudget: 0` + fallback `gemini-3.1-flash-lite`). **Critical Guard:** Always ask Gemini for `amount_taka`, NEVER `paisa` (Gemini returned `60` instead of `6000`!); convert `Math.round(taka * 100)` deterministically in TypeScript!
  - **Supabase MCP (`supabase_mcp`):** LIVE after retry! Org `Sakib20050413's Org` (`lmupmoarqwqztuuurmra`), 1 active project (`baiust-lostfound`), 2 inactive -> **1 Free Tier active slot READY** for `bakiboi-hackathon` in Singapore (`ap-southeast-1`).
  - **Vercel MCP (`vercel-plugin_vercel`):** LIVE! `sakib20050413`, Team `team_Z6yC6197OK5xAGThVSACLOp9`, GitHub linked.
  - **Claude Pro CLI Verdict (`CONDITIONAL-GO` — Critical Lock-Ins):**
    1. Scaffold into **`E:\BakiBoi\bakiboi-app`** (lowercase — avoids npm capital-letter fail in `BakiBoi` AND stays outside `C:\Users\USER` git root!).
    2. Set **repo-local Git identity** (`Sakib20050413` / `md.najmus.sakib.rahatul.2005@gmail.com`) — global git is friend's `tanbin69` (DO NOT touch global!).
    3. **Tailwind v4:** Define tokens in `globals.css` `@theme`, NOT `tailwind.config.js`.
    4. **HMAC Self-Break Fix:** Store `confirmed_at_iso TEXT`, canonical-sort JSON keys, sign in Node + atomic Postgres RPC (`SELECT ... FOR UPDATE`), verify on server, use identical `LEDGER_HMAC_SECRET` in local + Vercel!
    5. **Auditorium-Proof Sync:** Proxy Supabase via Next.js API routes + `1.5s` polling primary (avoids Wi-Fi TLS drops & custom-PIN RLS Realtime silence!); add random confirm token to QR URL!
    6. **Scope Lock to Hit 12:30 PM Freeze (149 min):** Cut Paper Khata cursive OCR, `জমা` partial payment, `Self-Logged Cash` PDF row, and dishonest `"Zero PII in AI Calls"` claim right now. Keep AES-GCM + SW strictly optional (only if ahead at 12:12 PM — if cut, remove all `"Encrypted/Offline"` UI labels!). Trim stage script to **30s** (teammate's phone primary, judge's phone bonus).

## 5. Next Action / Handoff
- **Waiting for Official Coding Start (`10:01 AM`, or earlier if organizers allow at `09:30 AM`):**
  - Run **Stage 0 Preflight**: Confirm target empty repo folder (`E:\BakiBoi` vs `Hackathon_Workspace\bakiboi-app`), verify `GEMINI_API_KEY` + lock live `GEMINI_MODEL_ID`, set up fresh Supabase project `bakiboi-hackathon` keys + random 32-byte `LEDGER_HMAC_SECRET` in `.env.local`, and verify `.gitignore`.
  - Immediately proceed strictly stage-by-stage (`S1 -> S2 -> S3 -> S4 -> S5 -> S6 -> S7`), stopping at every Verification Gate!
