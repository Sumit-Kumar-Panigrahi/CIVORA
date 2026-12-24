# Civora — System Architecture

## 1. Architectural Style: Modular Monolith

Civora is architected as a **modular monolith** built on Next.js App Router, TypeScript, MongoDB Atlas, Clerk, and Cloudflare R2. This avoids premature microservices, separate backend servers, or local database containers while preserving strict domain boundaries so modules can scale or extract cleanly in the future.

```mermaid
flowchart TB
    Client["Browser / Client (Next.js App Router + Tailwind + shadcn/ui + Leaflet + Recharts)"]
    Edge["Next.js Middleware (Clerk Session Verification & Route Guard)"]
    App["Next.js Server Components, Server Actions & Route Handlers"]
    Services["Modular Domain Services & Tenant-Scoped Repositories"]
    Zod["Zod Validation & RBAC Policy Guard"]
    Clerk["Clerk (Authentication & Email OTP)"]
    MongoDB["MongoDB Atlas (Document Schema + $jsonSchema + ACID Tx)"]
    R2["Cloudflare R2 (Private Buckets + Signed URLs)"]
    Gemini["Google Gemini API (Structured JSON & Multimodal Vision)"]

    Client --> Edge --> App
    App --> Zod --> Services
    Services --> Clerk
    Services --> MongoDB
    Services --> R2
    Services --> Gemini
```

---

## 2. Layer Responsibilities

### 2.1 Frontend Application Structure
- `src/app/(public)/*`: Server-rendered marketing pages and public-safe campus directory.
- `src/app/(auth)/*`: Authentication flows (login, register, OTP verify, password reset, invite accept).
- `src/app/(student|faculty|maintenance|admin)/*`: Role-specific workspaces with shared shell primitives (`AppSidebar`, `TopBar`, `NotificationBell`) and role-tailored views.
- `src/components/ui/*`: Reusable `shadcn/ui` primitives styled with Civora design tokens.
- `src/components/domain/*`: Domain-specific components (Leaflet `CampusMap`, Recharts `UtilisationChart`, `ComplaintTimeline`, `BookingCalendar`).

### 2.2 Backend Services (`src/services/*`)
All business logic lives in typed server-side service modules—never directly inside React components:
- `infrastructure.service.ts`: Hierarchy CRUD, map coordinate queries, facility availability updates.
- `complaint.service.ts`: Complaint intake, status state machine, assignment, SLA computation.
- `maintenance.service.ts`: Work orders, progress updates, inspection checklists, maintenance records.
- `asset.service.ts`: Asset registry, allocation lifecycle, service history.
- `booking.service.ts`: Transactional conflict checks, booking approvals, utilisation calculations.
- `ai.service.ts`: Gemini API orchestration, structured output parsing, fallback handling, evaluation logging.
- `notification.service.ts`: Event-driven in-app notification creation and read-state management.
- `audit.service.ts`: Append-only `audit_logs` writer for security and operational events.

### 2.3 Database Communication
- **Tenant-Scoped Repositories (`src/lib/repositories/*`):** Executed via the official `mongodb` Node.js driver using a cached server-only `MongoClient` singleton (`src/lib/db/client.ts`). Every query and aggregation automatically injects `{ institutionId: ctx.institutionId }` from the verified server `AuthContext`.
- **Database Integrity:** Enforced via MongoDB `$jsonSchema` collection validators, compound unique indexes, and multi-document ACID transactions (`session.withTransaction`).

### 2.4 Authentication & Session Management
- **Clerk** manages user authentication, password hashing, Email OTP verification, and session JWTs.
- Next.js `middleware.ts` (`clerkMiddleware`) protects workspace routes (`/student/*`, `/faculty/*`, `/maintenance/*`, `/admin/*`).
- Every Server Action and Route Handler calls `requireAuthContext(allowedRoles)` to verify the Clerk session and load active `institution_memberships` + `role` from MongoDB before executing business logic.

### 2.5 Permission Enforcement (Defense in Depth)
1. **Middleware:** Redirects unauthenticated users away from workspace routes.
2. **Layout / Server Component Guard:** Verifies active membership status (`active`, not `pending_approval` or `suspended`) and role in MongoDB.
3. **Service Layer Guard:** Enforces fine-grained permissions (e.g., student can only view own complaints; faculty can only view own/department assets).
4. **Tenant-Scoped Repository & `$jsonSchema`:** Final enforcement boundary ensuring cross-institution queries or missing `institutionId` writes are structurally blocked.

### 2.6 File Upload & Storage
- Complaint photos, inspection photos, and asset documents are uploaded to **private** Cloudflare R2 buckets (`civora-demo-private` / `civora-prod-private`) scoped by `{institutionId}/{domain}/{entityId}/{uuid}.{ext}`.
- Uploads are validated for MIME type (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and max size (5 MB images, 10 MB PDFs).
- Viewing files requires generating short-lived **presigned URLs** (`@aws-sdk/s3-request-presigner`, 60–300s TTL) on the server after verifying the user's tenant and entity permission.

### 2.7 AI Processing
- All Gemini calls run strictly on the server via `ai.service.ts`.
- Complaint submission **never blocks** on AI: the complaint is persisted first, and AI classification/priority/routing runs asynchronously or with a strict timeout + graceful fallback (`ai_status = 'pending' | 'completed' | 'failed'`).
- AI outputs are stored in `ai_analyses` / `ai_predictions` with model version and latency metadata, and admins can submit feedback (`ai_feedback`) to track real-world accuracy.

### 2.8 Notification Handling
- Domain services emit notification records into `notifications` inside the same logical workflow (e.g., complaint assigned → notify maintenance user; booking approved → notify requester).
- UI displays unread badge counts and a dedicated `/notifications` inbox per role.

### 2.9 Analytics Processing
- All KPIs and charts are computed via tenant-scoped MongoDB aggregation pipelines (`$match: { institutionId }` first stage) over persisted collections (`complaints`, `work_orders`, `bookings`, `assets`).
- No hardcoded metrics; empty states render cleanly when an institution has zero records.

### 2.10 Error Handling, Logging & Auditing
- **Validation errors:** Zod schemas return structured field-level errors.
- **Domain errors:** Typed `AppError` classes (`ForbiddenError`, `ConflictError`, `NotFoundError`) map cleanly to HTTP status codes (`403`, `409`, `404`).
- **Unexpected errors:** Caught by Next.js `error.tsx` and API error wrappers, logged with correlation IDs without exposing stack traces or secrets to the client.
- **Audit trail:** Security-sensitive and operational state changes write immutable records to `audit_logs`.

### 2.11 Deployment Architecture
- **Frontend & Backend:** Vercel (Next.js App Router serverless functions + static/ISR public pages).
- **Database:** MongoDB Atlas (managed cloud cluster; separate Demo & Production databases).
- **Authentication:** Clerk (independent identity provider; separate Dev/Demo & Production instances).
- **Storage:** Cloudflare R2 (private S3-compatible object storage; separate Demo & Production buckets).
- **AI:** Google Gemini API over HTTPS from Vercel serverless functions.
- **Environments:** `demo` (local Next.js + Atlas Demo DB), `test` (Atlas Test DB), `production` (live Atlas Production DB).
