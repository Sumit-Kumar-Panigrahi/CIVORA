# Civora — Phase 3: Demo Seed Data Specification (MongoDB Atlas)

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)

---

## 1. Demo Environment Isolation Rules

- **Dedicated Demo Database:** Seeded exclusively into the MongoDB Atlas **Demo** database (`civora_demo`), completely isolated from `civora_prod`.
- **Zero Real PII:** All 120 demo users use synthetic names and `@demo.civora.example` (RFC 2606 `.example` TLD) emails.
- **Demo Credentials:** Use dedicated demo Clerk accounts or demo-only sign-in credentials; never share credentials with production.
- **Idempotency:** `scripts/db/seeds/demo_campus.ts` uses deterministic `ObjectId` values (derived from fixed 12-byte hex prefixes + entity index) and `bulkWrite` `updateOne(..., { upsert: true })` so `pnpm db:seed:demo` is safely repeatable.

---

## 2. Target Synthetic Dataset (`Civora University — Demo Campus`)

| Collection | Target Count | Distribution & Purpose |
| :--- | :---: | :--- |
| **`institutions`** | `1` | `Civora University — Demo Campus` (`code: 'CIV-DEMO'`, `isDemo: true`, `isPublicDirectoryVisible: true`) |
| **`campuses`** | `1` | `Demo Main Campus` |
| **`departments`** | `10` | 7 Academic + 3 Operational (`Electrical & HVAC`, `Plumbing & Civil`, `IT & AV Support`) |
| **`buildings`** | `8` | 4 aligned with Phase 2 `public-demo-data.ts` (`AB-A`, `ENG-B`, `LIB-C`, `AUD-D`) + 4 additional (`SCI-E`, `ADM-F`, `HST-N` *[isPublic: false]*, `SPT-G`) |
| **`floors`** | `24` | 3 floors per building |
| **`rooms` / `facilities`** | `80` | Classrooms, labs, seminar halls, auditorium, library halls, offices, hostel rooms (`HST-N` marked `isPublic: false`) |
| **`users` + `institution_memberships`** | `120` | 85 Students, 20 Faculty, 10 Maintenance, 5 Admins (including 4 quick-demo role accounts + 3 `pending_approval` accounts) |
| **`complaints`** | `150` | Spread across last 90 days & all statuses, with intentional clusters in `AB-A` (AV) and `ENG-B` (HVAC) for Phase 9 recurring-issue AI detection |
| **`assets`** | `250` | Equipment, furniture, IT, lab instruments, AV with `asset_allocations` & `asset_history` |
| **`maintenance_records`** | `100` | Linked to `work_orders` and `inspections` |
| **`bookings`** | `80` | Conflict-free bookings across `studentBookable` and `facultyBookable` facilities (`completed`, `approved`, `pending`, `rejected`, `cancelled`) |

---

## 3. Execution & Reset

- Run `pnpm db:seed:demo` (targets `MONGODB_URI` pointing to `civora_demo` only; script aborts if `MONGODB_DB_NAME === 'civora_prod'`).
- Reset via `pnpm db:reset:demo` to wipe `civora_demo` collections and re-seed cleanly.
