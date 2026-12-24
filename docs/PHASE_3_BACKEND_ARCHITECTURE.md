# Civora — Phase 3: Backend Architecture

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)

---

## 1. Modular Monolith Structure (`src/`)

Adapted directly to the existing `C:\Users\sumit\OneDrive\Desktop\CIVORA\src\` Next.js App Router layout:

```text
src/
├── app/
│   └── api/
│       ├── health/route.ts                # MongoDB ping & environment health
│       ├── public/directory/route.ts      # Public-safe campus directory
│       ├── complaints/                    # Complaint intake, triage, assignment
│       ├── work-orders/                   # Maintenance progress & records
│       ├── assets/                        # Asset registry & allocations
│       ├── bookings/                      # Transactional conflict-checked bookings
│       └── ai/                            # Phase 9 server-side Gemini endpoints
├── lib/
│   ├── env.ts                             # Zod-validated server & public env vars
│   ├── errors.ts                          # Typed AppError hierarchy + Mongo error mapper
│   ├── logger.ts                          # Structured JSON logger with secret/PII redaction
│   ├── rate-limit.ts                      # Rate limiter interface
│   ├── db/
│   │   ├── client.ts                      # server-only MongoClient singleton + DB getter
│   │   └── transactions.ts                # withMongoTransaction helper
│   ├── auth/
│   │   └── context.ts                     # Clerk verification + Mongo membership loader
│   ├── authorization/
│   │   └── guards.ts                      # requireAuthContext(allowedRoles), ownership checks
│   ├── storage/
│   │   ├── types.ts                       # Provider-independent StorageProvider interface
│   │   ├── disabled-provider.ts           # DisabledStorageProvider (Phase 3 default)
│   │   └── index.ts                       # Storage factory
│   ├── validation/                        # Zod schemas & ObjectId validators
│   ├── repositories/                      # Tenant-scoped MongoDB repositories
│   └── services/                          # Domain business logic & orchestration
```

---

## 2. Tenant-Scoped Repositories (`src/lib/repositories/*`)

- Every repository constructor or method accepts `ctx: AuthContext` (`{ userId, institutionId, role, departmentId }`).
- A base `TenantRepository<T>` helper enforces `{ institutionId: ctx.institutionId }` on every `findMany`, `findById`, `insertOne`, `updateOne`, and `aggregate` (`$match` prepended as stage 0).
- **MongoDB Injection Prevention:** All user inputs are validated by **Zod** before reaching repositories; raw `$where`, unvalidated `$regex`, or unparsed filter objects from client JSON are strictly forbidden.

---

## 3. Authentication, Authorization & Error Handling

1. **Middleware & Guards:** `clerkMiddleware()` protects workspace routes; every Route Handler and Server Action calls `requireAuthContext(allowedRoles?)`, which verifies Clerk's session JWT and loads the active `institution_memberships` document from MongoDB.
2. **Standard API Envelope:**
   - Success: `{ ok: true, data, meta: { requestId } }`
   - Error: `{ ok: false, error: { code, message, details? }, meta: { requestId } }`
3. **Error Mapping:**
   - Zod error → `400 VALIDATION_ERROR`
   - Missing/invalid Clerk session → `401 UNAUTHORIZED`
   - Inactive membership / wrong role / cross-tenant access → `403 FORBIDDEN`
   - Missing document → `404 NOT_FOUND`
   - Booking overlap / Mongo `11000` duplicate key → `409 CONFLICT` / `409 BOOKING_CONFLICT`
   - Rate limit exceeded → `429 RATE_LIMITED`
   - Unexpected error → `500 INTERNAL_ERROR` (stack traces never sent to client)

---

## 4. Transactions, Background Processing & Secrets

- **Transactions:** `withMongoTransaction` wraps multi-document mutations (`createBooking`, `assignComplaint`, `transferAsset`) using `client.startSession()` and `session.withTransaction(...)`.
- **Background / Non-Blocking AI:** Complaint submission persists to MongoDB first (`aiStatus: 'pending'`), then triggers Gemini classification/priority/routing asynchronously or with a strict timeout + fallback (`aiStatus: 'failed'`) so complaint submission never fails if Gemini is unavailable.
- **Secrets:** `MONGODB_URI`, `CLERK_SECRET_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `GEMINI_API_KEY` are strictly `server-only` and validated via `src/lib/env.ts`.
