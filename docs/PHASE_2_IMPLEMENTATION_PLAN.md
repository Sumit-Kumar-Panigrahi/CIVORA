# Civora — Phase 2: Implementation Plan

---

## 1. Execution Sequence

Phase 2 will be implemented in **6 structured milestones**, keeping every change scoped to `(public)` routes, `src/components/public/`, `src/lib/public-demo-data.ts`, and additive `PublicShell` enhancements.

### Step 1: Route Group & Shell Foundation
- Create `src/app/(public)/layout.tsx` wrapping children in `PublicShell`.
- Upgrade `PublicShell` (`src/components/shared/public-shell.tsx`) with active-route highlighting (`usePathname()`), skip-to-content link, and the 4-column institutional footer.
- Relocate the Phase 1 component showcase to `src/app/design-system/page.tsx` (or remove `/` conflict) so `src/app/(public)/page.tsx` owns `/`.
- Create `src/lib/public-demo-data.ts` with typed synthetic Demo Campus facilities and PS-01 traceable feature definitions.

### Step 2: Home Page (`/`) Composition
- Build `src/components/public/` sections: `section-container.tsx`, `hero-section.tsx`, `product-preview-showcase.tsx`, `infrastructure-section.tsx`, `ai-intelligence-section.tsx`, `role-workflow-tabs.tsx`, `lifecycle-stepper.tsx`, `benefits-grid.tsx`, `cta-banner.tsx`.
- Assemble `src/app/(public)/page.tsx` with per-page `Metadata` and all 11 planned sections.

### Step 3: Core Narrative Pages (`/about`, `/features`, `/how-it-works`)
- Build `src/app/(public)/about/page.tsx` (vision, institutional challenge, PS-01 scope boundaries, architectural principles).
- Build `src/app/(public)/features/page.tsx` (6 operational domains + 7 AI capabilities with phase/preview badges).
- Build `src/app/(public)/how-it-works/page.tsx` (4 end-to-end workflows: Complaints, Bookings, Assets, Governance).

### Step 4: Public Campus Directory (`/campus-directory`)
- Build `campus-zone-map.tsx` (accessible SVG zone map) and `directory-explorer.tsx` (search, filters, `StatusBadge`, facility detail `Dialog`, `EmptyState`).
- Assemble `src/app/(public)/campus-directory/page.tsx` with the `#EAF3FF` public-visibility privacy banner.

### Step 5: Contact Page & Technical SEO (`/contact`, `sitemap.ts`, `robots.ts`)
- Build `contact-enquiry-form.tsx` with client-side validation and explicit Phase 2 demonstration feedback.
- Assemble `src/app/(public)/contact/page.tsx`.
- Add `src/app/sitemap.ts` and `src/app/robots.ts`.

### Step 6: Verification, Testing & Git Workflow
- Expand Vitest + React Testing Library tests in `src/__tests__/public-website.test.tsx`.
- Verify all quality gates (`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`) and responsive layouts (`375px`, `768px`, `1280px`).

---

## 2. Testing Plan

| Check Type | Tool / Method | Coverage |
| :--- | :--- | :--- |
| **Type Safety** | `pnpm typecheck` (`tsc --noEmit`) | All new components, props, and demo data types. |
| **Linting** | `pnpm lint` (`eslint`) | Next.js App Router rules, accessibility lint rules, unused imports. |
| **Unit & Component Tests** | `pnpm test` (`vitest run`) | 1. Phase 1 `design-system.test.tsx` continues passing.<br>2. Home page renders hero, preview tabs, and 4-role workflow switcher.<br>3. `/campus-directory` filters by search/type/building, opens facility `Dialog`, and renders `EmptyState` on no match.<br>4. `/contact` validates required fields/email and displays the demonstration confirmation state.<br>5. `PublicShell` highlights active route and toggles mobile menu. |
| **Production Build** | `pnpm build` | Verifies static/SSR rendering of all 6 `(public)` routes with zero build warnings/errors. |
| **Manual / Responsive Audit** | Browser inspection | Mobile (`375px`), Tablet (`768px`), Desktop (`1280px`), keyboard-only tabbing, and contrast check. |

---

## 3. Git Commit & Push Strategy

1. Keep commits atomic and descriptive on `main` (e.g., `feat(public): upgrade PublicShell and add (public) route group`, `feat(public): implement Civora homepage`, `feat(public): add about, features, and how-it-works pages`, `feat(public): add public campus directory and contact page`, `test(public): add Phase 2 component and interaction tests`).
2. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` before committing/pushing.
3. Push to `origin/main` only after all checks pass and owner reviews if desired.
