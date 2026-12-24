# Civora — Phase 3 Execution-Readiness Report (Final)

**Active Project Directory:** `C:\Users\sumit\OneDrive\Desktop\CIVORA`  
**Status:** Planning Only — Approved in Principle with Mandatory Corrections (Awaiting Explicit Implementation Approval)

---

## 1. Architecture Confirmation

- **Application Core:** Modular monolith on **Next.js 16.5.3 (App Router)**, **React 19.3.1**, **TypeScript**, **Tailwind CSS v4**, and **pnpm 10.33.0**, preserving all existing Phase 1 and Phase 2 routes, components, and tests.
- **Database & Explicit Targeting:** **MongoDB Atlas Free (M0)** accessed via the **official `mongodb` Node.js driver + Zod** and server-side `$jsonSchema` collection validators.
  - Database selection is **explicit** (`civora_test` for migrations/testing; `civora_demo` only upon explicit owner approval; `civora_prod` strictly isolated and blocked from dev/test/seed scripts).
- **Authentication & Authorization:** **Clerk Hobby (free plan)** verifies user identity on protected server-side operations. Civora's MongoDB `users` and `institution_memberships` collections own institution affiliation, roles (`student`, `faculty`, `maintenance`, `admin`), department assignments, and approval status (`pending_approval`, `active`, `suspended`). Client-supplied roles or `institutionId` values are **never** trusted.
- **Institution Handling:** One active institution per session initially, with `institution_memberships` indexed (`UNIQUE (institutionId, userId)`) for future multi-institution switching.
- **File Storage (Deferred — No AWS SDK / R2):**
  - Keep a provider-independent `StorageProvider` interface (`src/lib/storage/types.ts`) backed by `DisabledStorageProvider` (`src/lib/storage/disabled-provider.ts`).
  - Do **not** install `@aws-sdk/client-s3` or `@aws-sdk/s3-request-presigner`, do **not** create upload endpoints, and do **not** require storage credentials.
  - Complaint submission, inspections, and assets must work cleanly **without** attachments (`attachments: []` / `documentKeys: []`).
  - **Recommended Later Integration:** Integrate an object-storage adapter in **Phase 6** or **Phase 12** by implementing `StorageProvider` without altering domain services.

---

## 2. PS-01 Requirement Coverage

| PS-01 Domain | Phase 3 Foundation Support | Notes / Deferrals |
| :--- | :--- | :--- |
| **INF-01..04** (Buildings, floors, rooms, facilities, directory, map) | `campuses`, `departments`, `buildings` (`geo`), `floors`, `rooms`, `facilities` (`isPublic`, `availabilityStatus`, `conditionStatus`). | UI/Leaflet CRUD in Phase 5; public directory preserved. |
| **CMP-01..06** (Complaints, triage, assignment, SLA, recurring) | `complaints` (`aiStatus`, `slaDueAt`, `attachments: []`), `complaint_updates`, `work_orders`, `ai_analyses`, `ai_predictions`. | **CMP-01:** Complaint submission works without attachments; photo uploads deferred via `DisabledStorageProvider`. |
| **AST-01..02** (Asset inventory, allocation, service history) | `assets`, `asset_allocations`, `asset_history`, `inspections`, `maintenance_records`. | Document uploads deferred (`documentKeys: []`). |
| **UTL-01..03** (Facility booking, conflict prevention, utilisation) | `bookings`, `booking_history`, `facilities.bookingPolicy`, `facilities.bookingLockVersion`, optional `booking_slot_locks` fallback. | Live concurrency verified against `civora_test` before claiming verified. |
| **USR-01..04** (4 roles, approvals, audit logs, notifications) | `users`, `institution_memberships`, `user_invitations`, append-only `audit_logs`, `notifications`. | Clerk identity + MongoDB RBAC. |
| **GUI-01..04** (Software-only, no water/electricity telemetry) | Zero IoT/utility collections; non-blocking AI schema fields ready for Phase 9. | Fully compliant. |

