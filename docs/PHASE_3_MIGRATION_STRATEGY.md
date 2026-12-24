# Civora — Phase 3: MongoDB Migration & Index Strategy

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)

---

## 1. Folder Structure & Naming Conventions

Because MongoDB is schema-flexible, Civora manages **indexes**, **collection `$jsonSchema` validators**, and **data backfills** through versioned, idempotent TypeScript migration scripts tracked in a `_migrations` collection:

```text
scripts/
├── db/
│   ├── migrate.ts                  # Idempotent migration runner (tracks applied versions in _migrations)
│   ├── migrations/
│   │   ├── 20261224_001_create_collections_and_validators.ts
│   │   ├── 20261224_002_create_indexes.ts
│   │   └── 20261224_003_seed_ai_model_versions.ts
│   └── seeds/
│       └── demo_campus.ts          # Idempotent synthetic seed for Civora University — Demo Campus
```

### Naming Rules
- Format: `YYYYMMDD_NNN_<snake_case_description>.ts`.
- Never edit or delete a migration once applied to staging or production.

---

## 2. Explicit Database Targeting & Safety Rules

1. **Test-First Execution (`civora_test`):** All Phase 3 migrations and automated tests run against `civora_test` first.
2. **Demo Protection (`civora_demo`):** `migrate.ts` and `demo_campus.ts` must **never** automatically migrate, seed, reset, or modify `civora_demo` without explicit owner approval.
3. **Production Guard (`civora_prod`):** Database target selection is explicit (`--db=civora_test` or `--db=civora_demo`); scripts must hard-abort if `MONGODB_DB_NAME` is unset or targets `civora_prod` without an explicit production override.

## 3. Seed-Data Separation

- **Schema & Index Migrations (`scripts/db/migrations/`):** Applied to all environments (`civora_test`, `civora_demo`, `civora_prod`). Contains only collection creation, `$jsonSchema` validators, compound/unique indexes, and static `ai_model_versions` catalog entries.
- **Demo Campus Seed (`scripts/db/seeds/demo_campus.ts`):** Strictly separated from schema migrations. Executed **only** against `civora_demo` (or test fixtures) via `pnpm db:seed:demo`, never against `civora_prod`.

---

## 3. Schema-Change Safety & Rollback

1. **Idempotent Index Creation:** Use `createIndex(..., { background: true })` (or Atlas rolling index builds) so index additions never block reads/writes.
2. **Expand-and-Contract Pattern:** When evolving document fields, add the new field as optional in Zod + `$jsonSchema`, backfill existing documents in batches, deploy code reading both, then tighten `$jsonSchema` in a follow-up migration.
3. **Backup & Recovery:**
   - **Demo / Test:** Resettable cleanly via `pnpm db:reset:demo` (drops/re-seeds `civora_demo` only).
   - **Production:** Take `mongodump` / Atlas snapshot before running migrations; use forward-fix migrations for rollbacks and verify Atlas backup/PITR availability on the chosen tier `[Requires Current Verification]`.
