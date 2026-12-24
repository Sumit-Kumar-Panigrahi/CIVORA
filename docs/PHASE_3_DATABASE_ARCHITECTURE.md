# Civora — Phase 3: Database Architecture (MongoDB Atlas)

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)  
**Primary Database:** MongoDB Atlas (Managed Cloud)  
**Database Access:** Official MongoDB Node.js Driver (`mongodb`) + Zod

---

## 1. Architectural Direction & Hardware Alignment

Civora is architected as a **Next.js App Router modular monolith** backed by **MongoDB Atlas** and independent managed cloud services (Clerk for authentication, Cloudflare R2 for private object storage, Google Gemini API for server-side AI).

### Local Resource Constraint Alignment (8 GB RAM / Windows 11)
- **Zero Local Database Containers:** No local MongoDB server, no local Supabase stack, and no background Docker containers are required for daily development.
- **Managed Cloud Dev/Demo:** Next.js runs locally (`pnpm dev`), connecting over TLS to a **MongoDB Atlas** development/demo cluster.
- **Estimated Local RAM Impact:** Running only `next dev` (~350–600 MB) and the editor/browser keeps total memory usage comfortably within 8 GB RAM.

```mermaid
flowchart TB
    Browser["Browser Client (Next.js 16 / React 19)"]
    MW["Next.js Middleware (Clerk Session Check)"]
    App["Next.js Route Handlers & Server Components"]
    Guard["Auth & RBAC Guard (requireAuthContext)"]
    Services["Domain Services (src/lib/services/*) + Zod"]
    Repos["Tenant-Scoped Repositories (src/lib/repositories/*)"]
    Mongo["MongoDB Atlas (TLS, $jsonSchema, Compound Indexes, ACID Tx)"]
    Clerk["Clerk (Identity Provider)"]
    R2["Cloudflare R2 (Private Object Storage + Signed URLs)"]
    Gemini["Google Gemini API (Server-Side AI)"]

    Browser --> MW --> App --> Guard --> Services --> Repos --> Mongo
    MW --> Clerk
    Guard --> Clerk
    Services --> R2
    Services --> Gemini
```

---

## 2. Database Access Evaluation: Official `mongodb` Driver vs. Mongoose

| Criterion | Official `mongodb` Node.js Driver *(Recommended)* | Mongoose ODM |
| :--- | :--- | :--- |
| **Schema & Validation** | Pairs cleanly with **Zod** as the single source of truth for runtime validation and TypeScript types (`z.infer`), backed by MongoDB `$jsonSchema` validators. | Duplicates schema definitions (Mongoose Schema + Zod/TS types) and adds hydration overhead. |
| **Tenant Isolation Control** | Explicit `TenantRepository` wrappers inject `{ institutionId }` into every query/filter deterministically. | Middleware/plugins (`pre('find')`) can be bypassed by `aggregate()` or raw operations if not carefully maintained. |
| **Serverless Performance** | Lightweight, minimal cold-start footprint in Vercel serverless functions; straightforward `globalThis` connection pooling. | Heavier bundle and model compilation overhead on serverless cold starts. |
| **Transactions & Aggregations** | First-class, transparent `client.startSession()` + `session.withTransaction(...)` and typed aggregation pipelines. | Adds wrapper abstractions over sessions and `.lean()` vs hydrated documents. |

**Decision:** Use the **official MongoDB Node.js driver (`mongodb`)** with **Zod** and **server-side `$jsonSchema` collection validators**.

---

## 3. Multi-Institution Tenancy Model

Civora uses a **shared-cluster, shared-database, document-isolated** multi-institution model:

1. **Tenant Root (`institutions` collection):** Each institution has a document with `_id` (`ObjectId`), `slug`, `code`, `isDemo` (`boolean`), `isPublicDirectoryVisible` (`boolean`), and `status` (`active` | `suspended`).
2. **Mandatory `institutionId` Field:** Every institution-owned document in every operational collection carries `institutionId: ObjectId` (indexed as the leading key in compound indexes).
3. **Repository-Level Tenant Scoping:** Application services **never** call `db.collection(...)` directly. All queries go through `TenantScopedRepository` methods that require `ctx.institutionId` (derived from the verified server session, never from request bodies) and automatically merge `{ institutionId: ctx.institutionId }` into every `find`, `findOne`, `updateOne`, `deleteOne`, and `aggregate` `$match` stage.
4. **Database-Level `$jsonSchema` Validation:** Collections enforce `institutionId` as `bsonType: "objectId"` and `required: ["institutionId", ...]`.

---

## 4. ObjectId vs. UUID Strategy

- **Primary Keys (`_id`) & Foreign References:** Native MongoDB **`ObjectId`** (`12` bytes).
  - *Why:* Sequential timestamp prefix prevents B-tree index fragmentation in WiredTiger, reduces index RAM footprint (critical for Atlas free/shared tiers), and encodes creation time.
- **API & URL Serialization:** Serialized as 24-character hex strings at JSON/API boundaries and validated with Zod (`/^[0-9a-fA-F]{24}$/`).
- **Human-Readable Business Codes:** Unique per-institution codes (`ticketCode`: `CMP-2026-0001`, `assetTag`: `AST-ENG-0042`, facility `code`: `AB-A-101`) are stored as indexed string fields for UI display.
- **External Identity Mapping:** `users.authProviderId` stores the external identity provider's string ID (e.g., Clerk `user_...`), decoupled from MongoDB `_id`.

---

## 5. Connection Management & Environment Separation

### Serverless Connection Reuse (`src/lib/db/client.ts`)
- Cache the `MongoClient` promise on `globalThis.__civoraMongoClientPromise` across Next.js hot reloads and Vercel warm serverless invocations.
- Configure `maxPoolSize` conservatively (e.g., `10` in dev/serverless) so concurrent invocations do not exhaust Atlas connection limits.
- Strictly `import "server-only"`.

### Environment Isolation (Demo vs. Production)

| Environment | MongoDB Atlas Target | Auth & Storage | Purpose |
| :--- | :--- | :--- | :--- |
| **Demo Environment** | Dedicated Atlas **Demo** database (`civora_demo`) or separate M0 cluster | Clerk Dev instance + R2 `civora-demo-private` bucket | Public/recruiter demonstrations on `Civora University — Demo Campus` with synthetic data only. |
| **Automated Testing** | Dedicated Atlas **Test** database (`civora_test`) wiped/seeded per test suite | Mocked/test auth context + isolated test bucket/prefix | Vitest integration, tenant-isolation, and booking-concurrency tests. |
| **Production Environment** | Separate Atlas **Production** cluster/database (`civora_prod`) | Clerk Production instance + R2 `civora-prod-private` bucket | Live institutional data, automated backups, strict auditability. |

Demo and production environments **must never** share connection strings, API keys, or storage buckets.
