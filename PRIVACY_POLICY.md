# Privacy Policy — FITPRO

**Effective Date:** January 2, 2027  
**Last Updated:** January 2, 2027  
**Operator / Data Fiduciary:** Rameshwar Kharade, RK Tech Solutions ("we", "us", "our")  
**Application:** FITPRO — Gym Command OS (`https://fitpro-v2.vercel.app`)  
**Contact:** `rameshwarkharade001@gmail.com`

---

## 1. Ownership & Scope

FITPRO is proprietary software owned by **Rameshwar Kharade / RK Tech Solutions**.  
Copyright (c) 2027 Rameshwar Kharade. All rights reserved.

This Privacy Policy explains how personal data is collected, processed, stored, and protected when gym owners ("Subscribers"), staff, or gym members ("Members") access or use FITPRO. It is designed with India's **Digital Personal Data Protection Act, 2023 (DPDP Act)** principles in mind.

---

## 2. Roles Under Data Protection Law

- **Gym Owner Account Data:** RK Tech Solutions acts as the Data Fiduciary for gym owner authentication, onboarding approval status, subscription tier, and workspace configuration.
- **Gym Member Data:** Each gym owner acts as the Data Fiduciary for their own members' data (names, mobile numbers, attendance, payments, workout/diet plans, and enquiries). RK Tech Solutions provides the software platform and processes that data strictly on the gym owner's behalf, isolated by PostgreSQL Row Level Security (RLS).

---

## 3. Data We Collect & Where It Lives

### A. Stored in Supabase (PostgreSQL + Auth)
- **Owner Authentication:** Email address, OAuth profile identifier (if signing in with Google), and encrypted authentication tokens managed by Supabase Auth.
- **Gym Workspace (`gyms`):** Gym name, optional UPI ID (`upi_id`), owner user ID (`owner_id`), onboarding approval status (`approval_status`), plan tier (`plan_tier`), configured member limit (`member_limit`), and subscription timestamps.
- **Member Records (`members`):** Full name, 10-digit Indian mobile number, batch (`morning`/`evening`/`both`), plan duration, fee amount, fee status, expiry date, optional pause timestamps, and last reminder date.
- **Attendance (`attendance`):** Member ID, gym ID, check-in date, check-in timestamp, and optional check-out timestamp.
- **Payments & Expenses (`payments`, `expenses`):** Payment amount, months added, payment mode (`upi`/`cash`/`card`), balance due, payment date, expense title, amount, and date.
- **Walk-in Enquiries (`enquiries`):** Prospect name, mobile number, and optional notes.

### B. Stored Only in the User's Browser (`localStorage`)
Certain non-critical convenience preferences are stored locally on the device (`fitpro_v2_*` keys) and are **not** sent to RK Tech Solutions analytics servers:
- Same-day WhatsApp reminder tracking markers
- Assigned workout/diet templates and member BMI/weight progress logs
- Local backup copies of receipt branding extras (gym contact phone, address, GSTIN, footer note)
- Local backup metadata for payment modes and paused passes

### C. Read-Only Shareable Member Pass (`/pass#data=...`)
When a gym owner generates a shareable digital pass link, the payload lives solely in the URL **fragment** (`#data=...`), which browsers do not send to web servers. It includes only gym name, member display name, member ID code, batch, expiry date, plan months, optional plan title, and pause state — **no phone numbers, fee amounts, payment history, or database credentials**.

### D. Safe Demo Preview (`/demo`)
The portfolio/evaluation Demo Mode operates entirely **in-memory** inside the browser using fictional sample records. It makes **zero** database calls and does not store or modify live gym records.

---

## 4. How We Use Information

1. Authenticate gym owners and isolate each gym's data across tenants.
2. Enforce onboarding approval gates and subscription plan limits server-side.
3. Power QR gate check-ins/check-outs, membership auto-extensions, receipts, and business reporting.
4. Generate user-initiated WhatsApp (`wa.me`) links and UPI (`upi://pay`) QR codes locally without routing payments through RK Tech Solutions.
5. Operate optional automated expiry reminders if explicitly configured by the deployment owner via Supabase Edge Functions and a WhatsApp gateway.
6. Maintain platform security, prevent abuse, and respond to support or legal requests.

We **do not sell, rent, or monetize** gym owner or member personal data, and we do not embed third-party advertising trackers.

---

## 5. Third-Party Infrastructure & Sub-Processors

- **Vercel** — Web application hosting, CDN delivery, and HTTP security headers.
- **Supabase** — Managed PostgreSQL database, Row Level Security (RLS), authentication, and optional Edge Functions.
- **Google Identity (OAuth)** — Only if the gym owner chooses "Continue with Google".
- **Google Fonts** — Typography delivery (`Barlow Condensed`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **WhatsApp (`wa.me`) & UPI Apps** — Opened only when the gym owner initiates a message or displays a UPI QR code; governed by those providers' respective privacy policies.

---

## 6. Security Measures

- Strict tenant isolation via Supabase **Row Level Security (RLS)** scoped to `auth.uid()` and qualified `gym_id` checks on every operational table.
- Server-side PostgreSQL triggers preventing privilege escalation on `approval_status`, `plan_tier`, and `member_limit`, and enforcing member quotas atomically.
- Client bundles use only the public Supabase URL and publishable/anon key — **never** `SUPABASE_SERVICE_ROLE_KEY` or secret credentials.
- Strict Content Security Policy (CSP), `X-Frame-Options: DENY`, `HSTS`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and CSV formula-injection neutralization (`CWE-1236`).
- See [`SECURITY.md`](./SECURITY.md) for full security architecture and vulnerability reporting instructions.

---

## 7. Data Retention & Deletion Rights

- Gym owners can export their records anytime via the in-app **Excel-Ready CSV Export Center** and permanently delete members (cascading linked payments and attendance), expenses, or enquiries directly from the app.
- To request complete workspace deletion or account removal under applicable law (including the DPDP Act 2023), email `rameshwarkharade001@gmail.com` from the registered owner email address. Verified requests are processed promptly unless retention is legally required.
- Gym members wishing to access, correct, or erase their membership record should contact their respective gym directly first, or escalate to RK Tech Solutions if needed.

---

## 8. Children's Privacy

FITPRO is designed for adult gym owners and fitness business operators. We do not knowingly create owner accounts for individuals under 18 years of age.

---

## 9. Changes to This Policy

We may update this Privacy Policy as FITPRO evolves. Changes will be reflected by the "Last Updated" date at the top of this page and inside the `/privacy` route of the application.

---

## 10. Grievance & Contact Details

**Rameshwar Kharade**  
RK Tech Solutions  
Email: `rameshwarkharade001@gmail.com`  
Web: `https://fitpro-v2.vercel.app`
