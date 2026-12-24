# Civora — Phase 3: Authorization, Identity Provider & Security Matrix

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)

---

## 1. Authentication Provider Evaluation (Independent of MongoDB)

| Criterion | Clerk *(Recommended)* | Auth0 | Auth.js (NextAuth v5) |
| :--- | :--- | :--- | :--- |
| **Next.js App Router Integration** | First-class `@clerk/nextjs` (`clerkMiddleware`, `auth()`, `currentUser()`). | Good (`@auth0/nextjs-auth0`), but heavier App Router boilerplate. | Native Next.js, but requires manual session/DB adapter maintenance. |
| **JWT & Session Verification** | Automatic JWKS signature verification on server/middleware. | Standard OIDC/JWKS verification. | Self-managed JWT/DB session cookies. |
| **Email OTP & Invitations** | Built-in Email OTP, password reset, and user invitations out of the box. | Built-in Universal Login; custom OTP/invite flows need Actions. | Must build and secure OTP, reset tokens, and rate limiting yourself. |
| **Role & Multi-Institution** | Civora keeps roles/institutions in MongoDB `institution_memberships` (avoiding lock-in). | Same; Auth0 Organizations exist on higher tiers. | Fully manual in MongoDB. |
| **Free Tier & Cost** | Generous developer free tier `[Requires Current Verification]`. | Free tier available; custom domains/M2M limits apply `[Requires Current Verification]`. | Free (open source), but requires external email/SMTP service. |
| **Vendor Lock-in** | Moderate on Auth UI/IDs; **mitigated** by storing `authProviderId` in `users` and keeping all RBAC/institutions in MongoDB. | Low (standard OIDC), higher setup complexity. | Lowest lock-in, highest security maintenance burden for solo dev. |

**Recommendation:** **Clerk** for authentication only (`authProviderId` + verified `email`). **Civora** retains 100% control over `institution_memberships`, `role`, `departmentId`, `status` (`pending_approval` | `active` | `suspended`), resource ownership, and administrative approvals inside MongoDB.

---

## 2. Defense-in-Depth Authorization Architecture

Because MongoDB Atlas does not have PostgreSQL's built-in Row Level Security (RLS), Civora enforces **four mandatory application & database security boundaries**:

1. **Next.js Middleware (`src/middleware.ts`):** Verifies Clerk session JWT and blocks unauthenticated requests to `/student/*`, `/faculty/*`, `/maintenance/*`, `/admin/*`, and protected `/api/*` routes.
2. **Server Auth Guard (`requireAuthContext(allowedRoles?)`):**
   - Extracts verified `authProviderId` from Clerk `auth()`.
   - Loads `users` + `institution_memberships` + `institutions` from MongoDB.
   - Confirms `institution.status === 'active'` and `membership.status === 'active'` (rejecting `pending_approval` or `suspended` with `403`).
   - Confirms `membership.role` is in `allowedRoles`.
   - Never trusts `institutionId`, `userId`, or `role` from client payloads, headers, or query params.
3. **Tenant-Scoped Repositories (`src/lib/repositories/*`):**
   - Every repository method requires `ctx: AuthContext` and automatically injects `{ institutionId: ctx.institutionId }` into every MongoDB filter, update, and aggregation `$match`.
   - Cross-institution queries are structurally impossible in ordinary repository calls.
4. **MongoDB `$jsonSchema` & Append-Only Guards:**
   - Collection validators require `institutionId` (`objectId`) on every tenant document.
   - `audit_logs`, `complaint_updates`, `asset_history`, `booking_history`, and `maintenance_records` have **no `update` or `delete` repository methods**.

---

## 3. Role-Based Access-Control Matrix

**Legend:** `ALL` = All docs in `ctx.institutionId` | `OWN` = `reporterId`/`requesterId`/`recipientId === ctx.userId` | `DEPT` = `departmentId === ctx.departmentId` | `ASSIGNED` = `assignedTo === ctx.userId` | `PUBLIC` = `isPublic === true` & `institution.isPublicDirectoryVisible === true` | `—` = Denied (`403`)

