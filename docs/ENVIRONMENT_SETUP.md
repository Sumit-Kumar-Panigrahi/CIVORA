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
| **MongoDB Atlas** | Managed primary database (`civora_demo`, `civora_test`, `civora_prod`) | Phase 3 | **Yes** (M0 Dev/Demo tier `[Requires Current Verification]`) | [mongodb.com/atlas](https://www.mongodb.com/atlas) |
| **Clerk** | Independent user authentication, Email OTP & session JWTs | Phase 3 / 4 | **Yes** (Developer tier `[Requires Current Verification]`) | [clerk.com](https://clerk.com) Dashboard |
| **Cloudflare R2** | Private S3-compatible object storage for photos & documents | Phase 3 / 6 | **Yes** (Free tier `[Requires Current Verification]`) | [dash.cloudflare.com](https://dash.cloudflare.com) → R2 |
| **Google Gemini API** | Complaint classification, priority, routing, insights, ops assistant | Phase 9 | **Yes** (Free tier `[Requires Current Verification]`) | [aistudio.google.com](https://aistudio.google.com) → Get API Key |
| **GitHub** | Version control & Vercel CI/CD integration | Phase 1 | **Yes** (Unlimited public/private repos) | [github.com](https://github.com) |
| **Vercel** | Next.js hosting & serverless deployment | Phase 12 | **Yes** (Hobby tier `[Requires Current Verification]`) | [vercel.com](https://vercel.com) |

---

## 3. Planned `.env.local` Template (Do Not Commit)

```env
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# MongoDB Atlas (Phase 3+, Server-Only)
MONGODB_URI=
MONGODB_DB_NAME=civora_demo

# Clerk Authentication (Phase 3/4+)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Cloudflare R2 Private Storage (Phase 3/6+, Server-Only)
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=civora-demo-private

# Google Gemini AI (Phase 9+, Server-Only)
GEMINI_API_KEY=
```

**Security Rules:**
- `MONGODB_URI`, `CLERK_SECRET_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `GEMINI_API_KEY` must **never** be prefixed with `NEXT_PUBLIC_` and must only be imported in `server-only` modules.
- `.env.local` must be listed in `.gitignore` before any credentials are added.
