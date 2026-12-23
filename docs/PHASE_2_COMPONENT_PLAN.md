# Civora — Phase 2: Component & Architecture Plan

---

## 1. Existing Phase 1 Assets to Reuse Directly

Phase 2 will **not** rebuild any Phase 1 primitives. All existing components in `D:\CIVORA\src\components\` remain intact and are reused:

| Component | Path | Phase 2 Usage |
| :--- | :--- | :--- |
| `PublicShell` | `src/components/shared/public-shell.tsx` | Layout wrapper for `src/app/(public)/layout.tsx` (with additive active-nav & footer upgrade). |
| `CivoraLogo` | `src/components/shared/civora-logo.tsx` | Header, footer, and brand anchors. |
| `PageHeader` | `src/components/shared/page-header.tsx` | Top header for `/about`, `/features`, `/how-it-works`, `/campus-directory`, `/contact`. |
| `StatCard` | `src/components/shared/stat-card.tsx` | Illustrative preview panels & directory summary counts. |
| `StatusBadge` | `src/components/shared/status-badge.tsx` | Facility availability, complaint lifecycle states, and AI triage previews. |
| `EmptyState` | `src/components/shared/empty-state.tsx` | Zero-results state in `/campus-directory` search/filtering. |
| `ui/*` Primitives | `src/components/ui/*` | `Button`, `Card`, `Badge`, `Tabs`, `Input`, `Label`, `Select`, `Textarea`, `Dialog`, `Table`, `Tooltip`, `Separator`. |

### Planned Additive Enhancement to `PublicShell`
- Add `usePathname()` active link styling (`aria-current="page"`, `#145C45` underline/pill) while preserving `aria-label="Primary navigation"` so existing `design-system.test.tsx` assertions continue passing untouched.
- Add a skip-to-main-content link (`#main-content`) for keyboard accessibility.
- Expand the `<footer>` from a single row to a clean 4-column institutional footer while keeping `CivoraLogo` and the tagline.

---

## 2. Route Structure Reorganization

```text
src/app/
├── (public)/
│   ├── layout.tsx                  # Wraps children in <PublicShell>
│   ├── page.tsx                    # / — Home
│   ├── about/page.tsx              # /about
│   ├── features/page.tsx           # /features
│   ├── how-it-works/page.tsx       # /how-it-works
│   ├── campus-directory/page.tsx   # /campus-directory
│   └── contact/page.tsx            # /contact
├── design-system/page.tsx          # Optional: relocate Phase 1 showcase here (or keep test coverage)
├── sitemap.ts                      # Dynamic XML sitemap for (public) routes
└── robots.ts                       # Search engine crawl rules
```

---

## 3. New Phase 2 Components (`src/components/public/`)

| Component | Type | Responsibility |
| :--- | :--- | :--- |
| `section-container.tsx` | Server | Consistent max-width (`max-w-7xl`), vertical rhythm (`py-16 lg:py-24`), and alternating surface backgrounds (`canvas` vs `surface`). |
| `hero-section.tsx` | Server | Home hero with `h1`, supporting description, primary/secondary CTAs, scope trust strip, and architectural hero frame. |
| `product-preview-showcase.tsx` | Client | Interactive 3-tab operational preview (`Operations`, `AI Complaint Triage`, `Space Utilisation`) using synthetic Demo Campus data with explicit preview label. |
| `infrastructure-section.tsx` | Server | Visualises the `Institution → Campus → Building → Floor → Room → Facility` hierarchy. |
| `ai-intelligence-section.tsx` | Server | Highlights Civora's 7 human-in-the-loop AI capabilities with `#EAF3FF` insight callouts and fallback guarantee. |
| `role-workflow-tabs.tsx` | Client | Interactive 4-role switcher (`Student`, `Faculty`, `Maintenance`, `Administrator`) showing tailored tasks and workspace routes. |
| `lifecycle-stepper.tsx` | Server | 4-stage operational loop (`Report → Triage → Execute → Prevent`) reused across `/` and `/how-it-works`. |
| `benefits-grid.tsx` | Server | Stakeholder value grid across the 4 campus roles without fabricated metrics. |
| `cta-banner.tsx` | Server | Reusable `#145C45` institutional adoption banner with configurable headline and CTA links. |
| `directory-explorer.tsx` | Client | Search, building/type/availability filters, facility grid, `Dialog` detail modal, `EmptyState`, and synchronized `campus-zone-map.tsx`. |
| `campus-zone-map.tsx` | Client | Accessible inline SVG Campus Zone Map for `Civora University — Demo Campus` with clickable/keyboard-focusable building pins. |
| `contact-enquiry-form.tsx` | Client | Validated institutional enquiry form with accessible error messages and explicit Phase 2 demonstration notice. |

---

## 4. Illustrative Data Module (`src/lib/public-demo-data.ts`)

A single typed, read-only module supplying clearly labelled synthetic data for:
- `DEMO_CAMPUS_FACILITIES`: 8–10 public-safe facilities for `Civora University — Demo Campus` (e.g., *Central Library — Main Reading Hall*, *Academic Block A — Lecture Hall 101*, *Engineering Annex — Computing Lab 2*, *Auditorium Complex — Main Seminar Hall*), each with `building`, `floor`, `room`, `type`, `capacity`, `availabilityStatus`, `conditionStatus`, `studentBookable`, and SVG map coordinates.
- `FEATURE_DOMAINS` & `AI_CAPABILITIES`: Structured arrays traceable to `PS01_REQUIREMENT_TRACEABILITY.md` with phase availability tags.
- `ROLE_WORKFLOWS`: Structured role capabilities for Student, Faculty, Maintenance, and Administrator.
