# FILE 2 — BakiBoi (বাকিবই) / DokanLens AI (SMEChain Edition): Complete Master Architecture, Security, Testing & Execution Blueprint (ZERO CODE)

> **Event:** GDG DevFest Hackathon by BAIUST Computer Club (BAIUST Auditorium, Cumilla, 17 Dec 2026)
> **Team:** **Avengers (`BCC-34`)** — Approved, 4 Members, Level 3 Term II, Track: `Development and AI` | Competing against `46` Teams
> **Official Schedule:** Reporting `09:00–09:30 AM` | Sitting `09:31–10:00 AM` | Build `10:01 AM–1:00 PM` *(Verify at 09:00 AM if organizers allow coding right at 09:00 AM!)* | Judgment `1:01–1:30 PM` (`30` mins across `46` teams = `~40 sec–2 min` per team!) | Prize Giving `1:31–2:00 PM`
> **Phase-1 Legal Guarantee:** **ZERO APPLICATION CODE** inside this document. Pure architecture, specifications, state machines, cryptography specs, test plans, and honest cross-AI critiques (synthesized across **6 Research Sources [350+ Citations] + Google Stitch 8-Screen Design + Claude Pro CLI Hostile UX Audit + ChatGPT Codex CLI Hostile Security Audit**).

---

