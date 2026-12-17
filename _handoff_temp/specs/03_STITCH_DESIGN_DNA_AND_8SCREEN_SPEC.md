# FILE 3 — BakiBoi (বাকিবই) / DokanLens AI: Complete Google Stitch Design DNA & 8-Screen Pixel Specification (ZERO CODE)

> **Compliance:** 100% Phase-1 Legal (ZERO HTML, CSS, or JS code!). Extracted directly from `bakiboi_design_system.md`, all 8 Google Stitch screens (`https://stitch.google.com/projects/2345895792382477628`), and audited adversarially against Sakib's **12 Website Architecture Rules + WCAG 2.2 AA + Anti-Slop Gate** via Claude Pro CLI.
> **Visual Reference Companion:** `BAKIBOI_STITCH_UI_PREVIEW_FOR_TEAM.pdf` (4 pages, all 8 Desktop + Mobile screens) & `stitch_previews/` PNG folder.

---

## 1. Visual Identity & Anti-Slop Theme ("Warm Paper Ledger meets Emerald Trust")
* **Banned Slop:** ZERO generic dark-mode neon glows, ZERO purple/indigo/blue AI gradients, ZERO decorative Three.js loops, ZERO multi-axis cluttered charts, ZERO generic Tailwind default colors (`bg-emerald-700`, `text-slate-900` banned — always map named semantic tokens!).
* **Self-Hosted Offline Asset Mandate:** Bundle `Plus Jakarta Sans`, `Noto Sans Bengali`, `Spline Sans Mono`, Tailwind styles, and Lucide icons locally inside the Next.js build (ZERO runtime Google Fonts/Tailwind CDN reliance so Wi-Fi OFF reload never breaks typography or layout!).

### Exact Semantic Color Tokens (WCAG 2.2 AA Contrast-Audited)
| Token Name | Hex Value | Exact Usage & Contrast Guardrail |
| :--- | :---: | :--- |
| `surface` | `#FAF8F5` | Warm Paper Ivory page background (evokes a clean paper *baki khata*) |
| `surface-container-lowest` | `#FFFFFF` | Elevated ledger cards, forms, modals |
| `surface-container-low` | `#F4F1EA` | Subtle stat wells, total/paid/baki sub-boxes |
| `surface-container` | `#ECE8DF` | Secondary pill tracks, muted table headers |
| `surface-container-high` | `#E4DFD4` | Pressed/active neutral surfaces |
| `primary` | `#065F46` | Deep Emerald primary CTAs, verified lock icons, active role pills |
| `on-primary` | `#FFFFFF` | Text/icons on `primary` (`>7.8:1` AAA contrast) |
| `primary-container` | `#D9F8E8` | Soft emerald chip fill (Demo pill, Verified Repayment History) |
| `on-primary-container` | `#065F46` | Text on `primary-container` |
| `on-surface` | `#0F172A` | Primary slate ink text |
| `on-surface-variant` | `#475569` | Secondary labels & subtitles |
| `outline` | `#64748B` | **MANDATORY Input & Interactive Control Borders** (`>=3:1` UI contrast — fixes Stitch `#E5E7EB` 1.24:1 input-border weakness!) |
| `outline-variant` | `#E5E7EB` | Purely decorative non-interactive card dividers (`1px` hairline) |
| `error` | `#DC2626` | Overdue `30+d` badges, Tamper-Broken crimson banners, Sign Out outline |
| `error-container` | `#FEF2F2` | Soft crimson alert card fill |
| `on-error-container` | `#991B1B` | High-contrast dark crimson text on `error-container` |
| `warning` | `#D97706` | Icon accents for Pending Confirm / Yellow low-confidence OCR cells |
| `warning-container` | `#FFFBEB` | Pending Customer Consent card fill & low-confidence cell highlight |
| `on-warning-container` | `#92400E` | **MANDATORY Amber Text Color** (`>=5.2:1` contrast — NEVER use `#D97706` directly for small text!) |
| `success-container` | `#ECFDF5` | Verified `SHA-256 Dual-Verified` pill background |

---

## 2. Typography, Spacing, Shapes & 12-Rule Accessibility Grid
* **Font Families (Max 2 UI + 1 Hash Mono):**
  1. `Plus Jakarta Sans`: English headlines (`44px/52px 800` Desktop, `30px/38px 800` Mobile), section heads (`28px/36px 700`), card titles (`18px–20px 600–700`), body (`14px–16px 400–600`), with **`tabular-nums` MANDATORY** on every `৳` Taka amount, count, and timestamp!
  2. `Noto Sans Bengali`: **MANDATORY on ALL Bengali strings** (`>=13px` minimum, `line-height >= 1.55` so matra & kar glyphs NEVER clip — fixes Stitch `leading-tight` / `12px` Bengali label bug!). Verify `৳` Taka glyph alignment cleanly on both Windows & Android/iPhone.
  3. `Spline Sans Mono` (`12px/18px 500`): Short cryptographic `SHA-256` hash previews inside expandable `"বিস্তারিত / Details"` disclosures ONLY (never cluttering primary buttons!).
