# Civora — Phase 2: Acceptance Criteria

Phase 2 is complete only when every criterion below is verified and passing.

---

## 1. Visual & Brand Fidelity
- [ ] All 6 public pages (`/`, `/about`, `/features`, `/how-it-works`, `/campus-directory`, `/contact`) use the locked Civora palette (`#145C45`, `#2F9E72`, `#EAF3FF`, `#F8FAF8`, `#FFFFFF`, `#17231F`, `#52635D`, `#DCE5E0`).
- [ ] `Manrope` is applied to headings/display text and `Inter` (with `tabular-nums` on metrics/IDs) to body/UI controls.
- [ ] Design feels like an original institutional SaaS product—no excessive gradients, glassmorphism, or generic card-stacking.

## 2. Product Accuracy & PS-01 Compliance
- [ ] Every feature claim traces directly to `PS01_REQUIREMENT_TRACEABILITY.md` and `PRODUCT_OVERVIEW.md`.
- [ ] Illustrative previews and Demo Campus data are explicitly labelled as demonstrations, not live institutional data.
- [ ] Zero fabricated statistics, fake testimonials, or invented university partner logos appear anywhere.
- [ ] Zero references to physical IoT sensors, hardware prototypes, or water/electricity consumption monitoring.
- [ ] `/campus-directory` exposes only public-safe `Civora University — Demo Campus` facilities and includes a clear privacy boundary notice.

## 3. Technical & Architectural Boundaries
- [ ] Built strictly with Next.js App Router, TypeScript, Tailwind CSS, and Phase 1 `src/components/ui/*` + `src/components/shared/*` primitives.
- [ ] Zero Supabase, database, authentication, or Gemini API calls introduced in Phase 2.
- [ ] Zero new npm packages installed.
- [ ] `/contact` form validates inputs cleanly and honestly communicates that submission is a frontend demonstration.

## 4. Responsiveness, Accessibility & SEO
- [ ] All 6 pages render cleanly without horizontal overflow at `375px` (mobile), `768px` (tablet), and `1280px+` (desktop).
- [ ] Keyboard navigation works across header nav, mobile drawer, interactive tabs, directory filters, SVG map pins, modal dialogs, and contact form with visible `#145C45` focus rings.
- [ ] `prefers-reduced-motion` is respected across all transitions.
- [ ] Every `(public)` route exports unique `Metadata` (`title` and `description`), and `sitemap.ts` + `robots.ts` are configured.

## 5. Automated Verification Gates
- [ ] `pnpm typecheck` passes with 0 errors.
- [ ] `pnpm lint` passes with 0 errors.
- [ ] `pnpm test` passes all Phase 1 and Phase 2 tests.
- [ ] `pnpm build` completes cleanly for all routes.