## 1. Executive Purpose, Verified Problem & Non-Chatbot Differentiation
* **Locked Sector:** **`FinTech & SMEs`**
* **Locked Website Name:** **`BakiBoi (বাকিবই) — DokanLens AI (SMEChain Edition)`**
* **Why This Wins Against 45 Other Teams:**
  1. **Zero-Typing Capture (Destroys `TallyKhata` / `Hishabee` Manual Typing Friction):** Bangladesh has `1.17–1.188 crore` economic units (`56%+` informal), `95.2%` of MSMEs face cash crunch yet only `58%` apply for credit (`2.62%` rejected — merchants self-exclude because paper *baki khatas* aren't bank-ready!). Instead of typing, **BakiBoi** accepts:
     - **Mode A — Product Packet MRP Photo Scan** (snap chips/soap/oil packet -> printed MRP read cleanly via Gemini Vision!)
     - **Mode B — Bangla Voice Billing** (loose seasonal items like আলু, পেঁয়াজ, চাল without MRP -> spoken Bangla parsed to itemized Paid vs Baki!)
     - **Mode C — Paper Baki Khata / Supplier Chalan Scan** (digitizes existing handwritten pages with yellow low-confidence confirm!)
  2. **Two-Party Dual-Account Trust (`🏪 Retailer <-> 👤 Consumer`):** Unlike one-sided apps where customers later dispute *"আমি এত টাকা বাকি নেইনি!"*, the Retailer saves an itemized bill (`⏳ Pending Consent`) and the Consumer confirms (`✅ ঠিক আছে`) or disputes (`❌ ভুল আছে`) on their own phone — turning every confirmed receipt into a **Server-Authenticated, Tamper-Evident `HMAC-SHA256` Hash-Chained Record**!
  3. **Honest bKash/Nagad Suspicious Proof Screener:** Screens pasted SMS / uploaded screenshots against deterministic official sender patterns (`bKash`/`NAGAD`/`16247`/`16167` vs `017xx` personal numbers), `TrxID` format, balance arithmetic, and Gemini visual forensics — clearly labeled **"AI-Assisted Simulated Proof Screener"** advising merchants to verify in their official wallet app!
  4. **Encrypted Offline Local Vault + 1-Click Anonymized CMSME Bank-Ready Pack PDF:** Works even when Wi-Fi is switched off, protects local drafts with real **`AES-256-GCM`** encryption, and exports an anonymized monthly summary separating **`Dual-Verified Hash-Chained`**, **`Self-Logged Cash`**, and **`Pending/Disputed`** records + missing-document checklist (`Trade License`, `NID`, `TIN/Bank Statement`).
  5. **Strict Non-Chatbot Compliance (BCC PDF Page 5):** ZERO chatbot window anywhere. Every Gemini API call converts messy multimodal media into strict structured JSON while **100% deterministic integer-paisa code** handles all money, ageing, and cryptographic verification!

---

## 2. Friend-Laptop Environment, Required Applications & Setup Checklist (At 09:00–10:01 AM)
* **CRITICAL RULE:** Create the hackathon codebase inside a **BRAND-NEW EMPTY FOLDER** (e.g., `%USERPROFILE%\Hackathon_Workspace\bakiboi-app`) ONLY AFTER organizers officially announce coding start! NEVER push Sakib's personal memory/capsule folder to the hackathon GitHub repo!
* **Required Installed Applications & Runtimes (Auto-verified in Stage 0):**
  1. **Google Antigravity 2.0** (REQUIRED for the **$5 Google Cloud credit**!) — verify version 2.0 before 09:00 AM!
  2. **Node.js 20/22 LTS + npm/pnpm** (Next.js App Router, React, TypeScript, Tailwind CSS, Vitest, Playwright)
  3. **Git** (version control + clean commit timestamps proving work started after 09:00 AM!)
  4. **Python 3.11+** (already powering `fugu-gateway` MCP + `agy-fast` + `hooks.json` via Sakib's Capsule v15.1!)
  5. **Claude Desktop** (interconnected with Antigravity via `fugu-gateway` & `LIVE_BRIDGE.md` for parallel UI polish/debugging)
  6. **Cloud Accounts (Chrome 1-Click Login — 2 Minutes Total):**
     - **Google AI Studio (`aistudio.google.com`)**: Grab server-side `GEMINI_API_KEY`; immediately list active Flash/Multimodal model IDs at 10:01 AM and lock the fastest verified JSON-capable multimodal model ID into `.env.local`!
     - **Supabase (`supabase.com` Free Tier)**: Create fresh project `bakiboi-hackathon` -> copy `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` (server-only!) + generate random 32-byte `LEDGER_HMAC_SECRET` in `.env.local`!
     - **Vercel (`vercel.com`)**: Deploy right in **Stage 1 (`10:25 AM`)**! **WHY MANDATORY EARLY?** Phone camera, microphone (`getUserMedia`), and Web Crypto API (`crypto.subtle` for `AES-256-GCM` & `SHA-256`) **REQUIRE HTTPS** (`http://192.168.x.x` on a phone WILL FAIL!).
  7. **Local LLM Decision (Brutal Honesty from Both Audits):** Skip installing `Ollama / Gemma` during the 3-hour sprint on a no-GPU laptop (`3–10 tok/s`, garbles Bangla OCR, risks eating 20+ minutes). NEVER claim `"Offline AI"` if no local LLM is running — instead showcase genuine **Offline-First Encrypted Local Vault + Deterministic Math + Offline Queue + Service Worker Reload**!

---

## 3. Complete Database, Concurrency & Realtime Sync Architecture (Prose Spec — Zero Code)
To satisfy **ChatGPT Codex CLI's hostile concurrency & Supabase audit**, implement **3 clean PostgreSQL tables** in Supabase (strictly storing **ALL money as `BIGINT` integer paisa** — e.g., `৳70.00 = 7000 paisa` — NEVER floating-point floats!):

1. **`accounts` Table:**
   - Columns: `id (UUID PK)`, `role ('retailer' | 'consumer')`, `display_name`, `shop_name (nullable)`, `phone_masked`, `pin_hash (PBKDF2/scrypt server demo hash)`, `created_at`.
   - Pre-seeded realistic Cumilla dummy accounts ONLY (ZERO real personal phone/NID data!): `রহিম স্টোর, কুমিল্লা` (Retailer) + 4 dummy Customers (`করিম মিয়া`, `সালাম উদ্দিন`, `রফিকুল ইসলাম`, `মায়ের দোয়া ফার্মেসি`).
2. **`ledgers` Table (One Chain Head Per Retailer-Consumer Pair!):**
   - Columns: `id (UUID PK)`, `retailer_id (FK)`, `consumer_id (FK)`, `head_hash (TEXT NOT NULL DEFAULT 'GENESIS')`, `head_seq (INT NOT NULL DEFAULT 0)`, `confirmed_baki_paisa (BIGINT NOT NULL DEFAULT 0)`, `updated_at`.
   - **Atomic Fork Prevention (Codex Fix!):** Never allow `NULL` `prev_hash`! Every ledger starts with non-null `head_hash = 'GENESIS'`. When confirming a transaction, execute an **atomic database transaction (Postgres RPC / Row-Level `SELECT ... FOR UPDATE` on `ledgers`)** that verifies `expected_prev_hash == ledgers.head_hash`, computes the server-signed `HMAC-SHA256`, appends the sealed block, and advances `head_hash` & `head_seq` atomically! Reject stale/concurrent forks with HTTP 409 and deduplicate retries via `idempotency_key (UUID UNIQUE)`!
3. **`transactions` Table:**
   - Columns: `id (UUID PK)`, `ledger_id (FK)`, `idempotency_key (UUID UNIQUE)`, `seq_no (INT nullable until confirmed)`, `created_by_account_id (FK)`, `confirmed_by_account_id (FK nullable)`, `source_mode ('MRP_SCAN' | 'VOICE' | 'KHATA_PHOTO' | 'PARTIAL_PAYMENT' | 'CORRECTION')`, `items_json (JSONB — each item stores name, qty, unit_paisa, line_paisa, proof_type, local_thumb_ref, transcript_snippet, ai_confidence)`, `total_paisa (BIGINT)`, `paid_paisa (BIGINT)`, `baki_paisa (BIGINT)`, `status ('PENDING_CONFIRM' | 'DUAL_VERIFIED' | 'DISPUTED')`, `dispute_reason (TEXT nullable)`, `prev_hash (TEXT nullable until confirmed)`, `record_hmac (TEXT nullable until confirmed)`, `created_at`, `confirmed_at`.
   - **Strict Integrity Constraints:**
     - `UNIQUE(ledger_id, prev_hash)` (prevents competing genesis or branched chains!).
     - **No Self-Confirmation Rule:** Server enforces `confirmed_by_account_id != created_by_account_id` AND checks participant membership in `ledgers`!
     - **Append-Only Finality:** Client has ZERO direct UPDATE/DELETE permission on `DUAL_VERIFIED` rows (enforced via Supabase RLS + Server Route Handlers!). Any disputed correction creates a new `CORRECTION` / replacement entry rather than mutating sealed history!
4. **Auditorium-Proof Two-Device Sync (Realtime + Resilient Fallback):**
   - **Primary:** Subscribe to Supabase Realtime **scoped strictly to active `ledger_id`** (never global `postgres_changes` across all rows — avoids single-thread RLS saturation!). Pair with lightweight authorized Broadcast ping for `<300ms` phone-to-laptop visual updates!
   - **Fallback:** Whenever WebSocket disconnects or lags on crowded auditorium Wi-Fi, automatically activate **3-second jittered polling with exponential backoff + deduplication**, reconciling against authoritative DB state on reconnect!
   - **Offline Queue & Reload:** Install a minimal **Service Worker (PWA Cache-First shell)** + self-hosted fonts/CSS so toggling Wi-Fi OFF and even reloading the page keeps the entire UI & encrypted local vault 100% functional, queuing offline actions with an `"Offline Queued"` pill until reconnect!

---

## 4. Genuine Encryption/Decryption & Tamper-Evident Cryptography Architecture (Codex + Claude Verified)
1. **Browser-Native `AES-256-GCM` Encrypted Local Vault (`Web Crypto API`):**
   - **Purpose:** Encrypts cached ledger snapshots, offline draft bills, and downloadable `.json` local backups so plain JSON sales data NEVER sits exposed in `localStorage` / `IndexedDB`!
   - **Key Derivation:** **`PBKDF2-HMAC-SHA256`** with a **fresh cryptographically random `>=16-byte` salt** per vault + benchmarked iteration count (`100,000`–`310,000` iterations, measured on demo phone so unlock stays `<250ms`!). Store `salt` and `iterations` alongside the ciphertext envelope.
   - **Per-Write Nonce Uniqueness:** Generate a **brand-new cryptographically random `96-bit (12-byte)` IV** for EVERY SINGLE encryption call (including updates — NEVER reuse an IV under the same key!), using a **`128-bit` GCM authentication tag** + **AAD (Additional Authenticated Data)** binding `{vault_id, schema_version, record_type}`!
   - **Key Lifecycle:** Keep the derived `CryptoKey` **strictly in JavaScript RAM** (never persisted to storage!), auto-lock on Sign Out or inactivity, and reject wrong PIN/passphrase cryptographically via GCM tag verification failure!
   - **Honest Threat-Model Disclosure:** Describe the 4-digit PIN honestly as a **"PBKDF2-protected convenience PIN"** (10,000 combinations = ~13.3 bits entropy), offer an **optional high-entropy vault passphrase** for production strength, and never claim immunity against XSS or full OS compromise!
2. **Server-Authenticated `HMAC-SHA256` Tamper-Evident Chain (`SMEChain`):**
   - **Canonical Serialization:** Concatenate fixed-order UTF-8 fields (`v1|ledger_id|seq_no|prev_hash|created_by|confirmed_by|total_paisa|paid_paisa|baki_paisa|canonical_sorted_items_json|confirmed_at_iso`) with zero whitespace drift.
   - **Server Signing (`RFC 2104`):** Server computes `record_hmac = HMAC_SHA256(LEDGER_HMAC_SECRET, canonical_payload)` inside the atomic confirmation endpoint!
   - **Verification & Live `"চুরি করে দেখুন (Simulate Tamper)"` Demo Mode:**
     - `Verify Chain` re-walks all `DUAL_VERIFIED` blocks from `"GENESIS"` -> verifies `prev_hash` linkage + server `HMAC-SHA256`!
     - Clicking the explicit **`DEMO: Simulate Tamper (চুরি করে দেখুন)`** button alters a demo copy's `baki_paisa` (`৳20 -> ৳2`) without the server secret -> the integrity verifier immediately flags **RED & TORN** on that exact block (`Block #18 Broken: Expected ৳20, Found ৳2`), with a 1-click **`Restore Clean Chain`** button!
   - **Honest Claim:** Always call it **"Server-Authenticated, Tamper-Evident Hash Chain"** (not "immutable blockchain" — external public anchoring is honestly placed on the production roadmap!).

---

## 5. Server-Side Gemini Multimodal AI APIs & Guardrails (4 Clean Endpoints)
All 4 API routes live in Next.js server handlers (`GEMINI_API_KEY` NEVER exposed to browser!), enforce **10-second timeouts**, compress images client-side via HTML Canvas (`max 1024px`, `~120 KB JPEG`) before upload, and strictly validate Gemini's JSON output with **Zod** on the server!

1. **`POST /api/scan-mrp` (Product Packet MRP Scan):**
   - Input: Compressed packet photo. Output JSON: `{ product_name, mrp_paisa, confidence_0_to_1, multiple_prices_found, notes }`.
   - Guardrails: If `mrp_paisa` missing or `confidence < 0.85` -> yellow highlight forcing user tap/edit; never silently invent prices! Attach local cropped thumbnail as **Per-Line Visual Proof**!
2. **`POST /api/voice-bill` (Bangla Voice Billing — Loose/Seasonal Items):**
   - Input: Compressed WebM/MP4 audio clip (5–15s) OR edited Bangla transcript. Output JSON: `{ transcript_bn, customer_name_guess, items: [{name, qty, line_paisa, confidence}], paid_paisa, notes }`.
   - Guardrails: Deterministic code computes `total_paisa = sum(items.line_paisa)` and `baki_paisa = total_paisa - paid_paisa`; warns clearly if `paid_paisa > total_paisa` (prevents negative baki!). Attach exact Bangla transcript beside each loose item!
3. **`POST /api/scan-khata` (Paper Baki Khata / Supplier Chalan Scan — Secondary Capture Mode):**
   - Input: Cropped paper page photo. Output JSON: `{ rows: [{customer_name, item_summary, total_paisa, paid_paisa, date_text, confidence}] }`.
   - Guardrails: Mandatory yellow review table (`Confirm All` required before saving!); **10:30 AM Switch Gate** — if real khata handwriting accuracy < 4/5 rows, immediately elevate **MRP Scan + Bangla Voice + Judge QR Confirm** as hero flow and disclose clearly if using seeded khata demo presets!
4. **`POST /api/verify-bkash` (AI-Assisted Simulated bKash/Nagad Proof Screener):**
   - Input: Pasted SMS text AND/OR uploaded screenshot.
   - Layer 1 (Deterministic Rules Run FIRST — 0ms): Check official alphanumeric/shortcode sender patterns verified on real Bangladeshi phones (`bKash`, `NAGAD`, `16247`, `16167` vs `017xx`/`018xx`/`019xx`/`016xx` personal mobile numbers), `TrxID` alphanumeric format, and balance arithmetic (`old_balance + amount == new_balance`).
   - Layer 2 (Gemini Multimodal Screening): Inspects screenshot for mismatched font weights, misaligned status bar/timestamps, and edited amount overlays.
   - Output: Strictly ONE of **3 Honest Verdicts** (`Suspicious Proof — Verify in bKash/Nagad App`, `Format Consistent — Still Confirm in Official App`, `Unreadable — Retake Photo`). NEVER claim `"Money did not arrive"` as legal proof!

---

## 6. Complete Built-In Automated Testing & Verification Suite (Executed Before 12:30 PM Freeze!)
No fake "fully tested" claims — ship REAL automated tests executed and verified inside the sprint:
1. **Vitest Unit & Crypto Security Suite (`npm test`):**
   - **Integer Paisa Invariants:** `10 + 20 === 30` paisa, rejects floating-point/excess decimals, rejects `paid > total` negative baki, `Confirmed` vs `Pending` balance math strictly separated (`120000` confirmed + `2000` pending != `122000` confirmed!).
   - **AES-256-GCM Vault Tests:** Roundtrip encrypt -> decrypt matches byte-for-byte; **two encryptions of identical plaintext produce distinct 96-bit IVs**; **wrong PIN/passphrase throws GCM auth failure**; **1-byte ciphertext/AAD mutation throws auth failure**!
   - **HMAC-SHA256 Chain Tests:** Valid 6-block chain passes `verifyChain()`; altering 1 paisa on Block #3 fails at exact index `3`; deleting/reordering a block fails; non-null `"GENESIS"` check passes!
   - **bKash Rule & Schema Tests:** Personal `017xx` sender flags `Suspicious`; real `bKash`/`NAGAD` format passes format check; malformed/missing-field Gemini JSON rejected cleanly by Zod validator!
2. **Playwright / Browser E2E & Anti-Slop Visual Smoke Check (`390px` Mobile + `1280px` Desktop):**
   - **Two-User Interlock Flow:** Retailer creates `৳70` bill (`৳50` paid, `৳20` baki) -> Consumer sees `Pending` -> Consumer taps `✅ ঠিক আছে` -> Both views show `🔒 Dual-Verified` + confirmed balance increases by `৳20`!
   - **Unauthorized / Self-Confirm Rejection:** Retailer cannot confirm own bill; duplicate idempotency submission does not double-count!
   - **Simulate Tamper & Restore:** Clicking `Simulate Tamper` triggers crimson broken-block banner; `Restore` returns green!
   - **Offline Vault Reload:** Switch browser context offline -> reload page -> app loads via Service Worker, unlocks encrypted vault, and renders CMSME A4 print preview cleanly with **0 console errors**!
   - **12-Rule Anti-Slop & WCAG 2.2 Gate:** Verify `0` horizontal overflow at `390px`, every button `>=44px` height, `Noto Sans Bengali` loaded locally, zero `"Kirana"`, zero `"96% (14/14)"`, zero dead buttons!

---

## 7. Honest Claims Kill-List, Ruthless Cut Order & 40-Second Stage Demo Script
### Claims to Kill vs Defensible Engineering Truth (Codex + Claude Consensus)
| Banned Buzzword Claim | Exact Defensible Truth for CSE Faculty Judges |
| :--- | :--- |
| "Bank-grade security / Immutable blockchain" | **"Server-authenticated, tamper-evident HMAC-SHA256 hash chain"** |
| "Unhackable PIN / 100% on-device PDPA" | **"AES-256-GCM encrypted local drafts (PBKDF2 convenience PIN) + zero-PII AI scan"** |
| "এই টাকা আসেনি (Verified fake bKash)" | **"AI-assisted simulated proof screener — always confirm balance in bKash/Nagad app"** |
| "96% (14/14 settled)" / "৳1,220 total due" | **"14/14 settled"** / **"৳1,200 confirmed + ৳20 pending"** |
| "Offline AI" (without running Ollama) | **"Offline-first encrypted local vault + deterministic ledger + sync queue"** |

### Ruthless Time-Collapse Cut Order (If Running Behind Schedule!)
1. **Cut #1 (First to drop):** Paper Khata cursive OCR (use honest seeded preset + keep **MRP Scan + Bangla Voice** live!)
2. **Cut #2:** Bangla financial insights chips & decorative Landing polish
3. **Cut #3:** Local AES-GCM vault encryption (ONLY if broken — and immediately remove any "encrypted" UI label if cut!)
4. **NEVER CUT (The Championship Core):** **Product MRP + Bangla Voice Quick Bill -> Two-Device Consumer Confirm -> Server-Signed HMAC-SHA256 Chain + `"চুরি করে দেখুন"` Live Tamper Proof -> Passing Automated Tests!**

### Unbeatable 40-Second Stage Demo Script ("বাকি নিয়ে ঝগড়া শেষ!")
* **0:00–0:15 (Physical Prop + Voice):** Hold up a real chips packet -> snap MRP (`৳10`) + speak `"আলু ১ কেজি ৬০ টাকা, নগদ ৫০ দিয়েছে"` -> instant itemized receipt with cropped MRP thumbnail + Bangla transcript (`Total ৳70 | Paid ৳50 | Baki ৳20`)!
* **0:15–0:25 (Breakthrough #1 — Judge IS the Customer!):** Judge scans QR on their own phone (backup: teammate's phone) -> taps **`✅ ঠিক আছে`** -> laptop receipt turns **GREEN `🔒 Dual-Verified`** live!
* **0:25–0:34 (Breakthrough #2 — `"চুরি করে দেখুন"` Tamper Proof):** Tap `Simulate Tamper` (`৳20 -> ৳2`) -> receipt turns **RED & TORN** showing broken HMAC block + old vs altered amount!
* **0:34–0:40 (Breakthrough #3 — Encrypted Vault + bKash Screener):** Show wrong PIN rejected -> right PIN unlocks AES-GCM vault + point to simulated bKash proof screener & 1-click CMSME Bank PDF *(keep deep Q&A ready for offline reload & architecture!)*.

### Post-Hackathon Production Improvement Roadmap (For Judge Q&A Only!)
* Daily Merkle-root anchoring to a public transparency log (converting tamper-evident -> publicly verifiable non-repudiation).
* Official bKash/Nagad merchant webhook integration & Bangladesh Bank CMSME API sandbox.
* Optional device-bound WebAuthn Passkeys + high-entropy recovery passphrase + on-device Gemma 4 E4B on NPU phones.
