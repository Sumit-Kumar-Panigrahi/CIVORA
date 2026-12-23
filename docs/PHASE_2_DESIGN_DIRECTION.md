# Civora — Phase 2: Visual & Interaction Design Direction

---

## 1. Visual Aesthetic: Calm Civic-Tech & Institutional SaaS

Civora's visual language draws from **modern civic architecture and high-clarity operational consoles**. It avoids dark-mode neon tropes, heavy glassmorphism, excessive gradients, and generic marketing templates.

### Approved Color System (Locked from Phase 1)
| Role | Hex | Application in Phase 2 |
| :--- | :--- | :--- |
| **Forest Green (Primary)** | `#145C45` | Primary CTA buttons, active nav indicators, icon containers, key section accents. |
| **Emerald Green (Secondary)** | `#2F9E72` | Positive status badges, secondary highlights, subtle progress/workflow connectors. |
| **Soft Blue (Accent)** | `#EAF3FF` | AI intelligence callouts, public-directory privacy notice, info banners. |
| **Off-White Sage (Canvas)** | `#F8FAF8` | Alternating page sections and main viewport canvas. |
| **Pure White (Surface)** | `#FFFFFF` | Elevated cards, product preview frames, navigation header, footer. |
| **Deep Charcoal (Text)** | `#17231F` | Headings and primary body copy (WCAG AAA contrast). |
| **Muted Slate-Green** | `#52635D` | Subheadings, metadata, helper text, secondary nav links. |
| **Structural Border** | `#DCE5E0` | Crisp `1px` card, table, and section dividers. |

### Typography Rules (Locked from Phase 1)
- **Display & Headings (`Manrope`):**
  - Hero `h1`: `text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12]`
  - Section `h2`: `text-2xl sm:text-3xl font-bold tracking-tight`
  - Card/Feature `h3`: `text-lg font-semibold`
- **Body & UI (`Inter`):**
  - Body lead: `text-base sm:text-lg leading-relaxed text-[#52635D]`
  - Standard copy: `text-sm sm:text-base leading-relaxed`
  - Metrics, capacities, and step numbers: `tabular-nums`

---

## 2. Page-by-Page Visual Direction

| Page | Layout Rhythm & Visual Signature |
| :--- | :--- |
| **`/` (Home)** | Alternating `#F8FAF8` and `#FFFFFF` full-bleed bands with generous `py-16 lg:py-24` spacing. Asymmetric Hero (editorial copy left, architectural product preview frame right) → Tabbed product preview → Bento-style infrastructure + AI split → 4-role interactive workspace switcher → Horizontal 4-step lifecycle → Stakeholder benefits → Analytics & Audit trust band → Forest-green (`#145C45`) institutional CTA banner. |
| **`/about`** | Editorial two-column narrative layout with a sticky left summary rail on desktop, clean principle cards on `#FFFFFF`, and a structured PS-01 scope boundary comparison table (In Scope vs. Explicitly Excluded). |
| **`/features`** | Filterable/jump-linked capability catalogue organized by domain. Each domain features a left specification column and a right illustrative UI snippet card, with clear `Demo Preview` / `Planned Phase` badges. |
| **`/how-it-works`** | Vertical connected timeline (`01`–`04`) with numbered `#145C45` nodes, role-actor pills (`Student`, `AI Triage`, `Admin`, `Maintenance`), and side-by-side workflow cards for Booking, Assets, and Governance. |
| **`/campus-directory`** | Functional utility layout: `#EAF3FF` privacy scope notice at top, unified search/filter toolbar, 7/5 split grid on desktop pairing searchable facility cards with an interactive SVG Campus Zone Map preview, and modal detail view (`Dialog`). |
| **`/contact`** | Calm 7/5 split layout: clean white form card on the left with generous input spacing and clear demonstration banner; institutional contact & onboarding expectations card on the right. |

---

## 3. Image, Illustration & Visual Asset Strategy

To avoid generic stock clichés, copyright risks, and fabricated screenshots:
1. **Bespoke Product UI Compositions (Primary Visuals):** Built directly with Civora's own React + Tailwind + `StatusBadge` + `StatCard` primitives inside crisp browser/console frames. They stay sharp at every DPI, adapt to dark/light contrast, and accurately reflect Civora's real UI.
2. **Architectural SVG Diagrams:** Custom, lightweight inline SVGs (campus hierarchy tree, SVG campus zone map with interactive building pins, workflow connectors) styled strictly in `#145C45`, `#2F9E72`, `#EAF3FF`, and `#DCE5E0`.
3. **Optional Campus Photography:** If the owner provides approved/licensed campus photographs, they will be placed in `public/images/` and rendered via `next/image` with `aspect-[16/10]` containers and subtle `1px` `#DCE5E0` borders. Until then, no unverified external images will be used.

---

## 4. Motion & Interaction Plan

- **Restraint:** Subtle, purposeful transitions (`150ms–200ms ease-out`) matching `UI_UX_DESIGN_SYSTEM.md`.
- **Interactive Micro-interactions:**
  - Tab switching (`RoleWorkflowTabs`, `ProductPreviewShowcase`) with clean state transitions.
  - Directory filtering and synchronized SVG map pin selection with focus ring feedback.
  - Subtle card border/shadow lift on hover (`hover:border-[#145C45]/40 hover:shadow-sm`).
- **Reduced Motion:** All transitions respect the existing `@media (prefers-reduced-motion: reduce)` rule in `src/app/globals.css`. No parallax scrolling, bounce loops, or heavy scroll-jacking.

---

## 5. Responsive & Accessibility Requirements

- **Breakpoints:** Tested at Mobile (`375px`), Tablet (`768px`), and Desktop (`1280px+`).
- **Contrast:** Minimum `4.5:1` for normal text, `3:1` for large text/UI icons (`#17231F` on `#F8FAF8`/`#FFFFFF` exceeds `14:1`).
- **Keyboard & Screen Readers:**
  - Skip-to-content link at the top of `PublicShell`.
  - Visible `#145C45` focus rings on all links, buttons, tabs, map pins, and form controls.
  - Proper `aria-current="page"` on active nav items, `aria-pressed` / `aria-selected` on interactive tabs/filters, and `aria-live="polite"` on directory result counts and form submission feedback.
- **Touch Targets:** Minimum `44×44px` interactive targets on mobile navigation and filter controls.
