# Civora — Implementation Roadmap

This roadmap organizes Civora into **13 controlled phases (Phase 0 – Phase 12)** tailored for a solo developer. Each phase must meet its acceptance criteria before advancing.

---

## Dependency Overview

```mermaid
flowchart LR
    P0["Phase 0: Discovery & Architecture"] --> P1["Phase 1: Design System & UI Foundation"]
    P0 --> P3["Phase 3: Database & Backend Foundation"]
    P1 --> P2["Phase 2: Public Website"]
    P3 --> P4["Phase 4: Auth & User Management"]
    P1 --> P4
    P4 --> P5["Phase 5: Infrastructure Management"]
    P5 --> P6["Phase 6: Complaints & Maintenance"]
    P5 --> P7["Phase 7: Asset Management"]
    P5 --> P8["Phase 8: Facility Booking & Utilisation"]
    P6 --> P9["Phase 9: AI & ML Intelligence"]
    P8 --> P9
    P6 --> P10["Phase 10: Analytics & Reporting"]
    P7 --> P10
    P8 --> P10
    P9 --> P11["Phase 11: Demo Environment & Integration"]
    P10 --> P11
    P11 --> P12["Phase 12: Testing, Security & Deployment"]
```

*(Note: Phase 1 + Phase 2 can progress in parallel with Phase 3 once cloud services are configured; Phases 7 and 8 can be developed independently after Phase 5.)*

---

## Phase-by-Phase Plan

### Phase 0: Project Discovery, PS-01 Analysis & Architecture Planning
- **Objective:** Analyse PS-01, inspect environment, design full architecture, DB, auth, AI, UX, and roadmap.
- **Deliverables:** 11 architecture & planning documents in `docs/`.
- **Acceptance Criteria:** Owner reviews and explicitly approves Phase 0 deliverables and project directory.
- **Required User Input:** Directory confirmation, stack approval, ambiguity decisions.
- **Status:** Architecture and planning documents present; owner approval previously recorded in project history.

### Phase 1: Brand Identity, Design System & UI Foundation *(Implemented and verified via Vitest)*
- **Objective:** Initialize Next.js + TypeScript + Tailwind + shadcn/ui + Civora design tokens and shared layout shells.
- **Tasks:** Scaffold Next.js App Router, configure `Inter`/`Manrope`, CSS variables (`#145C45`, `#2F9E72`, `#EAF3FF`, `#F8FAF8`, `#17231F`), base components, loading/empty/error states.
- **Dependencies:** Phase 0 approval.
- **Testing:** Component render smoke tests & responsive layout check.
- **Status:** 9/9 component smoke tests pass (2026-12-24). Shared public shell and states rendered in a real browser during closure verification (see Closure Verification Record); a full manual visual review of every design-system component was not repeated.

### Phase 2: Public Website *(Implemented and verified; public directory DB-backed)*
- **Objective:** Build `(public)` routes (`/`, `/about`, `/features`, `/how-it-works`, `/campus-directory`, `/contact`).
- **Dependencies:** Phase 1.
- **Deliverables:** Responsive marketing pages, contact form validation, public directory shell.
- **Testing:** Playwright navigation, accessibility contrast, mobile responsiveness.
- **Status:** 7/7 Vitest tests pass (2026-12-24), including DB-backed public directory loading/empty/error/retry states, filtering/detail dialog/privacy rendering, contact form validation, and Clerk auth page render smoke test. Public routes and `/campus-directory` were rendered in a real browser at desktop (1440px), tablet (820px) and mobile (390px) widths with no horizontal overflow; public directory loading, empty, populated, error+retry, filters, detail dialog and privacy disclosure were verified against `/api/public/directory` (2026-12-24). Playwright navigation/E2E, automated accessibility contrast audit and full-site mobile/Lighthouse checks were not run.

### Phase 3: Database & Backend Foundation *(Implemented and verified)*
- **Objective:** Provision MongoDB Atlas collections/indexes/`$jsonSchema` validators, ACID transaction booking-concurrency lock, tenant-scoped repositories, `DisabledStorageProvider` interface, and typed service layer.
- **Status:** Implemented and verified against `civora_test` (2026-12-24). `pnpm typecheck`, `pnpm lint`, `pnpm test` (17/17 Phase 3 tests, including live Atlas M0 migration/validator/TenantRepository/audit-log/booking-concurrency checks) and `pnpm build` all pass. Clerk session resolution is verified through the injectable identity seam in tests; a live Clerk browser session was not E2E-tested. Local `.env.local` now targets `MONGODB_DB_NAME=civora_test`; no `civora_demo` or `civora_prod` data was modified.

