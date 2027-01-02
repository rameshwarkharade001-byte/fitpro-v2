<div align="center">

# FITPRO — Gym Management System

### **COMMAND YOUR GYM FLOOR. RUN ON AUTOPILOT.**

*Built for Indian gym owners & fitness studios who want zero hardware costs, zero fee leakage, and total command of their floor straight from a smartphone.*

<br />

[![Try Now — Live Demo](https://img.shields.io/badge/%F0%9F%9A%80%20Try%20Now%20%E2%80%94%20Live%20Demo-FF5500?style=for-the-badge&logo=vercel&logoColor=0A0A0C)](https://fitpro-v2.vercel.app)

<br />

![React](https://img.shields.io/badge/React-19-0A0A0C?style=flat-square&logo=react&logoColor=A3E635)
![Vite](https://img.shields.io/badge/Vite-8-0A0A0C?style=flat-square&logo=vite&logoColor=FF5500)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0A0A0C?style=flat-square&logo=tailwindcss&logoColor=A3E635)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20RLS-0A0A0C?style=flat-square&logo=supabase&logoColor=A3E635)
![Security](https://img.shields.io/badge/Security-Multi--Tenant%20RLS-0A0A0C?style=flat-square&logo=shield&logoColor=FF5500)
![Deploy](https://img.shields.io/badge/Hosted_on-Vercel-0A0A0C?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Why Use FITPRO?

Running a neighbourhood gym or fitness studio in India shouldn't require messy paper registers, chasing renewals manually, paying **₹15,000+ for biometric hardware**, or surrendering **2% gateway fees** to bloated Western software.

**FITPRO** replaces notebooks, spreadsheets, and expensive access terminals with one bold, mobile-first command deck — **100% live on your own Supabase database with zero dummy data.**

| Traditional Setup | With **FITPRO** |
| :--- | :--- |
| Paper attendance registers & missed renewals | **1-second camera QR gate** — zero biometric machine cost |
| Manual expiry date math & uncollected dues | **Auto-extend PostgreSQL triggers** update validity atomically on payment |
| 2% online payment gateway cuts on every renewal | **0% commission dynamic `upi://pay` QR** straight to your bank UPI ID |
| Scribbled receipts & awkward fee follow-ups | **1-tap WhatsApp PNG receipts** & pre-filled UPI expiry reminders |
| Expensive USD SaaS locked behind bloated desktop UIs | **Athletic dark-matte mobile-first UI** built for morning & evening rushes |

---

## Key Features

### Digital Gym ID Pass & 1-Second Live Camera QR Check-In / Check-Out
- Issues every athlete a **Digital Gym ID Pass** with serial ID, batch badge (`MORNING` / `EVENING` / `ALL-DAY`), live status pill (`ACTIVE` / `EXPIRING` / `EXPIRED` / `PAUSED`), and a **visual days-remaining validity bar**.
- Powered by `html5-qrcode`: scan passes using any phone camera (front/rear switch + QR image upload fallback) with instant **Lime / Orange / Red flash alerts**, audio chimes, and haptic feedback.
- Supports **full In/Out session tracking** with duration calculation (`1h 12m`), duplicate-scan protection, frozen-pass blocking, and manual quick check-in.
- Download passes as high-DPI PNG cards or share a **read-only, zero-PII pass link** (`/pass#data=...`) — members view their pass in any browser with **no app install required**.

### Auto-Extend Fee Engine & Live Profit Tracking
- Recording a payment fires a hardened **PostgreSQL trigger** (`auto_extend_membership()`) that automatically extends `expiry_date` and flips payment status inside one atomic transaction.
- Supports **partial / split payments** (`UPI`, `Cash`, `Card`) with automatic `balance_due` tracking and balance-settlement entries (`0 months` without double-extending).
- Embeds a **0%-commission dynamic `upi://pay` QR** right inside fee collection flows for instant GPay, PhonePe, or Paytm scans.
- Includes **Membership Freeze / Pause & Resume** (medical or travel holds) that freezes remaining days and shifts `expiry_date` forward automatically on resume.
- Real-time **Revenue vs. Expenses** area chart and **Batch Heat** attendance breakdown powered by `recharts` — built strictly from real database rows.

### 1-Tap Direct WhatsApp Fee Receipts & Expiry Reminders
- Generate high-DPI **FITPRO Paid Receipt PNG cards** and send them directly to a member's WhatsApp in **1 tap** via the native Web Share API (`navigator.share`).
- Instant `https://wa.me/91<phone>?text=...` structured receipt fallback, printable PDF invoice view, and one-click copy text.
- Top-bar **Expiry Alert Bell** flags due and overdue athletes with 1-tap UPI fee reminders and same-day duplicate tracking.
- Includes a ready-to-deploy **Supabase Edge Function** (`supabase/functions/expiry-reminders`) for automated daily 9:00 AM IST WhatsApp reminders via `pg_cron` + `pg_net`.

### Walk-In Enquiry CRM, Indian Diet / BMI Tracker & CSV Backup
- Capture walk-in visitors, follow up on WhatsApp, and **convert leads into members in 1 tap**.
- Surface churn risk early with the **`At-Risk 7d+`** retention filter powered by 30-day attendance history, paired with 1-tap win-back templates.
- Assign customizable **Indian Workout & Diet Plans** (Veg Muscle Gain, Desi Fat Loss, Beginner Foundation) and send them cleanly over WhatsApp.
- Built-in **BMI & Body Progress Tracker** using WHO Asian/Indian BMI cutoffs, plus **formula-safe UTF-8 CSV exports** (Excel & Google Sheets ready) for Members, Payments, Expenses, and Leads.

### Red-Team Hardened Multi-Tenant Security
- **Strict Supabase RLS** enabled across all 6 tables (`gyms`, `members`, `attendance`, `payments`, `expenses`, `enquiries`) scoped strictly to `auth.uid() = owner_id`.
- **Cross-tenant IDOR protection** on `payments` and `attendance` (`WITH CHECK` verifies `member_id` belongs to the caller's own `gym_id`, enforced again inside the Postgres trigger).
- **Clean Hard Deletes (`ON DELETE CASCADE`)** with explicit `DELETE` RLS policies, `.select('id')` silent-failure checks, and in-app confirmation modals.
- **Auth & Frontend Hardening**: dedicated `/reset-password` recovery guard (`PASSWORD_RECOVERY` interception), strict `CHECK` constraints blocking negative/tampered fees, HTML-escaped + CSP-locked printable receipts, CSV formula-injection neutralization (`CWE-1236`), QR payload validation, and HTTP security headers in `vercel.json`.

---

## Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, `lucide-react` |
| **Analytics & QR** | `recharts`, `html5-qrcode`, `qrcode.react`, HTML5 Canvas PNG export |
| **Backend & Database** | Supabase (PostgreSQL, Auth, Google OAuth, Row Level Security, Triggers, Edge Functions) |
| **Hosting & Routing** | Vercel (SPA rewrites for `/reset-password` & `/pass`, HTTP security headers) + Netlify `_redirects` |
| **Automation** | GitHub Actions (`keep-supabase-alive.yml` cron every 3 days to prevent free-tier DB pause) |

```mermaid
flowchart LR
  Owner["Gym Owner (Mobile / Desktop)"] --> App["FITPRO (React + Vite + Vercel)"]
  Member["Member Browser (/pass#data=...)"] -.->|"Read-Only, Zero PII"| App
  App -->|"Anon Key + JWT"| SupaAuth["Supabase Auth (Google / Email / Recovery)"]
  App -->|"RLS Scoped Queries"| Postgres[("Supabase PostgreSQL + Triggers")]
  Cron["GitHub Actions (Every 3 Days)"] -->|"GET /rest/v1/"| Postgres
  PgCron["Supabase pg_cron (Optional Daily)"] --> Edge["expiry-reminders Edge Function"]
  Edge --> WA["WhatsApp API / 1-Tap wa.me"]
```

---

## Quick Local Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/rameshwarkharade001-byte/fitpro-v2.git
cd fitpro-v2
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project credentials (never commit `.env` — it is already listed in `.gitignore`):

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

### 3. Run the Supabase Database Migrations
1. Open **Supabase Dashboard → SQL Editor**.
2. Run [`supabase/migrations/20270101_fitpro_production.sql`](supabase/migrations/20270101_fitpro_production.sql) (if setting up fresh) and then run [`supabase/migrations/20270102_fitpro_security_and_commercial.sql`](supabase/migrations/20270102_fitpro_security_and_commercial.sql) to harden RLS policies, revoke `anon` table privileges, and install the dormant approval/quota schema (defaulting to **open testing**: auto-approved and no 5-member cap until you toggle the Super Admin flags on).
3. Under **Supabase → Authentication → URL Configuration → Redirect URLs**, add:
   - `http://localhost:5173/reset-password`
   - `https://<your-deployed-domain>/reset-password`
4. *(Optional)* Enable **Google** under **Authentication → Providers** for 1-click Google Sign-In.

### 4. Start the Dev Server
```bash
npm run dev
```

Useful scripts:
```bash
npm run lint     # Run Oxlint checks
npm run build    # Production Vite build (dist/)
npm run preview  # Preview production bundle locally
```

### 5. Routes & Safe Demo Preview
- `/` — Marketing landing page & architecture specs
- `/demo` — Isolated in-memory interactive preview for portfolio reviewers (zero database reads/writes)
- `/pass#data=...` — Zero-PII read-only Digital Gym ID Pass viewer
- `/reset-password` — Supabase `PASSWORD_RECOVERY` handler
- `/privacy` — Privacy Policy (DPDP Act 2023 aligned)
- `/terms` — Terms of Service & Disclaimer

### 6. Optional Cloud Automation
- **Keep Supabase Free-Tier Alive:** Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **GitHub → Settings → Secrets and variables → Actions** to activate [`.github/workflows/keep-supabase-alive.yml`](.github/workflows/keep-supabase-alive.yml) (pings every 3 days + manual trigger support).
- **Automated Daily WhatsApp Expiry Reminders:** Deploy `supabase/functions/expiry-reminders`, configure `CRON_SECRET`, `WHATSAPP_WEBHOOK_URL`, and `WHATSAPP_API_TOKEN`, enable `pg_cron` + `pg_net`, and uncomment the `cron.schedule(...)` block at the bottom of the SQL migration.

---

## License & Legal

Copyright (c) 2027 **Rameshwar Kharade** / **RK Tech Solutions**. **All rights reserved.**

- [`LICENSE`](LICENSE) — Proprietary software terms (All Rights Reserved)
- [`PRIVACY_POLICY.md`](PRIVACY_POLICY.md) — Privacy Policy
- [`TERMS_AND_DISCLAIMER.md`](TERMS_AND_DISCLAIMER.md) — Terms of Service & Disclaimer
- [`SECURITY.md`](SECURITY.md) — Security architecture & vulnerability disclosure

---

<div align="center">

**FITPRO** — *Built for Indian Fitness Studios by RK Tech Solutions.*

[![Launch FITPRO](https://img.shields.io/badge/Launch%20FITPRO-Live%20App-A3E635?style=flat-square&logo=vercel&logoColor=0A0A0C)](https://fitpro-v2.vercel.app)

</div>
