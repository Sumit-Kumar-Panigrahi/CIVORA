# Civora — Phase 3: Private Object Storage Design

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only — **Deferred in Phase 3 (`DisabledStorageProvider`)**

---

## 1. Phase 3 Storage Decision (Deferred)

To avoid payment-method requirements during initial development, **Cloudflare R2 and AWS SDK packages (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) are NOT installed or implemented in Phase 3**.
- Phase 3 implements a provider-independent `StorageProvider` interface (`src/lib/storage/types.ts`) and a `DisabledStorageProvider` (`src/lib/storage/disabled-provider.ts`).
- No upload endpoints (`/api/storage/*`) are created and no storage credentials are required.
- Complaint submission, inspections, and asset management work cleanly without attachments (`attachments: []` / `documentKeys: []`).
- **Recommended Integration:** Wire a concrete `StorageProvider` adapter (e.g., Cloudflare R2, Backblaze B2, or S3) in **Phase 6** or **Phase 12**.

---

## 2. Future Managed Storage Provider Evaluation (Phase 6 / 12)

| Criterion | Cloudflare R2 *(Recommended)* | Amazon S3 | Backblaze B2 |
| :--- | :--- | :--- | :--- |
| **S3 API Compatibility** | Full S3-compatible API (`@aws-sdk/client-s3`). | Native S3 API. | S3-compatible API. |
| **Egress Fees** | Zero egress fees `[Requires Current Verification]`. | Per-GB egress charges apply `[Requires Current Verification]`. | Low egress; free tier caps apply `[Requires Current Verification]`. |
| **Free Tier** | Developer free tier available `[Requires Current Verification]`. | 12-month limited free tier `[Requires Current Verification]`. | 10 GB free tier `[Requires Current Verification]`. |
| **Vendor Lock-in** | **Very Low** (standard AWS S3 SDK; switching to S3/MinIO is an env endpoint change). | Low (industry standard). | Low (S3-compatible). |

**Recommendation:** **Cloudflare R2** accessed via the standard AWS S3 SDK (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`). Large binary files are **never** stored inside MongoDB documents.

---

## 2. Private Bucket Architecture (Demo vs. Production)

- **Demo Bucket:** `civora-demo-private` (`Public Access: Disabled`)
- **Production Bucket:** `civora-prod-private` (`Public Access: Disabled`)

### Key Prefixes & Limits
| Category | Key Naming Pattern | Max Size | Allowed MIME Types |
| :--- | :--- | :---: | :--- |
| **Complaint Photos** | `{institutionId}/complaints/{complaintId}/{uuid}.{ext}` | `5 MB` | `image/jpeg`, `image/png`, `image/webp` |
| **Inspection / Repair Evidence** | `{institutionId}/inspections/{entityId}/{uuid}.{ext}` | `5 MB` | `image/jpeg`, `image/png`, `image/webp` |
| **Asset Photos & Manuals** | `{institutionId}/assets/{assetId}/{uuid}.{ext}` | `10 MB` | `image/jpeg`, `image/png`, `image/webp`, `application/pdf` |

*(User-supplied filenames are **never** used in object keys; `image/svg+xml` and `text/html` are blocked to prevent stored XSS.)*

---

## 3. Signed URL & Tenant-Authorization Flow

1. **Upload:** Client requests a short-lived presigned `PUT` URL (`POST /api/storage/upload-url`) or uploads via a validated Route Handler. Server verifies `requireAuthContext()`, validates MIME type and size via Zod, generates `{institutionId}/.../{uuid}.{ext}`, and mints a 120-second presigned `PUT` URL.
2. **Download / Viewing:** Files are **never** served via public URLs. Client requests `GET /api/storage/signed-url?key=...`:
   - Server verifies `requireAuthContext()`.
   - Verifies `key` starts with `${ctx.institutionId}/` (blocks cross-tenant IDOR).
   - Verifies entity-level authorization (e.g., student owns the complaint, maintenance is assigned to the task, or user is admin).
   - Mints a short-lived presigned `GET` URL (`60–300s` TTL) with `Cache-Control: no-store`.
3. **Retention & Cleanup:** Deleting a `complaint_attachment` or purging demo data removes both the MongoDB metadata entry and the R2 object; failed DB writes trigger immediate R2 object cleanup in `catch`.