* **Layout & 8pt Grid:** Base `8px` spacing (`4px` micro-step), `16px` mobile horizontal gutters (`390px` viewport), `1280px` max-width centered container inside `1440px` desktop viewport.
* **Touch Targets & Safe Areas (WCAG 2.2 AA `2.5.8`):** EVERY button, role tab, `Verify Chain` chip, `Review` pill, and hash toggle MUST be **`>= 44px` height (`min-h-[44px]`)**! Mobile bottom navigation bar MUST include iOS/Android safe-area inset padding (`env(safe-area-inset-bottom)`).
* **5 Mandatory Interactive States on Every Control:** `Default`, `Hover`, `Focus-Visible` (`2px` solid `#065F46` ring with `2px` offset — fixes missing focus rings on Stitch mobile!), `Active/Pressed`, `Disabled` + explicit **`Loading (Skeleton/Spinner)`**, **`Empty`**, and **`Error (Retry)`** states!
* **Shapes & Motion:** Cards `12px` radius, inputs/buttons `8px` radius, badges/role-pills `9999px` full pill. Transitions strictly `120ms ease-out` (`transform`/`opacity` only, `CLS < 0.1`, respecting `prefers-reduced-motion`). Subtle tactile 3D layered depth (`CSS shadow + subtle serrated receipt bottom edge`) ONLY on the Landing Hero receipt card!

---

## 3. Critical Copy & Honesty Corrections (Mandatory Overrides Over Stitch Mockups!)
Every Stitch mockup bug caught during our hostile audit MUST be corrected in the real build:
1. **Replace Indian term `"Kirana"`** -> **`"Mudir Dokan"` / `"মুদি দোকান"` / `"Neighborhood Shops"`**!
2. **Fix Consumer Repayment Math:** Stitch showed `"96% (14/14 settled)"` (`14/14 = 100%`!) -> Show **`"14/14 Settled"`** cleanly (no contradictory percentage!).
3. **Fix Pending vs Confirmed Balance Math:** Stitch showed `"মোট বাকি ৳1,220"` including unconfirmed `৳20` (`300 + 900 + 20`) -> Show **`"৳1,200 Confirmed"`** prominently with a separate Amber pill **`"+ ৳20 Pending"`**!
4. **Honest Security & Privacy Copy (Judge-Proof!):**
   * NEVER claim `"tamper-proof"` or `"Bank-Grade"` -> Use **`"Tamper-Evident (SHA-256 Chained)"`**!
   * NEVER claim `"আপনার হিসাব শুধু ডিভাইসেই থাকে"` while calling Cloud Supabase/Gemini -> Show **`"AES-256-GCM Encrypted Local Drafts • Cloud Sync + AI Scan (Zero PII in AI Calls)"`**!
   * NEVER claim `"এই টাকা আসেনি"` on Fake bKash Check -> Show 3 honest verdicts:
     - Red: **`"সন্দেহজনক প্রমাণ — ভরসা করবেন না, নিজের bKash/Nagad অ্যাপে ব্যালেন্স দেখুন"`**
     - Green: **`"ফরম্যাট মিল আছে — তবু নিজের অ্যাপে ব্যালেন্স নিশ্চিত করুন"`**
     - Amber: **`"ছবি/টেক্সট স্পষ্ট নয় — পুনরায় আপলোড করুন"`**
5. **Shopkeeper-Friendly Bengali Button Labels:** Keep primary buttons dead-simple (`"✅ ঠিক আছে"`, `"❌ ভুল আছে"`, `"বিল সেভ ও পাঠান"`), keeping technical terms (`SHA-256`, `Block #18`, `prev_hash`) cleanly tucked inside `"বিস্তারিত / Verify Proof"` disclosures!
6. **Explicit Demo Switcher Labelling:** Label the instant Retailer <-> Consumer navbar switcher clearly as **`DEMO SWITCH`** so judges never mistake it for a security bypass where a customer can open a shopkeeper's dashboard!

---

## 4. Pixel-Level Specification Across All 8 Screens (4 Platforms × Desktop 1440px & Mobile 390px)

