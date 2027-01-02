# Security Policy — FITPRO

**Copyright (c) 2027 Rameshwar Kharade. All rights reserved.**  
**Maintainer:** Rameshwar Kharade — RK Tech Solutions  
**Security Contact:** `rameshwarkharade001@gmail.com`  
**Production URL:** `https://fitpro-v2.vercel.app`

---

## 1. Security Architecture Overview

FITPRO is a multi-tenant React 19 + Vite 8 application backed by Supabase (PostgreSQL + Auth + Edge Functions) and hosted on Vercel.

### Key Controls Implemented
1. **Multi-Tenant Row Level Security (RLS):**
   - Enabled across all 6 application tables: `public.gyms`, `public.members`, `public.attendance`, `public.payments`, `public.expenses`, and `public.enquiries`.
   - All table privileges are explicitly revoked from the `anon` role (`REVOKE ALL ... FROM anon`).
   - Tenant ownership is strictly scoped to `(SELECT auth.uid())` via `public.gyms.owner_id`.
   - Cross-tenant foreign-key references on `attendance` and `payments` are blocked by **qualified** `EXISTS` checks (`m.gym_id = attendance.gym_id` / `m.gym_id = payments.gym_id`) and re-verified inside the `auto_extend_membership()` trigger.
2. **Dormant Approval Gate & Quota Infrastructure (Open Testing Mode):**
   - Frontend gates (`src/lib/features.js`) and migration `20270102` default to **open testing** (`enforceApprovalGate = false`, `enforceMemberLimit = false`, `approval_status = 'approved'`, `member_limit = 100000`) so sign-ups can test immediately without waiting for manual approval.
   - `protect_gym_commercial_fields()` (`SECURITY INVOKER`) still blocks clients from modifying `owner_id`, `approval_status`, `plan_tier`, `member_limit`, `approved_at`, or `subscription_ends_at`, and `enforce_gym_member_limit()` stays installed so commercial limits and manual Super Admin approval can be switched on cleanly later.
3. **Secret Hygiene:**
   - Frontend bundles only use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public/publishable client key).
   - `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, and `WHATSAPP_API_TOKEN` exist **exclusively** as server-side environment secrets in the Deno Edge Function (`supabase/functions/expiry-reminders/index.ts`), never in client bundles, `VITE_*`, or `NEXT_PUBLIC_*` variables.
   - The scheduled reminder Edge Function validates `CRON_SECRET` using a constant-time comparison (`timingSafeEqual`).
4. **Application & Browser Hardening:**
   - HTTP security headers in `vercel.json`: strict `Content-Security-Policy` (compatible with Supabase Auth, Google OAuth, Google Fonts, `html5-qrcode`, and QR canvas export), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and restricted `Permissions-Policy`.
   - Dedicated `/reset-password` route intercepts `PASSWORD_RECOVERY` before mounting authenticated views.
   - Printable HTML receipts escape all user input and enforce an inline `default-src 'none'; style-src 'unsafe-inline';` CSP meta tag.
   - CSV exports neutralize formula injection (`CWE-1236`).
   - Shareable digital passes (`/pass#data=...`) expose zero PII (no phone numbers, fee amounts, or payment history) and use the URL hash fragment only.
   - Demo preview (`/demo`) executes strictly in-memory with zero database writes.
   - QR scanner validates decoded payloads against an allowlist regex before matching.
   - Fee, balance, plan duration, and pause bounds are validated via PostgreSQL `CHECK` constraints.

---

## 2. Known Deployment Hardening Notes

- **Mobile/Android Wrapper (`capacitor.config.json` & `network_security_config.xml`):** Local Capacitor Android configuration currently allows mixed/cleartext traffic for local dev flexibility. For Play Store / production APK releases, switch `allowMixedContent` to `false` and remove `<base-config cleartextTrafficPermitted="true" />`.
- **Optional Password Minimum:** Client signup currently validates `>= 6` characters (matching Supabase defaults) while password reset enforces `>= 8`. Raising Supabase Auth's minimum password length to `8+` (and enabling leaked password protection in Supabase Auth settings) is recommended for production.

---

## 3. Reporting a Vulnerability

Please report suspected security vulnerabilities **privately** before public disclosure:

- **Email:** `rameshwarkharade001@gmail.com`
- **Subject:** `[SECURITY] FITPRO Vulnerability Report`
- **Include:** Affected route/table/component, reproduction steps, proof-of-concept (without accessing other users' live gym data), and potential impact.

Do **not** open public GitHub issues containing active exploit details, secrets, or personal data.

### Disclosure Expectations
- We aim to acknowledge reports within **48 hours**.
- Confirmed issues are triaged and patched based on severity, and we will coordinate credit if desired.
- Good-faith research that respects tenant boundaries, avoids DoS/spam, and refrains from data exfiltration is appreciated.

---

## 4. Ownership Notice

This document and all referenced security implementations are proprietary to **Rameshwar Kharade / RK Tech Solutions**.  
Copyright (c) 2027 Rameshwar Kharade. All rights reserved. See [`LICENSE`](./LICENSE).