### Phase 4: Authentication & User Management *(Implemented and verified in tests/build; live Clerk flows require manual browser check)*
- **Objective:** Implement `/login`, `/register`, `/onboarding`, `/accept-invite`, `/pending-approval`, `/dashboard`, and `/admin/users` using Clerk Hobby + MongoDB `institution_memberships`.
- **Status:** Implemented and verified against `civora_test` (2026-12-24). 3/3 Phase 4 tests pass (role-escalation prevention, admin approval gate, single-use invitations with email binding); production build passes with Clerk provider, middleware protection and all four role workspace shells. Browser checks confirmed real Clerk `<SignIn>`/`<SignUp>` forms render on `/login` and `/register`, and unauthenticated requests to `/dashboard`, `/admin*`, `/student*`, `/faculty*`, `/maintenance*`, `/onboarding`, `/pending-approval` and protected APIs redirect to `/login` (`307`). Live Clerk signup, email verification, password login, onboarding, role-based redirects/access restrictions and authenticated workspace pages were not browser-verified because a live Clerk session/email code is required; these remain **manual checks**.

### Phase 5: Infrastructure Management *(Implemented and verified; authenticated browser E2E pending manual Clerk login)*
- **Objective:** Build Campus, Building, Floor, Room, and Facility CRUD (`/admin/campus`) + Leaflet/OpenStreetMap interactive campus map + role-scoped workspace directories.
- **Status:** Implemented and verified against `civora_test` (2026-12-24). 2/2 Phase 5 tests pass (admin hierarchy CRUD, non-admin mutation rejection, cross-tenant isolation, public-directory privacy filtering, and `WorkspaceDirectory` render). Verified by service/API tests + build:
  - Campus/Department/Building/Floor/Room/Facility services, validation, audit logging, tenant scoping — **Implemented and verified**.
  - DB-backed public directory service and `/api/public/directory` privacy filter (excludes hostels/private/archived/non-public institutions) — **Implemented and verified**. A live browser check with temporary `civora_test` fixtures confirmed only the 3 public records were returned and 5 hostels/private/restricted/archived records were absent; fixtures were removed after verification.
  - Public `/campus-directory` UI wired to `/api/public/directory` with loading, error+retry, empty and success states — **Implemented and verified** (Vitest + real browser at 1440px/820px/390px, including filters, reset and detail dialog; no horizontal overflow).
  - `/admin/campus` Campus Manager UI and role directory pages — **Implemented but not verified** in an authenticated browser; a live Clerk session is required. Covered only by service/component tests and production build.
  - Leaflet/OpenStreetMap map (`CampusLeafletMap`) — **Implemented but not verified** visually in a real browser; it is rendered on authenticated directory/admin pages. Popup markup is built with DOM nodes (`textContent`) to prevent HTML injection from facility/building text; build/component tests pass, but OpenStreetMap tile rendering remains a manual check.

### Closure Verification Record (2026-12-24)

Database safety: `.env.local` (ignored via `.gitignore:34`, untracked) had `MONGODB_DB_NAME` switched from `civora_demo` to `civora_test`; `MONGODB_URI` and all other values were preserved (other-lines hash unchanged). Only `.env.example` is tracked. No migrations, resets, seeds, or writes were run against `civora_demo` or `civora_prod`; the demo seed script was not executed. Temporary browser-verification fixtures were inserted only into `civora_test` and deleted afterward.

Public campus directory closure:
- Replaced static `public-demo-data` rendering in the public UI with a client loader for `/api/public/directory` (`src/components/public/directory-explorer.tsx`, `src/components/public/campus-zone-map.tsx`, `src/app/(public)/campus-directory/page.tsx`). Added loading skeleton, retryable error, empty, no-match and detail dialog states; no internal/private fields are rendered.
- Added coverage in `src/__tests__/public-website.test.tsx` for API loading, privacy-safe field rendering, filtering/dialog, empty/no-match reset, loading, error and retry (7 tests total in that file).
- Browser verification: public pages and `/campus-directory` rendered in Chrome at 1440px, 820px and 390px widths (no horizontal overflow); empty state verified on empty `civora_test`; populated state verified with temporary fixtures (filters, search, reset, map-pin filter, detail dialog, hidden-record absence); simulated fetch failure verified error state and successful retry; mobile navigation menu verified open/close target rendering.
- Not browser-verified (manual Clerk session required): Clerk signup + email verification + login, onboarding after login, role-based redirects/access restrictions while authenticated, `/admin/users`, `/admin/campus` CRUD UI, student/faculty/maintenance workspace directories, and Leaflet/OpenStreetMap tile rendering.

