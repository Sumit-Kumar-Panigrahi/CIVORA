# Civora — Phase 2: Sitemap, Navigation & Content Plan

---

## 1. Sitemap & Navigation Architecture

### 1.1 Route Map
```text
(public) Route Group — wrapped by PublicShell
├── /                   Home (Flagship product story & interactive previews)
├── /about              About Civora (Vision, PS-01 alignment, governance principles)
├── /features           Features (6 core domains + 7 AI capabilities)
├── /how-it-works       How It Works (End-to-end operational lifecycles)
├── /campus-directory   Campus Directory (Public-safe Demo Campus explorer)
└── /contact            Contact (Institutional enquiry form & channels)
```

### 1.2 Header Navigation (`PublicShell`)
- **Left:** `CivoraLogo` linking to `/`
- **Center (`aria-label="Primary navigation"`):** `Home`, `About`, `Features`, `How It Works`, `Campus Directory`, `Contact` (with active-route indicator)
- **Right:** `Login` (`/login`) and `Get Started` (`/register`)
- **Mobile (`< 768px`):** Accessible drawer toggle with Escape-key dismissal

### 1.3 Footer Navigation (Upgraded Institutional Footer)
- **Brand Column:** `CivoraLogo` (`showTagline`), mission statement (*"A smarter way to manage, maintain and optimise your campus."*), and software-only PS-01 scope note.
- **Platform Column:** `Features`, `How It Works`, `Campus Directory`
- **Institution Column:** `About Civora`, `Governance & Privacy`, `Contact`
- **Access Column:** `Sign In`, `Request Demo Access`

---

## 2. Page-by-Page Structure & Content Direction

### Page 1: `/` — Home

1. **Hero Section**
   - **Eyebrow Badge:** `Intelligent Campus Operations Platform`
   - **Headline (`h1`):** `A smarter way to manage, maintain and optimise your campus.`
   - **Supporting Copy:** `Civora unifies campus infrastructure directories, issue reporting, maintenance workflows, asset tracking, and space utilisation in one role-based operational platform—backed by practical, human-in-the-loop AI.`
   - **Primary CTA:** `Explore Campus Directory` (`/campus-directory`)
   - **Secondary CTA:** `See How Civora Works` (`/how-it-works`)
   - **Scope Trust Strip:** `4 Role Workspaces` · `Multi-Campus Hierarchy` · `7 AI Operational Capabilities` · `100% Software-Based`

2. **Product Preview Composition (Interactive Illustrative Showcase)**
   - **Label:** `Illustrative Operations Preview — Civora University (Demo Campus)`
   - **Visual:** A composed multi-panel operational preview featuring switchable tabs (`Operations Overview`, `Complaint Triage`, `Space Utilisation`) showing realistic synthetic Demo Campus records (e.g., *Academic Block A — Lecture Hall 102*, `StatusBadge` states, AI classification tag, and SLA status) without any fake institutional claims.

3. **Campus Infrastructure Management**
   - **Headline (`h2`):** `Every building, room, and facility—structured in one living directory.`
   - **Copy:** `Model your entire physical footprint from Institution and Campus down to Building, Floor, Room, and Facility. Track capacity, availability, and condition status in one place.`
   - **Visual:** Interactive hierarchy diagram (`Institution → Campus → Building → Floor → Room → Facility`) paired with a public-safe facility card preview.

4. **AI-Powered Complaint & Maintenance Intelligence**
   - **Headline (`h2`):** `From issue report to resolved work order—without manual triage bottlenecks.`
   - **Copy:** `Students and faculty submit issues with photos and exact location context. Server-side AI classifies the category, recommends priority, and routes work orders to the right maintenance team—while administrators retain final authority.`
   - **Highlights:** `Automated Classification` · `Priority Recommendation` · `Workload-Aware Routing` · `Multimodal Photo Analysis` · `Zero-Blocking Fallback`

5. **Smart Asset & Facility Utilisation**
   - **Headline (`h2`):** `Know what equipment you own, where it lives, and how spaces are used.`
   - **Copy:** `Maintain a complete digital registry of classroom, laboratory, and IT assets with allocation and service history. Pair conflict-free facility booking with utilisation intelligence to spot underused or overloaded rooms.`

6. **Role-Based Campus Workflows (Interactive 4-Role Tabs)**
   - **Headline (`h2`):** `One platform, tailored to every campus role.`
   - **Tabs:**
     - **Student:** Report hostel/classroom issues with photos, track resolution timelines, browse public campus directory, book eligible shared spaces.
     - **Faculty:** Report lab/academic faults, request and book classrooms or seminar halls, inspect department asset allocations.
     - **Maintenance:** View prioritised work orders on mobile or desktop, log repair progress and completion photos, inspect asset service history, record inspections.
     - **Administrator:** Manage multi-campus hierarchy, approve users, triage complaints, oversee assets and bookings, review AI insights, audit logs, and reports.

7. **How Civora Works (4-Step Lifecycle)**
   - **Headline (`h2`):** `Built around complete, accountable operational loops.`
   - **Steps:** `01 Report & Locate` → `02 AI Triage & Assign` → `03 Execute & Verify` → `04 Analyse & Prevent`

8. **Platform Benefits by Stakeholder**
   - **Headline (`h2`):** `Designed for measurable clarity across campus teams.`
   - Concise 4-column editorial grid summarising outcomes for Students, Faculty, Maintenance Teams, and Administrators—without fabricated percentages.

