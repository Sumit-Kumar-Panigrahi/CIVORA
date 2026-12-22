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

*(Note: Phase 1 + Phase 2 can progress in parallel with Phase 3 once Supabase is ready; Phases 7 and 8 can be developed independently after Phase 5.)*

---

## Phase-by-Phase Plan

### Phase 0: Project Discovery, PS-01 Analysis & Architecture Planning *(Current)*
- **Objective:** Analyse PS-01, inspect environment, design full architecture, DB, auth, AI, UX, and roadmap.
- **Deliverables:** 11 architecture & planning documents in `docs/`.
- **Acceptance Criteria:** Owner reviews and explicitly approves Phase 0 deliverables and project directory.
- **Required User Input:** Directory confirmation, stack approval, ambiguity decisions.

### Phase 1: Brand Identity, Design System & UI Foundation
- **Objective:** Initialize Next.js + TypeScript + Tailwind + shadcn/ui + Civora design tokens and shared layout shells.
- **Tasks:** Scaffold Next.js App Router, configure `Inter`/`Manrope`, CSS variables (`#145C45`, `#2F9E72`, `#EAF3FF`, `#F8FAF8`, `#17231F`), base components, loading/empty/error states.
- **Dependencies:** Phase 0 approval.
- **Testing:** Component render smoke tests & responsive layout check.

### Phase 2: Public Website
- **Objective:** Build `(public)` routes (`/`, `/about`, `/features`, `/how-it-works`, `/campus-directory`, `/contact`).
- **Dependencies:** Phase 1.
- **Deliverables:** Responsive marketing pages, contact form validation, public directory shell.
- **Testing:** Playwright navigation, accessibility contrast, mobile responsiveness.

### Phase 3: Database & Backend Foundation
- **Objective:** Provision Supabase PostgreSQL schema, `btree_gist` booking exclusion, RLS policies, private storage buckets, and typed service layer.
- **Dependencies:** Phase 0; Supabase project credentials.
- **Deliverables:** Versioned SQL migrations, RLS policy suite, `@supabase/ssr` client helpers, Zod base schemas.
- **Required User Input:** Supabase project URL & keys in `.env.local`.
- **Testing:** Migration verification + RLS isolation tests.

### Phase 4: Authentication & User Management
- **Objective:** Implement `/login`, `/register`, `/verify-email` (OTP), `/forgot-password`, `/reset-password`, `/accept-invite`, and `/admin/users`.
- **Dependencies:** Phase 1, Phase 3.
- **Deliverables:** End-to-end auth, role-based middleware/server guards, admin user approval & invitation flows.
- **Required User Input:** SMTP / Supabase Auth email settings confirmation.
- **Testing:** Auth flow E2E + unauthorized role/route `403` tests.

### Phase 5: Infrastructure Management
- **Objective:** Build Campus, Building, Floor, Room, and Facility CRUD (`/admin/campus`, `/admin/departments`) + Leaflet/OpenStreetMap interactive campus map + workspace directories.
- **Dependencies:** Phase 4.
- **Testing:** Hierarchy CRUD unit tests + map marker rendering E2E.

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
- **Objective:** Complete Vitest + Playwright suite, security/RLS audit, performance tuning, final documentation, and Vercel production deployment.
- **Dependencies:** Phase 11.
- **Required User Input:** Vercel account/project setup & custom domain (optional).
- **Testing:** Full CI test pass, security checklist, production smoke test.
