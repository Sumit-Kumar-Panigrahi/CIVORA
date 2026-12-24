# Civora — Authentication & Permission Design

## 1. Authentication Flows (Clerk + MongoDB RBAC)

> **Separation of Concerns:** Clerk authenticates user identity (`authProviderId` + verified `email`). Civora's MongoDB `institution_memberships` collection controls institution affiliation, roles, departments, approval status, and permissions.

### 1.1 Registration (Students & Faculty)
1. User submits **Full Name**, **Email**, **Password** (min 8 chars, complexity enforced), **Institution** (selected from active institutions or via institutional code), and requested role (`student` or `faculty`).
2. Clerk creates the identity and sends a **6-digit Email OTP** to verify ownership.
3. User enters OTP on `/verify-email`.
4. Upon verification, Civora's server-side onboarding handler creates `users` and `institution_memberships` documents in MongoDB:
   - **Students:** Institutional enrollment or verified institutional email, entering `pending_approval` where administrator approval is required by the institution (or `active` on the Demo Campus).
   - **Faculty:** Requires institutional verification and enters `pending_approval` until an Institution Administrator approves the membership (or may be onboarded directly via Administrator invitation).
5. **Security Rule:** Users can **never** self-assign `admin` or `maintenance` roles during registration. Any attempt to tamper with role parameters is rejected server-side.

### 1.2 Maintenance & Administrator Provisioning
- **Maintenance Personnel:** Provisioned **strictly via Administrator invitation** (`/accept-invite` with a cryptographically random, single-use, expiring token in `user_invitations`). Self-registration as Maintenance is not permitted.
- **Administrator Accounts:** Provisioned only during secure initial institution setup or by an existing Institution Administrator via `/accept-invite`.

### 1.3 Returning Users & Session Management
- Email + password sign-in via `/login`.
- Session JWTs managed via HTTP-only cookies by `@clerk/nextjs`.
- Next.js `middleware.ts` (`clerkMiddleware`) verifies sessions and enforces authentication on `/student/*`, `/faculty/*`, `/maintenance/*`, and `/admin/*`.

### 1.4 Password Recovery
- User requests reset on `/forgot-password`.
- Clerk sends a time-limited recovery email/code pointing to `/reset-password`.
- User sets a new password after Clerk verifies the recovery token.

---

## 2. Role-Based Permission Matrix

| Resource / Action | Student | Faculty | Maintenance | Administrator |
| :--- | :---: | :---: | :---: | :---: |
| **Public Directory** | View | View | View | View |
| **Campus Infrastructure (Buildings/Rooms/Facilities)** | View | View | View | Full CRUD |
| **Departments** | View | View | View | Full CRUD |
| **Submit Complaint / Issue** | Create | Create | Create (optional) | Create |
| **View Complaints** | Own only | Own + Dept (read) | Assigned only | All in Institution |
| **Triage / Override Priority / Assign Complaint** | — | — | — | Full |
| **Update Work Order Progress / Inspections** | — | — | Assigned tasks | All in Institution |
| **View Assets** | — (unless public room spec) | Own / Dept allocated | All (lookup for repair) | Full CRUD & Allocate |
| **Book Shared Facilities** | Bookable by student | Bookable by faculty | — | Book & Override |
| **Approve / Reject Bookings** | — | — | — | Full |
| **View AI Insights & Ops Assistant** | — | — | Task routing notes | Full Access & Feedback |
| **View Analytics & Reports** | Personal summary | Personal summary | Workload summary | Full Institution |
| **Manage Users & Approve Roles** | — | — | — | Full |
| **View Audit Logs & Settings** | — | — | — | Full |

---

## 3. Multi-Layer Security Enforcement

1. **Server-Side Verification:** Every Server Action and API Route calls `requireAuthContext(allowedRoles)` which:
   - Calls Clerk `auth()` (server-verified JWKS session).
   - Queries MongoDB `institution_memberships` and `institutions` to confirm `status === 'active'` and role membership.
2. **Tenant-Scoped Repositories & `$jsonSchema`:**
   - All domain queries execute through `TenantRepository` wrappers that automatically inject `{ institutionId: ctx.institutionId }` into every filter, update, and aggregation `$match`.
   - MongoDB `$jsonSchema` validators require `institutionId` on every tenant document.
3. **Private Storage Access (Cloudflare R2):**
   - All buckets are private (`Public Access: Disabled`).
   - Presigned URLs (60–300s TTL) are minted only after server-side permission checks confirm the user is authorized to view the parent complaint, work order, or asset.
