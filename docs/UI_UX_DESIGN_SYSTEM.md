# Civora — UI/UX & Brand Design System

## 1. Brand Identity

- **Product Name:** Civora
- **Category:** Intelligent Campus Operations Platform
- **Tagline:** *A smarter way to manage, maintain and optimise your campus.*
- **Visual Tone:** Calm, authoritative, modern institutional SaaS—inspired by clean civic architecture and high-clarity operational consoles rather than generic dark/neon admin templates.

---

## 2. Color Palette & Semantic Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#145C45` | Forest Green — primary buttons, active nav states, key brand accents, headers. |
| `--color-secondary` | `#2F9E72` | Emerald Green — positive trends, resolved statuses, secondary CTAs, hover highlights. |
| `--color-accent-blue` | `#EAF3FF` | Soft Blue — info banners, AI insight callouts, subtle feature highlights. |
| `--color-background` | `#F8FAF8` | Off-White Sage — main application canvas background. |
| `--color-surface` | `#FFFFFF` | Pure White — cards, tables, modals, sidebars. |
| `--color-text` | `#17231F` | Deep Charcoal Green — primary headings and body copy (WCAG AAA contrast on `#FFFFFF` and `#F8FAF8`). |
| `--color-muted-text` | `#52635D` | Secondary labels, timestamps, helper text. |
| `--color-border` | `#DCE5E0` | Subtle 1px structural dividers and card borders. |

### Status Semantic Colors
- **Success / Resolved / Available:** `#2F9E72` text on `#E8F7F0` background.
- **Warning / Pending / Fair:** `#B45309` text on `#FEF3C7` background.
- **Critical / Overdue / Needs Repair:** `#B91C1C` text on `#FEE2E2` background.
- **Info / Triaged / AI Insight:** `#1D4ED8` text on `#EAF3FF` background.

---

## 3. Typography

- **Display & Headings:** `Manrope` (600 SemiBold, 700 Bold) — geometric, modern institutional clarity.
- **Body, Tables & UI Controls:** `Inter` (400 Regular, 500 Medium, 600 SemiBold) — tabular numerals (`font-variant-numeric: tabular-nums`) for KPIs, timestamps, and ticket IDs.

---

## 4. Layout & Experience Separation

### Public Website (`(public)`)
- Spacious editorial grid, campus photography/illustrations, interactive feature walkthroughs, public-safe campus directory preview, and clear role-based value propositions.
- Top sticky navigation bar with `Home`, `About`, `Features`, `How It Works`, `Campus Directory`, `Contact`, `Login`, and `Get Started`.

### Authenticated Workspaces (`(student|faculty|maintenance|admin)`)
- Persistent collapsible left sidebar (role-scoped links) + compact top bar (institution badge, Demo Mode indicator if `is_demo = true`, notification bell, user menu).
- Mobile-first responsive drawer on viewports `< 768px` (especially critical for Maintenance personnel using tablets/phones on campus).

---

## 5. Core Reusable Components & Accessibility

- Built on `shadcn/ui` + Radix UI primitives + `lucide-react` icons.
- **Data Visualizations:** Recharts with custom Civora palette (`#145C45`, `#2F9E72`, `#3B82F6`, `#F59E0B`), responsive containers, and accessible tooltips.
- **Maps:** Leaflet + OpenStreetMap with custom forest-green cluster/building pins and accessible keyboard focus.
- **Motion:** Subtle `150ms–200ms` transitions respecting `prefers-reduced-motion`.
- **Accessibility:** Minimum `4.5:1` text contrast, visible focus rings (`#145C45`), semantic landmarks, and keyboard-navigable forms/tables.