9. **Analytics & Operational Intelligence**
   - **Headline (`h2`):** `Decisions grounded in real records, never guesswork.`
   - **Copy:** `Every metric, SLA duration, utilisation rate, and recurring issue alert is computed directly from persisted operational records—paired with immutable audit logs and exportable reports.`

10. **Institutional Adoption / Enquiry CTA**
    - **Headline (`h2`):** `Ready to bring structured campus operations to your institution?`
    - **CTAs:** `Request Institutional Briefing` (`/contact`) and `Browse Demo Directory` (`/campus-directory`).

---

### Page 2: `/about` — About Civora
- **Hero (`PageHeader` + editorial intro):** *Purpose-built software for modern campus operations.*
- **Section 1 — The Institutional Challenge:** Fragmented paper logs, delayed issue triage, blind spots in asset service history, and uncoordinated room bookings.
- **Section 2 — The Civora Approach:** Multi-tenant, role-scoped modular architecture uniting 6 operational domains.
- **Section 3 — Alignment with PS-01 & Scope Discipline:** Software-only architecture (no physical IoT sensors, no water/electricity metering), strict privacy boundaries, and human-in-the-loop AI.
- **Section 4 — Architectural Principles:** Defense-in-depth RBAC & RLS, zero-blocking AI resilience, immutable auditability, and WCAG-accessible design.

---

### Page 3: `/features` — Complete Platform Capabilities
- **Hero:** *Six integrated operational domains. Seven practical AI capabilities.*
- **Domain Sections (with clear `Demo Preview` vs `Platform Capability — Phases 5–10` indicators):**
  1. **Infrastructure & Campus Directory** (`INF-01` to `INF-04`)
  2. **Complaint & Maintenance Lifecycle** (`CMP-01` to `CMP-06`)
  3. **Institutional Asset Management** (`AST-01`, `AST-02`)
  4. **Facility Booking & Space Utilisation** (`UTL-01` to `UTL-03`)
  5. **Role-Based Governance, Notifications & Audit Logs** (`USR-01` to `USR-04`)
  6. **AI Operational Intelligence** (`AI-01` to `AI-07`: Classification, Priority, Routing, Recurring Issue Detection, Predictive Maintenance, Utilisation Intelligence, Permission-Aware Operations Assistant)

---

### Page 4: `/how-it-works` — Platform Workflows & Operating Model
- **Hero:** *Structured workflows from first report to institutional insight.*
- **Workflow 1 — Issue Intake to Verified Resolution:** Reporter submits with photo & location → AI suggests category/priority/assignee → Admin triages/assigns → Maintenance logs progress & completion → Reporter notified + SLA recorded.
- **Workflow 2 — Conflict-Free Facility Booking:** Student/Faculty checks availability → Database-level overlap prevention → Approval workflow (where required) → Utilisation analytics.
- **Workflow 3 — Asset & Inspection Lifecycle:** Registration → Department/Room allocation → Fault linkage → Service history & preventive inspection alert.
- **Workflow 4 — Onboarding & Permission Governance:** Institutional registration/invite → Email OTP verification → Admin approval → Strict role workspace isolation.

---

### Page 5: `/campus-directory` — Public Campus Directory
- **Hero:** *Public Campus Directory — Civora University (Demo Campus).*
- **Privacy Notice Banner (`#EAF3FF`):** Explains that only `Civora University — Demo Campus` and explicitly opted-in public facilities (`is_public = true`) are shown; private hostels, restricted labs, and personal records are never exposed.
- **Interactive Controls:** Search input (by name, code, or building), Building filter, Facility Type filter (`Classroom`, `Laboratory`, `Library`, `Seminar Hall`, `Auditorium`), Availability filter (`Available`, `In Use`, `Maintenance`).
- **Two-Column Explorer:**
  - **Left/Main:** Filterable facility cards/table with `StatusBadge`, capacity, building/floor/room location, and "View Details" `Dialog`.
  - **Right:** Interactive SVG Campus Zone Map Preview with clickable building pins synchronized with the active filter.
- **Empty State:** Uses `EmptyState` when search/filters match zero facilities, with a one-click "Reset Filters" action.

---

### Page 6: `/contact` — Institutional Enquiries & Contact
- **Hero:** *Connect with the Civora team.*
- **Two-Column Layout:**
  - **Left — Institutional Enquiry Form:** Name, Institutional Email, Institution / University Name, Role (`Administrator`, `Faculty`, `Operations / IT`, `Other`), Enquiry Type (`Institutional Demo`, `Deployment Inquiry`, `Technical Question`), Message. Validated client-side with clear field errors and an honest demonstration confirmation banner (*"Phase 2 Demonstration: Your enquiry was validated locally. Backend email dispatch will be connected in a later phase."*).
  - **Right — Contact & Support Info Card:** Placeholder institutional contact details (clearly marked pending owner confirmation), Demo Campus link, and expected onboarding workflow overview.

---

## 3. SEO & Metadata Strategy

- **Root Layout (`src/app/layout.tsx`):** Default title template `%s | Civora`, OpenGraph defaults, `lang="en"`.
- **Per-Page `metadata` Exports:** Unique `title` and `description` on all 6 `(public)` pages.
- **Technical SEO:** Add `src/app/sitemap.ts` (listing the 6 public routes) and `src/app/robots.ts` (allowing public routes, disallowing `/admin`, `/student`, `/faculty`, `/maintenance`, `/api`).
- **Semantic Structure:** Single `<h1>` per page, logical `<h2>`/`<h3>` hierarchy, descriptive link text, and accessible `aria-label`s.