---

## 3. Detailed Incremental Implementation Sequence

Existing tests (`pnpm typecheck`, `pnpm lint`, `pnpm test`) will be run after **every** stage.

### Stage 3.1: Dependencies, Environment & Core Utilities
- **Objective:** Install Phase 3 dependencies (`mongodb`, `@clerk/nextjs`, `zod`, `server-only`, `tsx`) and implement validated environment config, typed errors, structured redacting logger, and rate limiter.
- **Files Expected to Change:** `package.json`, `pnpm-lock.yaml`, `src/lib/env.ts`, `src/lib/errors.ts`, `src/lib/logger.ts`, `src/lib/rate-limit.ts`.
- **Dependencies:** `mongodb`, `@clerk/nextjs`, `zod`, `server-only`, `tsx` *(no AWS SDK or R2 packages)*.
- **Security Considerations:** `env.ts` marks `MONGODB_URI` and `CLERK_SECRET_KEY` as `server-only`; `logger.ts` strips secrets and PII; explicit DB safety guard rejects `civora_prod` in dev/test scripts.
- **Tests & Acceptance Criteria:** `pnpm typecheck`, `pnpm lint`, `pnpm test` pass; unit tests verify `AppError` mappings and `env.ts` DB safety guard.
- **Action/Credentials Required:** None (`MONGODB_URI` and Clerk keys are already in `.env.local`).

### Stage 3.2: MongoDB Atlas Connection, Transactions & `civora_test` Migrations
- **Objective:** Build the cached `MongoClient` singleton, ACID transaction helper, and idempotent migration/index runner targeting **`civora_test` only**.
- **Files Expected to Change:** `src/lib/db/client.ts`, `src/lib/db/transactions.ts`, `src/lib/db/collections.ts`, `scripts/db/migrate.ts`, `scripts/db/migrations/*`.
- **Dependencies:** Stage 3.1.
- **Security Considerations:** `client.ts` is `server-only`; `maxPoolSize` capped for M0; `$jsonSchema` requires `institutionId` (`objectId`) on all tenant collections; `migrate.ts` requires explicit `--db=civora_test` (never touches `civora_demo` or `civora_prod` automatically).
- **Tests & Acceptance Criteria:** `migrate.ts` runs idempotently against `civora_test`; `$jsonSchema` rejects missing `institutionId`; existing Phase 1/2 tests remain green.
- **Action/Credentials Required:** Confirm temporary Atlas M0 IP Access List allows your current dev machine IP.

### Stage 3.3: Clerk Auth Context, RBAC Guards, Tenant Repositories & Audit Logging
- **Objective:** Connect Clerk server verification to MongoDB `users` and `institution_memberships`, implement `requireAuthContext(allowedRoles?)`, `TenantRepository<T>`, and append-only `audit_logs`.
- **Files Expected to Change:** `src/middleware.ts`, `src/lib/auth/context.ts`, `src/lib/authorization/guards.ts`, `src/lib/validation/*.ts`, `src/lib/repositories/tenant-repository.ts`, `src/lib/services/audit.service.ts`.
- **Dependencies:** Stages 3.1–3.2.
- **Security Considerations:** Preserve all existing `(public)` routes (`/`, `/about`, `/features`, `/how-it-works`, `/campus-directory`, `/contact`, `/design-system`, `/login`, `/register`, `/access-denied`, `/maintenance-mode`); never trust client roles or `institutionId`; `pending_approval`/`suspended` return `403`; `TenantRepository` injects `institutionId` on every query/aggregation.
- **Tests & Acceptance Criteria:** Vitest tests against `civora_test` verify `401` on missing session, `403` on wrong role/unapproved membership, `0` cross-institution leaks, immutable `audit_logs`, and all Phase 1/2 tests passing.
- **Action/Credentials Required:** None.

