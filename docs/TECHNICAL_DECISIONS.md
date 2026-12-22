# Civora — Technical Decisions Log (ADRs)

| ID | Decision | Rationale | Alternatives Considered |
| :--- | :--- | :--- | :--- |
| **ADR-01** | **Modular Monolith on Next.js App Router** | Minimizes operational overhead for a solo developer while enforcing clean domain service boundaries (`src/services/*`). | Separate Express/FastAPI backend or microservices (rejected: unnecessary deployment & auth complexity). |
| **ADR-02** | **Supabase PostgreSQL + RLS as Primary Security Boundary** | Guarantees multi-institution isolation and role-based row access even if an application query omits a filter. | Application-only filtering (rejected: high risk of cross-tenant data leakage). |
| **ADR-03** | **PostgreSQL `btree_gist` Exclusion Constraint for Bookings** | Prevents double-booking race conditions atomically at the database layer. | Application-level read-then-write check (rejected: vulnerable to concurrent booking races). |
| **ADR-04** | **Non-Blocking Gemini AI Integration with Structured Outputs** | Ensures complaint submission never fails if AI is unavailable; constrained JSON schemas prevent malformed responses. | Synchronous blocking AI call or free-text parsing (rejected: brittle UX). |
| **ADR-05** | **Private Storage Buckets + Server-Minted Signed URLs** | Protects student/campus complaint photos and asset documents from public URL enumeration. | Public Supabase Storage buckets (rejected: violates privacy & institutional security). |
| **ADR-06** | **Leaflet + OpenStreetMap for Campus Mapping** | Free, open-source, zero-API-key-billing-risk mapping with full marker/popup customization. | Google Maps / Mapbox (rejected: requires billing/credit card and usage quotas). |
| **ADR-07** | **Isolated Demo Institution (`is_demo = true`)** | Enables realistic, persistent 4-role demonstrations on `Civora University — Demo Campus` without polluting real institutional data. | Hardcoded mock JSON in frontend (rejected: violates PS-01 requirement for real DB-backed workflows). |
