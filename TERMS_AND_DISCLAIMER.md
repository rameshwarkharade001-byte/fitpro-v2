# Terms of Service & Disclaimer — FITPRO

**Effective Date:** January 2, 2027  
**Last Updated:** January 2, 2027  
**Provider:** Rameshwar Kharade, RK Tech Solutions ("we", "us", "our")  
**Application:** FITPRO — Gym Command OS (`https://fitpro-v2.vercel.app`)  
**Contact:** `rameshwarkharade001@gmail.com`

---

## 1. Acceptance of Terms

By accessing, evaluating, registering an account on, or using FITPRO, you agree to be bound by these Terms of Service & Disclaimer and our [Privacy Policy](./PRIVACY_POLICY.md). If you do not agree, do not use the platform.

---

## 2. Intellectual Property & Ownership ("All Rights Reserved")

**Copyright (c) 2027 Rameshwar Kharade. All rights reserved.**

FITPRO — including all source code, UI/UX designs, database schemas, PostgreSQL triggers and RLS policies, Edge Functions, documentation, logos, and branding — is the exclusive proprietary intellectual property of **Rameshwar Kharade / RK Tech Solutions**.

No portion of this software or repository may be copied, forked for resale, modified, reverse-engineered, redistributed, sublicensed, or operated as a competing SaaS product without prior written permission. See [`LICENSE`](./LICENSE) for full terms.

---

## 3. Open Testing, Onboarding Approval & Commercial Plans

1. **Open Testing Access:** During the open testing period, RK Tech Solutions may allow new gym workspaces immediate access without manual approval or a member cap. Free/open access to use the live application does **not** grant any open-source license or rights to the underlying code.
2. **Approval Gate (When Enabled):** When commercial onboarding is enabled, newly registered gym workspaces start in `pending` status until reviewed and approved (`approved`) by RK Tech Solutions.
3. **Free Tier & Member Limits (When Enabled):** When plan quotas are enabled, workspaces default to the `free` plan tier with a server-enforced cap of **5 members** (configurable per workspace via database administration). Adding members beyond the configured limit requires upgrading to a paid subscription plan (`pro` or `enterprise`).
4. **Anti-Tampering:** Plan tier, approval status, member limits, and subscription expiration dates are enforced server-side in PostgreSQL. Attempting to bypass tenant isolation or commercial controls is strictly prohibited and may result in immediate workspace suspension.
5. **Demo Mode (`/demo`):** The Demo Preview uses fictional in-memory data solely for evaluation and portfolio demonstration. No demo records persist to production databases.

---

## 4. Payments, UPI & Financial Responsibility

- FITPRO generates dynamic `upi://pay` QR codes and digital payment receipts using the UPI ID entered by the gym owner.
- **RK Tech Solutions is not a payment gateway, bank, escrow agent, or payment aggregator.** All membership fee payments flow directly from gym members to the gym owner's own UPI ID, cash register, or card terminal.
- Gym owners are solely responsible for verifying actual bank settlement, maintaining statutory tax/GST compliance, verifying GSTIN details printed on receipts, and honoring refunds or disputes with their members.

---

## 5. Acceptable Use & Data Responsibilities

You agree that you will:
- Collect member personal data (such as phone numbers) only with lawful notice and consent.
- Use WhatsApp reminder templates responsibly and comply with WhatsApp's Business/Messaging terms and anti-spam laws.
- Keep your owner credentials secure and notify us promptly of any suspected unauthorized access.
- Maintain your own periodic CSV backups of business-critical records.
- Never attempt cross-tenant access, automated scraping, vulnerability exploitation outside authorized disclosure, or disruption of service availability.

---

## 6. Health, Workout & Diet Disclaimer

FITPRO includes optional BMI calculation (using WHO Asian/Indian cutoffs) and customizable workout/diet templates for gym administrative convenience.
- **Not Medical Advice:** These templates and calculations do not constitute medical, nutritional, physiotherapy, or clinical diagnosis or treatment.
- Gym owners, trainers, and members must consult qualified medical professionals before starting, modifying, or recommending any exercise or diet regimen, especially for individuals with injuries or medical conditions.

---

## 7. Service Availability & Limitation of Liability

FITPRO is provided on an **"AS IS"** and **"AS AVAILABLE"** basis, subject to third-party uptime of Vercel, Supabase, Google OAuth, and user network/device capabilities.

To the maximum extent permitted by applicable Indian law:
- RK Tech Solutions disclaims all implied warranties of merchantability, fitness for a particular purpose, and uninterrupted error-free operation.
- In no event shall Rameshwar Kharade or RK Tech Solutions be liable for indirect, incidental, special, consequential, or punitive damages, including lost revenue, fee disputes, gym access failures, or data loss arising from use of the software or local browser storage clearing.

---

## 8. Suspension & Termination

We reserve the right to suspend (`approval_status = 'suspended'`) or terminate access to any workspace that violates these Terms, abuses platform quotas, engages in fraudulent activity, or fails to settle agreed subscription fees. Read-only access for lawful data export may be provided where required by applicable law.

---

## 9. Governing Law & Jurisdiction

These Terms are governed by the laws of **India**, without regard to conflict-of-law principles. Any disputes shall be subject to the competent courts in **Maharashtra, India**.

---

## 10. Contact

For commercial plans, workspace approval, legal notices, or written licensing requests:

**Rameshwar Kharade — RK Tech Solutions**  
Email: `rameshwarkharade001@gmail.com`  
Application: `https://fitpro-v2.vercel.app`