### Platform 1: Universal Pre-Login Landing Page (Screens 1 & 2 — Desktop + Mobile)
* **Navbar (`64px` height):** Left `BakiBoi (বাকিবই)` emerald book-ledger icon + `DokanLens AI` sublabel; Center 3 links (`Features`, `How It Works`, `Trust & Security`); Right 2 CTAs (`👤 Consumer Demo` outline + `🏪 Retailer Demo` solid emerald — compact pills on 390px mobile).
* **Hero Section (Split 2-col Desktop / Stacked Mobile, visible BEFORE login):**
  * Left: Eyebrow pill `"Built for Bangladeshi Mudir Dokan Commerce"`, H1 `"Zero-Typing Baki Khata & Two-Party Verified Trust"`, Bengali subtitle `"ছবি ও বাংলা ভয়েসে হিসাব — ক্রেতা-বিক্রেতা দুজনের সম্মতিতে সুরক্ষিত"`, 2 action CTAs (`Open Retailer Demo`, `Try Customer Portal`).
  * Right (Subtle Tactile 3D Showcase): Layered floating paper receipt card with soft elevation shadow + serrated paper edge (`রহিম স্টোর, কুমিল্লা`, emerald pill `🔒 SHA-256 Dual-Verified`, `করিম মিয়া • Block #18`, itemized `Potato Chips (MRP Scan) ৳10` + `আলু ১ কেজি (Bangla Voice) ৳60`, 3-column summary well `Total ৳70 | Paid ৳50 | Baki ৳20`, footer mono hash `sha256:8f4e...93b7` + `Confirmed by Both Parties`).
* **3-Step Visual Proof Strip (`Photo/Voice → Itemized Bill → Two-Party Confirm`)** + **4 Clean Feature Cards** (Anti-Slop compact grid): (1) Product MRP Photo & Bangla Voice Billing, (2) Dual-Account Confirm + SHA-256 Tamper-Evident Chain, (3) bKash/Nagad Suspicious Proof Forensic Checker, (4) AES-256-GCM Local Vault & CMSME Bank-Ready PDF.

### Platform 2: 🏪 Retailer Dashboard — দোকানদার অ্যাকাউন্ট (Screens 3 & 4 — Desktop + Mobile)
* **Top Header:** Shop identity (`রহিম স্টোর, কুমিল্লা`), `DEMO SWITCH: [🏪 Retailer | 👤 Consumer]` pill (`min-h-[44px]`), live sync badge (`Online • Realtime Synced` / `Offline Vault Mode`), and `🔒 Verify Chain` button (`min-h-[44px]`) + Account/Logout icon button.
* **4 Clean Navigation Tabs** (Desktop horizontal top tabs; Mobile sticky bottom nav with safe-area padding: `Quick Bill`, `Khata`, `bKash Check`, `Bank PDF` — **NEVER cram KPIs, Alerts, and PDF buttons under Quick Bill on 390px mobile!**):
  * **Tab 1 — Quick Bill & Capture (Hero Tab):**
    - 3 large `>=88px` action tiles: **`Scan Product MRP`** (camera/upload + 1-click Demo Preset), **`Bangla Voice Bill`** (mic + live timer + editable transcript + 1-click Demo Preset), **`Scan Paper Khata`** (photo/crop + 1-click Demo Preset).
    - **Instant Itemized Bill Editor Card:** Customer selector dropdown (full-width on mobile so `করিম মিয়া` never truncates!), itemized rows with **Per-Line Proof** (tiny cropped MRP thumbnail beside chips; exact Bangla voice transcript beside আলু), quantity/price inline edit, yellow highlight on `<85%` AI confidence rows requiring tap-to-confirm, deterministic `Total`, editable `Paid`, auto-computed `New Baki` (guards against negative baki / Paid > Total mismatch!), and full-width Emerald CTA **`Save & Send to Customer (বিল সেভ ও পাঠান)`** + **Live Customer QR Code Modal** (so a judge can scan & confirm on their own phone!).
    - *(Desktop right sidebar ONLY — moved to Tabs 2–4 on Mobile)*: 3 KPI cards (`Confirmed Baki ৳14,850`, `Overdue 30+ Days ৳4,200` Crimson, `Dual-Verified Blocks 18/20` Emerald) + quick jump cards to bKash Check & CMSME PDF.
  * **Tab 2 — Customer Khata, `SMEChain` Audit & Tagada:**
    - Search bar + Ageing Filter pills (`All`, `14+ Days`, `30+ Days Overdue`, `Pending Confirm`, `Disputed`).
    - Customer Ledger rows showing Confirmed vs Pending Baki, **`🔒 Dual-Verified` / `⏳ Pending` / `⚠️ Disputed`** badges, expandable `"বিস্তারিত"` showing `prev_hash -> curr_hash`, **"Record Partial Payment (জমা)"** action, **3-Tone Polite Bangla Tagada Drawer** (`নরম / সাধারণ / জরুরি` editable message + 1-tap WhatsApp deep link + Copy fallback), **2 Instant Bangla Financial Insight Chips** (*"গত ৩ মাসে কার কাছে সবচেয়ে বেশি বাকি?"*, *"আজকের মোট বিক্রি ও বকেয়া কত?"* citing exact row IDs!), AND the **`🔒 Verify Chain` + `"চুরি করে দেখুন (Simulate Tamper)"` Live Demo Toggle** (modifies a record locally -> chain validator turns that exact receipt **RED & TORN** showing Old vs Tampered amount + 1-click `Restore Clean Chain`!).
  * **Tab 3 — bKash/Nagad Suspicious Proof Checker:**
    - Toggle between **Paste SMS Text** and **Upload Payment Screenshot** (+ 2 One-Click Presets: Genuine Format vs Fake Personal-Number/Doctored Screenshot).
    - Shows deterministic checks (Official Alphanumeric/Shortcode ID `bKash`/`NAGAD`/`16247`/`16167` vs `017xx` personal number, TrxID alphanumeric pattern, balance arithmetic) + Gemini visual anomaly inspection -> outputs one of **3 honest verdicts** with clear warning to check the official wallet app.
  * **Tab 4 — CMSME Bank-Ready Vault & PDF Pack:**
    - Date-range summary separating **`Dual-Verified Hash-Chained`**, **`Self-Logged Cash`**, and **`Pending/Disputed`** totals (100% honest source labelling!), **Anonymize Customer Names/Phones Toggle (ON by default)**, Missing Bank Documents Checklist (`Trade License`, `NID`, `TIN / Bank Statement`), and **`Print / Save A4 CMSME PDF`** button (`@media print` clean A4 layout!).

