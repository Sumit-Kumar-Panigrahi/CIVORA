# Civora — Phase 3: Setup, Dependencies & Cost Planning

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Installed / Not Configured)

---

## 1. Planned Package Dependencies (To Be Installed in Phase 3)

| Package | Type | Purpose |
| :--- | :--- | :--- |
| `mongodb` | `dependencies` | Official MongoDB Node.js driver for Atlas queries, aggregations, and ACID transactions. |
| `@clerk/nextjs` | `dependencies` | Independent authentication, middleware, and server-side JWT verification. |
| `zod` | `dependencies` | Runtime schema validation for APIs, DB DTOs, AI outputs, and `env.ts`. |
| `server-only` | `dependencies` | Prevents DB, auth-secret, and Gemini keys from entering client bundles. |
| `tsx` | `devDependencies` | Executes TypeScript migration and seed scripts (`scripts/db/*`). |

*(Note: `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` are **not** installed in Phase 3 while `DisabledStorageProvider` is active.)*

---

## 2. Local Hardware & Resource Impact

- **Target Machine:** Windows 11, 8 GB physical RAM, Docker Desktop (~2 GB allocated).
- **Zero Local DB/Auth Containers:** MongoDB Atlas, Clerk, and Cloudflare R2 run in managed cloud environments. Docker Desktop does **not** need to run during normal Next.js development.
- **Estimated Local RAM Usage:** `pnpm dev` (`next dev`, ~350–600 MB) + browser + IDE, leaving comfortable headroom within 8 GB RAM.

---

## 3. Required Environment Variables (`.env.local`)

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# MongoDB Atlas (Server-Only)
MONGODB_URI=
MONGODB_DB_NAME=civora_demo

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Cloudflare R2 Private Storage (Server-Only)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=civora-demo-private

# Google Gemini AI (Phase 9, Server-Only)
GEMINI_API_KEY=
```

---

## 4. Free-Tier Quotas, Restrictions & Upgrade Triggers (`[Requires Current Verification]`)

*Policy: Initial development and demonstration must **not** enable paid plans, paid add-ons, billing, or automatic upgrades. All provider quotas and pause policies must be verified against current official documentation.*

| Service | Selected Free Tier | Key Limits, Restrictions & Upgrade Triggers (`[Requires Current Verification]`) | Vendor Lock-In |
| :--- | :--- | :--- | :--- |
| **MongoDB Atlas** | **M0 Free** (`civora_demo` & `civora_test` DBs) | Shared vCPU/RAM, storage cap (e.g. 512 MB), max concurrent connections, **cluster auto-pause after inactivity**, no continuous PITR backups. **Upgrade Trigger:** Production institutions or >70% storage/connection usage. | **Low** (standard MongoDB wire protocol). |
| **Clerk** | **Hobby (Free Plan)** | MAU cap, custom domain & enterprise SSO restrictions. **Upgrade Trigger:** Production rollouts exceeding Hobby MAU or requiring SAML/custom domains. | **Moderate** on Auth IDs; **mitigated** by MongoDB `institution_memberships`. |
| **Cloudflare R2** | **Free Monthly Allowance** | Monthly storage & Class A/B operation caps; check if payment method is required on file to activate R2 without paid usage. **Upgrade Trigger:** Attachment volume exceeding monthly free allowance. | **Very Low** (standard S3 SDK). |
| **Google Gemini API** | **Free Tier (Eligible Models)** | RPM / TPM / RPD rate limits; verify data-privacy terms for free vs paid API. **Upgrade Trigger:** High-concurrency production AI traffic. | **Low–Moderate** (isolated in `ai.service.ts`). |
| **Vercel** | **Hobby (Free Plan)** | Non-commercial usage restriction, serverless execution timeout & bandwidth caps. **Upgrade Trigger:** Commercial institutional launch -> Vercel Pro. | **Low** (standard Next.js App Router). |

---

## 5. Exact Actions You Must Perform Personally (Before Phase 3 Implementation)

1. **Create MongoDB Atlas Account & Cluster(s):** Create an Atlas M0 cluster for Dev/Demo (`civora_demo` and `civora_test` databases), configure IP access/DB user, and store `MONGODB_URI` in `D:\CIVORA\.env.local`. (Use a separate database/cluster for `civora_prod` later.)
2. **Create Clerk Application(s):** Create a Clerk Dev application (and later a separate Production instance), enable Email + Email OTP, and add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` to `.env.local`.
3. **Create Cloudflare R2 Bucket(s):** Create private buckets `civora-demo-private` (and later `civora-prod-private`) with Public Access disabled, generate an R2 API token, and add R2 credentials to `.env.local`.
4. **Confirm Open Decisions:** Approve the provider choices (Clerk + R2 + official `mongodb` driver) and resolve the open decisions in `PHASE_3_RISKS_AND_DECISIONS.md`.
