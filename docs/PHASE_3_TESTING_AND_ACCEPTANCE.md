# Civora — Phase 3: Threat Model, Testing & Acceptance Criteria

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)

---

## 1. Security Threat Model

| Threat | Attack Vector | Mitigation |
| :--- | :--- | :--- |
| **Cross-Institution Data Leakage** | Omitted `institutionId` filter or tampered `institutionId` in request body. | `TenantRepository` injects `ctx.institutionId` from verified session; request-body `institutionId` ignored/rejected; `$jsonSchema` requires `institutionId`. |
| **Broken Access Control / IDOR** | Student guesses another student's `complaintId` or `bookingId`. | Services enforce `reporterId === ctx.userId` / `requesterId === ctx.userId` for non-admins; return `403`/`404`. |
| **Privilege Escalation** | User sends `role: "admin"` during onboarding or membership update. | Registration/onboarding schemas allow only `student`/`faculty` (`pending_approval`); only `admin` can approve or assign `maintenance`/`admin`. |
| **JWT Verification Failures** | Forged or expired auth cookies/tokens. | `clerkMiddleware` + server `auth()` verify JWKS signatures on every request; `getUser` / membership checked in MongoDB. |
| **MongoDB Injection** | NoSQL operator injection (`{ "$gt": "" }`, `$where`) in JSON payloads. | Strict **Zod** validation rejects non-primitive types/unknown keys; zero raw query objects from client JSON; zero `$where`. |
| **Unauthorized File Access** | Enumerating R2 URLs or requesting signed URL for another tenant's key. | R2 buckets are private; `/api/storage/signed-url` verifies `key.startsWith(ctx.institutionId + '/')` + entity permission before minting 60–300s URLs. |
| **Booking Race Conditions** | Two concurrent requests book the exact same facility & time slot. | MongoDB multi-document ACID transaction + atomic `facilities.findOneAndUpdate({ $inc: { bookingLockVersion: 1 } })` write lock + overlap check (`409`). |
| **Audit-Log Tampering** | Admin or attacker attempts to modify/delete `audit_logs`. | `audit_logs` repository exposes only `insert` and `find`; no `update`/`delete` endpoints or repository methods exist. |
| **Exposed Credentials** | `MONGODB_URI`, `CLERK_SECRET_KEY`, `R2_SECRET_ACCESS_KEY`, or `GEMINI_API_KEY` bundled in client. | `import "server-only"` on all DB/storage/AI/env-server modules; never prefixed with `NEXT_PUBLIC_`; redacted in `logger.ts`. |
| **AI Service Failure** | Gemini API timeout, 429 rate limit, or malformed JSON. | Complaint persists first (`aiStatus: 'pending'`); 8s timeout + Zod validation of AI output + graceful fallback (`aiStatus: 'failed'`). |
| **Rate-Limit Abuse** | Brute-force on auth, signed-URL minting, or AI endpoints. | Sliding-window rate limiter on API routes keyed by IP + `userId` returning `429 RATE_LIMITED`. |

---

## 2. Automated Test Suite Plan (Vitest)

1. **Institution Isolation Tests:** Institution A admin/user querying `complaints`, `assets`, `bookings`, `audit_logs` receives `0` documents from Institution B; `updateById` on Inst B IDs modifies `0` docs.
2. **Role-Based Permission & Unauthorized Operation Tests:** Verify `student`, `faculty`, `maintenance`, `admin`, `pending_approval`, `suspended`, and unauthenticated (`401`) behavior across all service methods and Route Handlers (`403` on unauthorized actions).
3. **Repository Tenant Scoping Tests:** Static/unit verification that `TenantRepository` rejects missing `ctx.institutionId` and injects `institutionId` into `find`, `update`, and `aggregate`.
4. **Database Constraint & `$jsonSchema` Tests:** Verify unique indexes (`ticketCode`, `assetTag`, `{ institutionId, userId }`) reject duplicates (`11000` → `409`) and `$jsonSchema` rejects missing `institutionId`.
5. **Booking Concurrency Tests:** Fire two `Promise.all` concurrent `createBooking` calls for the same `facilityId` and overlapping `startTime`/`endTime`: assert **1 succeeds (`201`)** and **1 fails (`409 BOOKING_CONFLICT`)**, leaving exactly 1 booking in MongoDB.
6. **Authentication Failure Tests:** Invalid/missing Clerk session returns `401`; unapproved membership returns `403`.
7. **Storage Interface Tests:** Verify `DisabledStorageProvider` cleanly rejects upload/signed-url calls without crashing and complaint creation works with `attachments: []` (no live R2/S3 calls or credentials required).
8. **API Validation & Audit Logging Tests:** Malformed Zod payloads return `400 VALIDATION_ERROR`; critical mutations emit immutable `audit_logs` entries.
9. **Demo vs. Production Separation Tests:** Seed guard aborts if `MONGODB_DB_NAME === 'civora_prod'`; Demo Campus counts match (`8` buildings, `24` floors, `80` rooms/facilities, `120` users, `150` complaints, `250` assets, `100` maintenance records, `80` bookings, `10` departments).

---

## 3. Measurable Acceptance Criteria

- [ ] MongoDB migration/index script applies cleanly to **`civora_test`** on Atlas Free (M0) without touching `civora_demo` or `civora_prod`.
- [ ] **Atlas M0 Transaction Gate:** Concurrent `Promise.all` booking test runs against live **`civora_test`** and deterministically produces 1 success + 1 `409` conflict (or triggers fallback to unique-indexed `booking_slot_locks`); concurrency protection is **not** claimed verified until this test passes.
- [ ] 100% of tenant-isolation and role-matrix Vitest tests pass with `0` cross-institution leaks.
- [ ] `DisabledStorageProvider` unit tests pass and complaint creation succeeds without attachments.
- [ ] Demo seed script populates exact target counts idempotently with `0` real PII.
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` pass with `0` errors, preserving all Phase 1 & Phase 2 functionality.
