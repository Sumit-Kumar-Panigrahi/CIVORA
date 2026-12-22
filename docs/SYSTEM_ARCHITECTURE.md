# Civora — System Architecture

## 1. Architectural Style: Modular Monolith

Civora is architected as a **modular monolith** built on Next.js App Router, TypeScript, and Supabase. This avoids premature microservices, separate backend servers, or external message brokers while preserving strict domain boundaries so modules can scale or extract cleanly in the future.

```mermaid
flowchart TB
    Client["Browser / Client (Next.js App Router + Tailwind + shadcn/ui + Leaflet + Recharts)"]
    Edge["Next.js Middleware (Session Refresh & Route Guard)"]
    App["Next.js Server Components, Server Actions & Route Handlers"]
    Services["Modular Domain Services (Infrastructure, Complaints, Maintenance, Assets, Bookings, AI, Analytics, Notifications)"]
    Zod["Zod Validation & RBAC Policy Guard"]
    SupaAuth["Supabase Auth (Email/Password, Email OTP, Recovery)"]
    SupaDB["Supabase PostgreSQL (Relational Schema + RLS + btree_gist)"]
    SupaStore["Supabase Storage (Private Buckets + Signed URLs)"]
    Gemini["Google Gemini API (Structured JSON & Multimodal Vision)"]

    Client --> Edge --> App
    App --> Zod --> Services
    Services --> SupaAuth
    Services --> SupaDB
    Services --> SupaStore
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
- **Server-side queries:** Executed via `@supabase/ssr` using the authenticated user's JWT so **PostgreSQL Row Level Security (RLS)** enforces institution and role isolation at the database layer.
- **Privileged system operations:** Strictly scoped server-only `service_role` client used only for controlled operations (e.g., initial institution provisioning, invite token verification, background AI batch jobs, audit log writes where user RLS restricts direct inserts) after explicit server-side authorization checks.

### 2.4 Authentication & Session Management
- Supabase Auth manages password hashing, Email OTP verification, and recovery tokens.
- `@supabase/ssr` stores HTTP-only, secure session cookies refreshed by Next.js `middleware.ts`.
- Every Server Action and Route Handler re-validates the session (`getUser()`, never trusting `getSession()` alone) and verifies `institution_memberships` + `role` before executing business logic.

### 2.5 Permission Enforcement (Defense in Depth)
1. **Middleware:** Redirects unauthenticated users away from workspace routes.
2. **Layout / Server Component Guard:** Verifies active membership status (`active`, not `pending` or `suspended`) and role.
3. **Service Layer Guard:** Enforces fine-grained permissions (e.g., student can only view own complaints; faculty can only view own/department assets).
4. **PostgreSQL RLS:** Final enforcement boundary ensuring cross-institution or unauthorized row access is impossible even if application code has a bug.

### 2.6 File Upload & Storage
- Complaint photos, inspection photos, and asset documents are uploaded to **private** Supabase Storage buckets (`complaint-attachments`, `inspection-attachments`, `asset-documents`) scoped by `{institution_id}/{entity_id}/{uuid}.{ext}`.
- Uploads are validated for MIME type (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and max size (e.g., 5 MB).
- Viewing files requires generating short-lived **signed URLs** on the server after verifying the user's RLS/permission to access the parent entity.

### 2.7 AI Processing
- All Gemini calls run strictly on the server via `ai.service.ts`.
- Complaint submission **never blocks** on AI: the complaint is persisted first, and AI classification/priority/routing runs asynchronously or with a strict timeout + graceful fallback (`ai_status = 'pending' | 'completed' | 'failed'`).
- AI outputs are stored in `ai_analyses` / `ai_predictions` with model version and latency metadata, and admins can submit feedback (`ai_feedback`) to track real-world accuracy.

### 2.8 Notification Handling
- Domain services emit notification records into `notifications` inside the same logical workflow (e.g., complaint assigned → notify maintenance user; booking approved → notify requester).
- UI displays unread badge counts and a dedicated `/notifications` inbox per role.

### 2.9 Analytics Processing
- All KPIs and charts are computed via parameterized PostgreSQL queries / views / RPC functions over actual persisted tables (`complaints`, `work_orders`, `bookings`, `assets`).
- No hardcoded metrics; empty states render cleanly when an institution has zero records.

### 2.10 Error Handling, Logging & Auditing
- **Validation errors:** Zod schemas return structured field-level errors.
- **Domain errors:** Typed `AppError` classes (`ForbiddenError`, `ConflictError`, `NotFoundError`) map cleanly to HTTP status codes (`403`, `409`, `404`).
- **Unexpected errors:** Caught by Next.js `error.tsx` and API error wrappers, logged with correlation IDs without exposing stack traces or secrets to the client.
- **Audit trail:** Security-sensitive and operational state changes write immutable records to `audit_logs`.

### 2.11 Deployment Architecture
- **Frontend & Backend:** Vercel (Next.js App Router serverless functions + static/ISR public pages).
- **Database, Auth & Storage:** Supabase Cloud (managed PostgreSQL, Auth, Storage).
- **AI:** Google Gemini API over HTTPS from Vercel serverless functions.
- **Environments:** `local` (dev), `preview` (PR verification), `production` (live + isolated Demo Campus).