| Resource / Collection | `Public / Anon` | `student` | `faculty` | `maintenance` | `admin` | Special Rules |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`institutions`** | `READ` (PUBLIC) | `READ` (own) | `READ` (own) | `READ` (own) | `READ, UPDATE` (safe settings) | `isDemo` & `status` immutable via API. |
| **`campuses` / `departments`** | `READ` (PUBLIC campuses) | `READ` (ALL) | `READ` (ALL) | `READ` (ALL) | `CREATE, READ, UPDATE, ARCHIVE` | |
| **`buildings` / `facilities`** | `READ` (PUBLIC) | `READ` (ALL) | `READ` (ALL) | `READ` (ALL) | `CREATE, READ, UPDATE, ARCHIVE` | Hostel/private buildings never `isPublic: true`. |
| **`floors` / `rooms`** | — | `READ` (ALL) | `READ` (ALL) | `READ` (ALL) | `CREATE, READ, UPDATE, ARCHIVE` | |
| **`institution_memberships`** | — | `READ` (OWN) | `READ` (OWN) | `READ` (OWN) | `READ, APPROVE, SUSPEND, UPDATE_ROLE` | Users can **never** self-assign `admin`/`maintenance` or self-approve. |
| **`user_invitations`** | — | — | — | — | `CREATE, READ, REVOKE` | Token validated server-side via SHA-256 hash. |
| **`complaints`** | — | `CREATE`, `READ` (OWN) | `CREATE`, `READ` (OWN+DEPT) | `READ` (ASSIGNED+OWN), `UPDATE_STATUS` (ASSIGNED) | `CREATE, READ, TRIAGE, ASSIGN, UPDATE` | `CREATE` forces `status: 'submitted'`, `reporterId: ctx.userId`. |
| **`complaint_updates`** | — | `READ` (`isInternal: false` OWN), `CREATE` (OWN) | `READ` (`isInternal: false` OWN/DEPT), `CREATE` (OWN) | `READ, CREATE` (ASSIGNED) | `READ, CREATE` (ALL) | Append-only. |
| **`work_orders`** | — | — | — | `READ, UPDATE` (ASSIGNED) | `CREATE, READ, UPDATE` (ALL) | |
| **`inspections` / `maintenance_records`** | — | — | — | `CREATE, READ` (ALL/ASSIGNED) | `CREATE, READ` (ALL) | `maintenance_records` append-only. |
| **`assets` / `asset_allocations` / `asset_history`** | — | — | `READ` (OWN/DEPT) | `READ` (ALL, repair lookup) | `CREATE, READ, UPDATE, ALLOCATE` (ALL) | `asset_history` append-only. |
| **`bookings`** | — | `CREATE` (`studentBookable`), `READ` (OWN + busy slots), `CANCEL` (OWN) | `CREATE` (`facultyBookable`), `READ` (OWN + busy slots), `CANCEL` (OWN) | — | `CREATE, READ, APPROVE, REJECT, OVERRIDE` | Atomic overlap check in MongoDB Tx; requesters cannot self-approve. |
| **`ai_analyses` / `ai_predictions`** | — | `READ` (OWN complaint summary) | `READ` (OWN complaint summary) | `READ` (ASSIGNED routing) | `READ, DISMISS, FEEDBACK` (ALL) | AI never authorizes or approves actions. |
| **`notifications`** | — | `READ, MARK_READ` (OWN) | `READ, MARK_READ` (OWN) | `READ, MARK_READ` (OWN) | `READ, MARK_READ` (OWN) | Created only by server services. |
| **`audit_logs`** | — | — | — | — | `READ` (ALL) | Strictly append-only; no `UPDATE`/`DELETE`. |

> **Platform-Level Administration:** Cross-institution onboarding (`institutions` creation, `isDemo` setup) is performed via server-side administrative scripts using direct Atlas credentials, not via a browser-exposed super-admin role.