### Final Verification Record (2026-12-24)

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `pnpm typecheck` | Passed — 0 errors |
| ESLint | `pnpm lint` | Passed — 0 errors/warnings |
| Vitest | `pnpm test` | Passed — 6/6 files, 38/38 tests |
| Production build | `pnpm build` | Passed — 37 routes, non-fatal warning that `middleware.ts` is deprecated in favor of `proxy.ts` |

Vitest breakdown: Phase 1 `design-system.test.tsx` 9/9, Phase 2 `public-website.test.tsx` 7/7 (includes Clerk `/login` + `/register` render smoke test and DB-backed directory states), Phase 3 `stage1.test.ts` 10/10 + `stage2-5.test.ts` 7/7 (live `civora_test`), Phase 4 `auth-rbac.test.ts` 3/3 (live `civora_test`), Phase 5 `infrastructure.test.ts` 2/2 (live `civora_test`).

Fixes applied during verification:
1. Converted JSX in `src/__tests__/phase5/infrastructure.test.ts` to `React.createElement` so the required `.ts` test file typechecks.
2. Made `TenantDocument._id` a required `ObjectId` in `src/lib/repositories/tenant-repository.ts` to satisfy MongoDB driver v8 typings and resolve `possibly undefined` errors in campus/directory pages.
3. Removed seven `export const dynamic = "force-dynamic"` declarations (Next.js 16 `cacheComponents` rejects this route segment config). No auth, validation, tenancy or privacy logic was weakened.
4. Replaced static public directory data with `/api/public/directory` loading and loading/error/empty/no-match states; added `occupied`/`maintenance` status badge mappings; hardened Leaflet popups to use DOM text nodes; kept map building buttons single-column on mobile.
5. Browser-verified the public directory against temporary `civora_test` fixtures, then removed the fixtures and verified `/api/public/directory` returns `[]` on the clean test database.

Non-fatal tooling warnings observed: Next.js `middleware` file convention deprecation (`proxy` preferred); Clerk `createRouteMatcher` deprecation warning in dev; Next.js Cache Components development insights for `/accept-invite` (`searchParams` outside Suspense) and `/verify-email` (`NEXT_REDIRECT` during prerender); Vitest Vite ESM-config warning. None fail typecheck, lint, tests, or build.

### Phase 6: Complaint & Maintenance Management
- **Objective:** Implement issue reporting with private photo upload, admin triage/assignment, maintenance work orders, progress updates, inspections, and notifications.
- **Dependencies:** Phase 5.
- **Testing:** Full complaint-to-resolution E2E test + storage signed URL permission test.

### Phase 7: Asset Management
- **Objective:** Implement institutional asset registry, allocations, transfers, service history, and faculty/maintenance asset views.
- **Dependencies:** Phase 5 (can run parallel to Phase 6/8).
- **Testing:** Asset allocation transaction & history integrity tests.

### Phase 8: Facility Booking & Utilisation
- **Objective:** Implement conflict-free booking calendar, approval workflow, student/faculty booking pages, and raw utilisation metrics.
- **Dependencies:** Phase 5.
- **Testing:** Concurrent overlapping booking conflict (`409`) tests + approval E2E.

### Phase 9: AI & ML Intelligence
- **Objective:** Integrate Gemini API for all 7 AI features (classification, priority, routing, recurring issues, predictive maintenance, utilisation intelligence, ops assistant) + `ai_feedback` evaluation.
- **Dependencies:** Phase 6, Phase 8; Gemini API key.
- **Required User Input:** `GEMINI_API_KEY` in `.env.local`.
- **Testing:** Structured output schema tests, AI-failure fallback tests (complaint still submits), evaluation logging tests.

### Phase 10: Analytics & Reporting
- **Objective:** Build Recharts institutional dashboards (`/admin`, `/admin/reports`, role summaries) and CSV/PDF report exports computed strictly from live DB queries.
- **Dependencies:** Phase 6, 7, 8.
- **Testing:** Query accuracy tests against seeded records + empty-state verification.

### Phase 11: Demo Environment & Integration
- **Objective:** Create `Civora University — Demo Campus` seed script with realistic synthetic data across all domains and 4 demo role accounts.
- **Dependencies:** Phases 4–10.
- **Deliverables:** Idempotent demo seed + reset mechanism + clear Demo Mode UI banner.
- **Testing:** Full walkthrough across all 4 demo roles verifying real DB-backed metrics.

### Phase 12: Testing, Security, Documentation & Deployment
- **Objective:** Complete Vitest + Playwright suite, security/tenant-isolation audit, performance tuning, final documentation, and Vercel production deployment.
- **Dependencies:** Phase 11.
- **Required User Input:** Vercel account/project setup & custom domain (optional).
- **Testing:** Full CI test pass, security checklist, production smoke test.
