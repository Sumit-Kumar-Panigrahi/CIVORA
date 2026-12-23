# Civora — Phase 2: Public Website Strategy

**Product:** Civora — Intelligent Campus Operations Platform  
**Tagline:** *A smarter way to manage, maintain and optimise your campus.*  
**Phase:** Phase 2 (Public Website Strategy, Design & Implementation Planning)  
**Status:** Proposed Plan (Awaiting Owner Approval)

---

## 1. Strategic Objective

The Phase 2 public website establishes Civora's external institutional presence. Rather than a generic SaaS template or student project showcase, the public website must present Civora as an authoritative, enterprise-grade **Intelligent Campus Operations Platform** purpose-built for universities, colleges, and multi-campus educational institutions.

Every page and visual element should communicate:
- **Institutional Trust:** Calm, structured civic-tech aesthetic with transparent governance and role-based accountability.
- **Operational Clarity:** Clear articulation of how Civora unifies fragmented campus workflows—infrastructure, issue reporting, maintenance, assets, and facility utilisation.
- **Practical Intelligence:** Honest, grounded explanation of Civora's 7 human-in-the-loop AI capabilities without hype, fabricated metrics, or unverified claims.

---

## 2. Target Audience & Value Framing

| Audience Segment | Primary Concerns | How the Public Website Addresses Them |
| :--- | :--- | :--- |
| **University & Campus Administrators** | Fragmented tools, SLA visibility, auditability, multi-campus governance, space utilisation. | Unified operations overview, role-based access control, audit trail transparency, and institutional enquiry flow. |
| **Operations & Maintenance Heads** | Triage bottlenecks, unprioritised tickets, asset service history gaps, mobile field usability. | Structured intake-to-resolution lifecycle, AI priority/routing assistance, and asset maintenance tracking. |
| **Faculty & Academic Coordinators** | Classroom/lab readiness, equipment availability, conflict-free seminar hall booking. | Centralised resource directory, conflict-free booking workflows, and department asset visibility. |
| **Students** | Frictionless issue reporting (hostel/classroom), status visibility, eligible shared space booking. | Guided reporting flow with photo & location context, real-time status tracking, and public-safe campus directory. |

---

## 3. Product Accuracy & PS-01 Compliance Policy

Every claim on the public website must trace directly to **PS-01** and the approved Phase 0 documentation (`PRODUCT_OVERVIEW.md`, `PS01_REQUIREMENT_TRACEABILITY.md`, `AI_ARCHITECTURE.md`).

### 3.1 Strict Truthfulness & Phase Distinction
Because Phase 2 builds the frontend public experience ahead of backend integration (Phases 3–10), the website must **never** present planned backend capabilities as live operational institutional data:

| Capability Category | Phase 2 Public Website Treatment | Label / Framing |
| :--- | :--- | :--- |
| **Public Editorial & Navigation** | Fully functional Next.js App Router pages (`/`, `/about`, `/features`, `/how-it-works`). | Live public website. |
| **Interactive Product Previews** | Rich, interactive UI compositions on `/` and `/features` using synthetic `Civora University — Demo Campus` data. | Explicitly badged as *"Illustrative Preview — Demo Campus"*. |
| **Public Campus Directory (`/campus-directory`)** | Interactive, searchable/filterable directory of public-safe facilities for `Civora University — Demo Campus` (`is_public = true`). | Explicitly labelled *"Civora University — Demo Campus (Public Preview)"*; excludes private hostels, restricted labs, and personal records. |
| **Institutional Contact (`/contact`)** | Validated frontend enquiry form with clear demonstration notice (or `mailto:` fallback) until backend submission is wired. | Clearly states *"Demonstration Mode: Form validated locally; no automated email dispatched yet."* |
| **Auth, Live DB, Bookings, AI Pipeline** | Described accurately as core platform capabilities and linked to `/login` and `/register` entry points (or clearly marked as scheduled in subsequent phases). | Never claims live institutional persistence or real-time Gemini inference on public marketing pages. |

### 3.2 Explicit Scope Exclusions (PS-01 Guidelines)
- **No Physical Sensors / IoT:** Civora is a 100% software-based operational platform. Public copy will never imply IoT hardware, smart meters, or physical sensor networks.
- **No Utility Telemetry:** Water and electricity consumption monitoring are explicitly excluded from all copy, previews, and charts.
- **No Fabricated Proof:** Zero fake testimonials, invented university partner logos, made-up percentage savings (e.g., *"47% faster"*), or unverified performance claims.

---

## 4. Route Review Against Phase 0 `ROUTE_STRUCTURE.md`

The Phase 0 `ROUTE_STRUCTURE.md` specifies six `(public)` routes:
1. `/` — Home
2. `/about` — About
3. `/features` — Features
4. `/how-it-works` — How It Works
5. `/campus-directory` — Campus Directory
6. `/contact` — Contact

### Route Assessment & Gaps
- **Core Public Routes:** All 6 routes align 1:1 with `ROUTE_STRUCTURE.md` and `PublicShell` navigation. No additional marketing pages (e.g., `/pricing`, `/blog`, `/case-studies`) should be added, as Civora is an institutional platform without public SaaS pricing tiers or customer case studies yet.
- **Auth Entry Links (`/login`, `/register`):** `PublicShell` already includes `Login` (`/login`) and `Get Started` (`/register`) buttons. Since `(auth)` routes are scheduled for **Phase 4**, Phase 2 must decide how those links behave in the interim (e.g., lightweight placeholder/coming-soon notice or pointing to `/contact` until Phase 4) so users never hit an unstyled 404.
- **Legal/Policy Anchors:** Footer links for Privacy & Data Governance can either be anchored to `/about#governance` or deferred to Phase 4/12 rather than adding unnecessary standalone legal pages in Phase 2.

---

## 5. Technical Boundaries & Phase 1 Reuse

- **Framework:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4.
- **Phase 1 Preservation:** Reuse `PublicShell`, `CivoraLogo`, `PageHeader`, `StatCard`, `StatusBadge`, `EmptyState`, and all `src/components/ui/*` primitives (`Button`, `Card`, `Badge`, `Tabs`, `Input`, `Label`, `Select`, `Textarea`, `Dialog`, `Table`, `Tooltip`).
- **No Backend/Packages:** No Supabase client, no database queries, no authentication logic, no Gemini API calls, and no new npm packages in Phase 2.
- **Map Strategy in Phase 2:** Full Leaflet + OpenStreetMap integration is scheduled for Phase 5. In Phase 2 (`/campus-directory`), we can deliver a crisp, interactive **SVG Campus Zone Map Preview** (keyboard-accessible building pins synchronized with the filterable facility list) without adding external map dependencies prematurely.

---

## 6. Dependencies & Risks

| Risk / Dependency | Impact | Mitigation |
| :--- | :--- | :--- |
| **Phase 1 `/` Preview Page** | `src/app/page.tsx` currently renders the Phase 1 Design System Preview. | Move/preserve the design system preview or replace `/` cleanly within `src/app/(public)/page.tsx` without breaking `design-system.test.tsx`. |
| **Unimplemented `/login` & `/register`** | Clicking `Login` or `Get Started` in `PublicShell` would 404 until Phase 4. | Confirm with owner: route to a clean Phase 4 status notice or `/contact` temporarily. |
| **Imagery / Campus Photography** | Using unverified stock or copyrighted university photos violates guidelines. | Use bespoke architectural UI/SVG compositions by default, or owner-provided/approved campus photography. |
| **Contact Form Expectations** | Visitors might assume `/contact` sends an email to an admin. | Display an explicit, honest demonstration banner and validation feedback without faking delivery. |
