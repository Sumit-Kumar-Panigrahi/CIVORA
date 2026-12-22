# Civora — Authentication & Permission Design

## 1. Authentication Flows (Supabase Auth)

### 1.1 Registration (Students & Faculty)
1. User submits **Full Name**, **Email**, **Password** (min 8 chars, complexity enforced), **Institution** (selected from active institutions or via institutional code), and requested role (`student` or `faculty`).
2. Supabase Auth creates the user and sends a **6-digit Email OTP** to verify ownership.
3. User enters OTP on `/verify-email`.
4. Upon verification, a database trigger/service creates `profiles` and `institution_memberships`:
   - **Students:** Institutional enrollment or verified institutional email, entering `pending_approval` where administrator approval is required by the institution (or `active` on the Demo Campus).
   - **Faculty:** Requires institutional verification and enters `pending_approval` until an Institution Administrator approves the membership (or may be onboarded directly via Administrator invitation).
5. **Security Rule:** Users can **never** self-assign `admin` or `maintenance` roles during registration. Any attempt to tamper with role parameters is rejected server-side.

### 1.2 Maintenance & Administrator Provisioning
- **Maintenance Personnel:** Provisioned **strictly via Administrator invitation** (`/accept-invite` with a cryptographically random, single-use, expiring token in `user_invitations`). Self-registration as Maintenance is not permitted.
- **Administrator Accounts:** Provisioned only during secure initial institution setup or by an existing Institution Administrator via `/accept-invite`.

### 1.3 Returning Users & Session Management
- Email + password sign-in via `/login`.
- Session tokens stored in HTTP-only cookies managed by `@supabase/ssr`.
- Next.js `middleware.ts` refreshes tokens and enforces authentication on `/student/*`, `/faculty/*`, `/maintenance/*`, and `/admin/*`.

### 1.4 Password Recovery
- User requests reset on `/forgot-password`.
- Supabase Auth sends a time-limited recovery email link pointing to `/reset-password`.
- User sets a new password after Supabase verifies the recovery token.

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
   - Calls `supabase.auth.getUser()` (server-verified JWT).
   - Queries `institution_memberships` joined with `roles` to confirm `status = 'active'` and role membership.
2. **PostgreSQL Row Level Security (RLS):**
   - Enabled on **100% of domain tables**.
   - Helper SQL functions (`auth_institution_id()`, `auth_role()`, `is_institution_admin()`) evaluate `auth.uid()` against `institution_memberships`.
   - Cross-institution queries return 0 rows at the PostgreSQL level.
3. **Private Storage Access:**
   - All attachment buckets are `public = false`.
   - Signed URLs (60–300s TTL) are minted only after server-side permission checks confirm the user is authorized to view the parent complaint, work order, or asset.