### Stage 3.4: Provider-Independent Storage Interface (`DisabledStorageProvider`)
- **Objective:** Implement `StorageProvider` interface and `DisabledStorageProvider` without installing AWS SDK/R2 or creating upload endpoints.
- **Files Expected to Change:** `src/lib/storage/types.ts`, `src/lib/storage/disabled-provider.ts`, `src/lib/storage/index.ts`.
- **Dependencies:** Stage 3.1.
- **Security Considerations:** Key-path helpers still enforce `{institutionId}/{domain}/{entityId}/{uuid}.{ext}` validation for future adapters; no upload endpoints exposed.
- **Tests & Acceptance Criteria:** Unit tests verify `DisabledStorageProvider` cleanly signals storage is disabled and complaint creation succeeds with `attachments: []`; `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.
- **Action/Credentials Required:** None.

### Stage 3.5: Live `civora_test` Booking Concurrency Verification & Phase 3 Sign-Off
- **Objective:** Verify Atlas M0 transaction booking concurrency against **`civora_test`**; fall back to unique-indexed `booking_slot_locks` if M0 transaction behavior is unreliable.
- **Files Expected to Change:** `src/lib/services/booking-lock.ts`, `src/__tests__/phase3/*.test.ts`.
- **Dependencies:** Stages 3.2–3.4.
- **Security & Concurrency Considerations:** Do **not** claim concurrency protection is verified until the live `Promise.all` test passes against `civora_test`.
- **Tests & Acceptance Criteria:** Live `Promise.all` concurrent booking test against `civora_test` deterministically produces 1 success + 1 `409 BOOKING_CONFLICT`; `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` pass with `0` errors.
- **Action/Credentials Required:** Explicit owner approval to begin Phase 3 implementation (and separate explicit approval later before migrating/seeding `civora_demo`).

---

## 4. Security & Network Hardening (Dev vs. Production)

- **`.env.local` & Secrets:** `.gitignore` ignores `.env*` (except `.env.example`); `.env.local` is untracked; secrets are never logged or printed.
- **Temporary Dev Network Access:** During local development/testing on Atlas M0, Network Access may temporarily allow your current home/office IP (or `0.0.0.0/0` only if your ISP IP rotates frequently, paired with strong random DB credentials).
- **Production Hardening Requirements:** Before any production deployment:
  - Replace open/broad IP rules with strict allowlisting, VPC Peering, or AWS/Vercel PrivateLink (on production-tier Atlas clusters).
  - Use dedicated least-privilege MongoDB database users scoped only to `civora_prod` (never sharing credentials with `civora_demo` or `civora_test`).
  - Enable automated continuous backups / PITR and Atlas audit alerts.

---

## 5. Free-Tier Limitations & Expected Resource Consumption

- **Free-Tier Limits (`[Requires Current Verification]`):** Atlas M0 (storage cap, shared vCPU/RAM, connection limits, auto-pause on inactivity, no continuous PITR), Clerk Hobby (MAU/domain/SSO limits), Gemini free tier (RPM/RPD limits), Vercel Hobby (non-commercial restriction, function timeout caps).
- **Local Resource Consumption:** Zero Docker containers and zero local database servers; only `next dev` (~350–600 MB RAM) + IDE/browser run locally on your 8 GB RAM Windows 11 machine.

---

## 6. External Services & Owner Actions Required

- **Required in Phase 3:** MongoDB Atlas M0 (`civora_test` first; `civora_demo` only after explicit approval) and Clerk Hobby (already in `.env.local`).
- **Not Required in Phase 3:** Cloudflare R2 / AWS SDK (disabled), Gemini API (Phase 9), Vercel (Phase 12).
- **Waiting on You:**
  1. Confirm Atlas M0 Network Access allows your current IP for `civora_test`.
  2. Give explicit approval to start **Phase 3 Implementation (Stage 3.1)**.
