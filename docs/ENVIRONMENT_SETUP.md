# Civora — Environment Setup & External Services

## 1. Local Development Environment (Observed)

| Tool | Observed Status | Notes |
| :--- | :--- | :--- |
| **OS** | Windows | Project target directory: `D:\CIVORA` (verified non-existent/clean; `204.24 GB` free on `D:\`). |
| **Node.js** | `v24.11.1` | Meets Next.js App Router requirements |
| **Package Manager** | `pnpm 10.33.0` | **Standardized package manager** (do not mix `npm`, `yarn`, and `pnpm`) |
| **Git** | `2.51.2.windows.1` | Installed; repository to be initialized in `D:\CIVORA` |
| **Supabase / Vercel CLI** | Not installed globally | Can be invoked via `pnpm dlx` or project `devDependencies` when needed |

> **Directory Decision:** `D:\CIVORA` was chosen over `OneDrive\Desktop\CIVORA` to avoid Windows OneDrive file-locking and sync overhead on `node_modules` and `.next`.

---

## 2. Required External Services & Credentials (Future Phases)

No credentials are needed during Phase 0. When later phases begin, secrets must be stored **only** in `.env.local` (git-ignored) and the Vercel dashboard—never committed to Git or pasted into chat.

| Service | Purpose | Phase Needed | Free Tier Available? | Where to Obtain |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase** | PostgreSQL DB, Auth (Email OTP), Private Storage | Phase 3 | **Yes** (500 MB DB, 1 GB Storage, 50k MAU) | [supabase.com](https://supabase.com) Dashboard → Project Settings → API |
| **Google Gemini API** | Complaint classification, priority, routing, insights, ops assistant | Phase 9 | **Yes** (Free tier with rate limits via Google AI Studio) | [aistudio.google.com](https://aistudio.google.com) → Get API Key |
| **GitHub** | Version control & Vercel CI/CD integration | Phase 1 | **Yes** (Unlimited public/private repos) | [github.com](https://github.com) |
| **Vercel** | Next.js hosting & serverless deployment | Phase 12 | **Yes** (Hobby tier for non-commercial/demo; Pro for commercial orgs) | [vercel.com](https://vercel.com) |
| **SMTP Provider (Optional)** | Custom branded OTP/invite emails (Supabase has built-in rate-limited email for dev) | Phase 4 / 12 | **Yes** (e.g., Resend free tier: 3,000 emails/mo) | Resend / Postmark / Institutional SMTP |

---

## 3. Planned `.env.local` Template (Do Not Create Until Phase 1/3)

```env
# Supabase (Phase 3+)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google Gemini AI (Phase 9+)
GEMINI_API_KEY=

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Security Rules:**
- `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` must **never** be prefixed with `NEXT_PUBLIC_` and must only be imported in server-only modules.
- `.env.local` must be listed in `.gitignore` before any credentials are added.
