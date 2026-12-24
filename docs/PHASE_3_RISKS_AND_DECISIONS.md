# Civora — Phase 3: Risks, Locked Decisions & Free-Tier Assessment

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Decisions Locked — Awaiting Final Implementation Approval

---

## 1. Locked Architectural Decisions (Approved by Owner)

1. **Database:** MongoDB Atlas Free (**M0**) with separate databases (`civora_demo` and `civora_test`) for initial dev/demo/testing. Production will remain strictly separate and never mix credentials or data with demo.
2. **Authentication:** **Clerk Hobby (free plan)** for identity/OTP authentication only; Civora owns `institution_memberships`, roles, departments, approvals, and permissions in MongoDB.
3. **File Storage:** **Cloudflare R2 (free monthly allowance)** with a strictly private bucket (`civora-demo-private`) and short-lived server-minted presigned URLs.
4. **Database Access:** **Official MongoDB Node.js Driver (`mongodb`) + Zod** + server-side `$jsonSchema` validators.
5. **AI:** **Google Gemini API** using eligible free-tier models, respecting RPM/TPM rate limits, with non-blocking fallback.
6. **Deployment:** **Vercel Hobby** initially (no paid plans, add-ons, billing, or automatic upgrades enabled).
7. **Institution Handling:** **One active institution per session** initially (`institutionId` resolved from `institution_memberships`), with `institution_memberships` indexed and structured to support future multi-institution switching.
8. **Contact Enquiries:** Demo-only on `/contact`; **do not persist** submissions in MongoDB.
9. **Mandatory Security & Reliability Invariants:** Tenant isolation, RBAC, append-only audit logging, secure private uploads, atomic booking conflict prevention, and non-blocking AI failure handling remain non-negotiable.

---

## 2. Features & Capabilities Assessment Under Free-Tier Limits

| Feature / Capability | Safe on Free Tier? | Constraints, Risks & Upgrade Triggers (`[Requires Current Verification]`) |
| :--- | :---: | :--- |
| **Core Infrastructure, Complaints, Assets, Audit Logs** | **Yes (Dev/Demo)** | Atlas M0 storage cap (e.g., 512 MB) and shared RAM/vCPU `[Requires Current Verification]`. **Upgrade Trigger:** Production onboarding of real institutions or approaching 70% M0 storage/connection limits. |
| **Atomic Booking Concurrency (ACID Transactions)** | **Verify First** | Requires M0 replica-set multi-document transaction support without prohibitive latency or lock-timeout issues `[Requires Current Verification]`. **Mandatory Phase 3 Gate:** Run live `Promise.all` concurrency test against actual Atlas M0 cluster before relying on it; fallback is a unique-indexed `booking_slot_locks` collection if M0 transaction throughput is insufficient. |
| **Atlas Cluster Availability (Demo)** | **Caution** | Atlas M0 clusters **auto-pause after prolonged inactivity** `[Requires Current Verification]`, causing cold-start failures during unannounced demos. **Mitigation:** Wake cluster before demos; **Upgrade Trigger:** Always-on SLA required (M2/M10+). |
| **Clerk Auth (120 Demo Users + Test Accounts)** | **Yes (Dev/Demo)** | Clerk Hobby MAU limits, custom domain, and organization limits `[Requires Current Verification]`. **Upgrade Trigger:** Real institutional rollouts exceeding Hobby MAU or requiring SAML/custom enterprise domains. |
| **Cloudflare R2 Private Attachments** | **Yes (Dev/Demo)** | Free monthly storage & Class A/B operation caps `[Requires Current Verification]`. Enforce 5 MB image / 10 MB PDF limits and max 5 attachments per complaint. *Note: Verify whether Cloudflare requires a payment method on file to activate R2 without enabling paid usage.* |
| **Gemini AI Triage, Clustering & Ops Assistant** | **Partial / Rate-Limited** | Free-tier RPM/RPD quotas `[Requires Current Verification]`. Batch/predictive jobs (`recurring_issue`, `predictive_maintenance`) can hit 429 limits if run frequently. **Mitigation:** Run predictive clustering on-demand/cached rather than per-page-load; complaint submission never blocks on AI. |
| **Vercel Hobby Hosting** | **Yes (Non-Commercial/Demo)** | Hobby tier is restricted to non-commercial/personal projects and has serverless execution timeout caps `[Requires Current Verification]`. **Upgrade Trigger:** Commercial institutional launch or long-running AI/export routes -> Vercel Pro. |
| **Production Institution Hosting** | **No (Upgrade Required)** | Free tiers lack production SLAs, automated continuous PITR backups, and commercial licensing `[Requires Current Verification]`. Production must use dedicated paid/production-grade tiers when launched. |

---

## 3. Key Risks & Mitigations

| Category | Risk | Mitigation |
| :--- | :--- | :--- |
| **Tenancy** | Missing `institutionId` filter in a query. | Enforce `TenantRepository` requiring `ctx.institutionId` + `$jsonSchema` + Vitest cross-tenant tests. |
| **Concurrency** | M0 transaction `WriteConflict` or latency under concurrent bookings. | Test on live M0 cluster in Phase 3; keep `booking_slot_locks` unique-index fallback documented. |
| **Auth / RBAC** | Self-assigned privileged roles. | Clerk handles auth only; `institution_memberships` enforces `student`/`faculty` only on registration. |
| **Billing** | Accidental paid tier or add-on activation. | Explicitly disable auto-upgrades/billing alerts; enforce file size & AI rate limits in code. |

---

## 4. Final Implementation Approval Checklist

Before running `pnpm add` or writing any Phase 3 code, verify:
- [ ] All 10 Phase 3 planning documents reviewed and approved.
- [ ] MongoDB Atlas Free (M0) cluster created by owner (`civora_demo` & `civora_test` DBs) with `MONGODB_URI` ready for `.env.local`.
- [ ] Clerk Hobby application created by owner (Email + Email OTP enabled) with keys ready for `.env.local`.
- [ ] Cloudflare R2 private bucket (`civora-demo-private`, Public Access disabled) created by owner with API token ready for `.env.local`.
- [ ] Confirmed canonical repo path is `D:\CIVORA` (and `C:\Users\sumit\OneDrive\Desktop\CIVORA\docs` can be archived/removed if not needed).