### Platform 3: 👤 Consumer Account Portal — কাস্টমার অ্যাকাউন্ট (Screens 5 & 6 — Mobile-First + Desktop)
* **Header:** `করিম মিয়া • Customer Portal` + `DEMO SWITCH: 🏪 Retailer View` + Account/Logout icon.
* **Hero Balance Card:** **`মোট নিশ্চিত বাকি (Confirmed Due): ৳1,200`** + separate Amber pill **`+ ৳20 Pending`** + Emerald badge **`14/14 Settled`** (exact math!).
* **Pending Consent Card (Amber `#FFFBEB`, `#92400E` text):** `"নতুন বাকি অপেক্ষমাণ — রহিম স্টোর"` -> full itemized list with per-line MRP thumbnail / voice transcript (`Total ৳70 | Paid ৳50 | Baki ৳20`) -> 2 large `>=48px` buttons with double-tap loading lock:
  * Solid Emerald **`✅ ঠিক আছে (Confirm)`** -> seals `SHA-256` Dual-Verified block & syncs live to Retailer!
  * Soft Crimson Outline **`❌ ভুল আছে (Dispute)`** -> opens quick reason selector (`দাম বেশি`, `আইটেম ভুল`, `টাকা দিয়েছি`) notifying Retailer to issue a corrected replacement bill!
* **Verified Transaction History:** List of dual-verified receipts across shops (`রহিম স্টোর`, `মায়ের দোয়া ফার্মেসি`), each showing green `🔒 Dual-Verified` badge and collapsible `"বিস্তারিত (SHA-256 Proof)"` disclosure (plus `Offline Queued` badge if confirmed without internet).

### Platform 4: 🔐 Login, Session & Encrypted Backup (Screens 7 & 8 — Desktop + Mobile)
* **Strict Mutual-Exclusion State (Fixes Stitch Mockup Contradiction!):**
  * **When Logged Out (`Sign In` View):** Dual-Role Tabs (`🏪 দোকানদার (Retailer)` | `👤 কাস্টমার (Consumer)`), Bangladesh Phone (`+88 017XX-XXXXXX`, `#64748B` border) + 4-Digit Demo PIN / Vault Passphrase + Solid Emerald **`লগইন করুন (Sign In)`** + 2 instant 1-click Hackathon Demo Login pills (`Demo: রহিম স্টোর`, `Demo: করিম মিয়া`) + honest privacy footer (`🔒 AES-256-GCM Local Drafts • Demo Mode`). Wrong PIN shows clear inline crimson error!
  * **When Logged In (`Session, Backup & Logout` Drawer/Page):** Active user badge (`রহিম স্টোর, কুমিল্লা`), Vault Encryption Status (`AES-256-GCM Unlocked`), `18/20 Dual-Verified Blocks`, **`Download Encrypted Local Backup (.json)`**, **`Restore Backup (.json)`** (with corrupt-file error handling!), and Crimson **`লগআউট করুন (Sign Out)`** with confirmation modal that locks the local vault cleanly (`Signed Out Safely` state + `Restore Demo Session` button).
