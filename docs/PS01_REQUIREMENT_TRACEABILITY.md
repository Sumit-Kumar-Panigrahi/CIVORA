# Civora — PS-01 Requirement Traceability Matrix

This document maps every requirement, deliverable, and guideline from the original **PS-01: Smart Campus Management & Intelligent Operations Platform** PDF (Pages 1–4) to Civora's modules, implementation approach, development phase, and verification criteria.

---

## 1. Functional Requirements Traceability

### A. Smart Infrastructure and Facility Management (PS-01 §3.A)

| ID | Original PS-01 Requirement | Civora Module | Proposed Implementation | Phase | Verification / Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **INF-01** | Create a centralised digital inventory of campus infrastructure, including buildings, classrooms, laboratories, libraries, hostels and other facilities. | Infrastructure Management | Normalized PostgreSQL tables (`campuses`, `buildings`, `floors`, `rooms`, `facilities`) with CRUD UI and validation. | Phase 3, 5 | Admin can create/edit/archive buildings, floors, rooms, and facilities; all types (classroom, lab, library, hostel, seminar hall) supported. |
| **INF-02** | Maintain information regarding facility location, capacity, availability and current condition. | Infrastructure Management | Structured columns for geo-coordinates/floor/room, `capacity`, `availability_status`, and `condition_status` with audit trail. | Phase 3, 5 | Facility records display and persist location, capacity, availability, and condition accurately; updates reflect immediately. |
| **INF-03** | Provide an interactive campus map or digital infrastructure directory. | Public & Workspace Directory | Interactive Leaflet + OpenStreetMap campus map with building pins + searchable/filterable infrastructure directory. | Phase 2, 5 | Users can search/filter facilities and click building markers on the map to view facility details. |
| **INF-04** | Enable administrators to view and manage infrastructure information through a unified interface. | Admin Workspace | Unified `/admin/campus` management console with hierarchy tree, table views, map editor, and bulk status updates. | Phase 5 | Admin can manage the full campus hierarchy from one workspace without direct database access. |

### B. AI-Based Complaint and Maintenance Management (PS-01 §3.B)

| ID | Original PS-01 Requirement | Civora Module | Proposed Implementation | Phase | Verification / Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CMP-01** | Enable students, faculty and staff to report infrastructure-related issues with descriptions, photographs and location details. | Complaints Module | Multi-step issue form with building/floor/room/facility selector, description, and private Supabase Storage image upload. | Phase 6 | Authenticated users can submit complaints with ≥1 photo and exact location; record + storage object created atomically. |
| **CMP-02** | Automatically classify complaints into appropriate categories using NLP or Machine Learning techniques. | AI Intelligence | Server-side Gemini API structured output classifying complaint text (and optional image) into category, facility type, and department. | Phase 9 | New complaints receive structured AI category suggestions within SLA; submission still succeeds if AI fails. |
| **CMP-03** | Prioritise complaints based on urgency, severity and potential impact. | AI Intelligence & Triage | AI priority recommender (`low`, `medium`, `high`, `critical`) with rationale; admin/triage override supported. | Phase 6, 9 | Priority score + rationale stored in `ai_analyses`; admins can accept or override priority. |
| **CMP-04** | Facilitate assignment of complaints to the concerned maintenance personnel or departments. | Maintenance Workflow | AI routing recommendation + Admin assignment UI creating `complaint_assignments` and `work_orders`. | Phase 6, 9 | Admin can assign a complaint to a maintenance user/team; assignee sees it immediately in `/maintenance/tasks`. |
| **CMP-05** | Track complaint status, resolution time and pending requests. | Complaints & Analytics | Status state machine (`submitted` → `triaged` → `assigned` → `in_progress` → `resolved` → `closed`), timestamps, and SLA duration queries. | Phase 6, 10 | Status timeline visible to reporter, maintenance, and admin; resolution time computed from DB timestamps. |
| **CMP-06** | Analyse historical complaints to identify recurring issues and predict potential maintenance requirements. | AI Intelligence | Scheduled/on-demand clustering & pattern analysis over historical `complaints` and `maintenance_records`. | Phase 9 | Recurring issue clusters and predictive maintenance alerts appear in `/admin/ai` backed by real DB records. |

### C. Smart Space and Asset Utilisation (PS-01 §3.C)

| ID | Original PS-01 Requirement | Civora Module | Proposed Implementation | Phase | Verification / Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AST-01** | Maintain a digital inventory of classrooms, laboratories, seminar halls, equipment, furniture and other institutional assets. | Asset & Infrastructure | `assets` table linked to `rooms`/`departments` with asset tag, category (`equipment`, `furniture`, `it`, `lab_instrument`, etc.), and status. | Phase 3, 7 | Admin can register, search, and filter all institutional assets with unique asset tags per institution. |
| **UTL-01** | Monitor the availability and utilisation of shared facilities. | Facility Booking | `bookings` table with conflict-prevention constraints (`EXCLUDE` / transactional overlap check) and live availability calendar. | Phase 8 | Overlapping bookings for the same facility are rejected at DB and API level; availability is accurate in real time. |
| **UTL-02** | Analyse usage patterns to identify underutilised or overutilised spaces and resources. | Analytics & AI | SQL aggregation of booking hours vs. capacity/available hours + AI utilisation intelligence summary. | Phase 8, 9, 10 | Dashboard highlights underutilised (<30%) and overutilised (>85%) facilities from actual booking data. |
| **UTL-03** | Recommend efficient allocation and scheduling of classrooms, laboratories and shared facilities. | AI Intelligence | AI/heuristic scheduling recommender suggesting alternative rooms/time slots based on capacity and historical load. | Phase 9 | Recommender proposes valid, conflict-free alternative slots or reallocations when demand spikes. |
| **AST-02** | Maintain asset allocation, service history and maintenance records. | Asset Management | `asset_allocations`, `asset_history`, and `asset_maintenance` tables linked to work orders and inspections. | Phase 7 | Every allocation change, inspection, and repair is logged chronologically on the asset detail view. |

### D. User, Role and Workflow Management (PS-01 §3.D)

| ID | Original PS-01 Requirement | Civora Module | Proposed Implementation | Phase | Verification / Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **USR-01** | Provide role-based access for students, faculty, administrators and maintenance personnel. | Auth & RBAC | Supabase Auth + `institution_memberships` + `roles` + Next.js middleware/server guards + PostgreSQL RLS. | Phase 3, 4 | Each role sees only its authorized workspace and data; unauthorized routes/API calls return `403`. |
| **USR-02** | Facilitate complaint assignment, status updates and resolution tracking. | Workflow Engine | Role-guarded transitions across complaints, work orders, and inspections with mandatory audit/update entries. | Phase 6 | Maintenance updates progress; reporter and admin see real-time status and update notes. |
| **USR-03** | Maintain activity logs and accountability records. | Operations / Audit | Immutable `audit_logs` table recording actor, action, entity, before/after state, and UTC timestamp. | Phase 3, 6–10 | All critical mutations (role changes, assignments, approvals, asset transfers) write to `audit_logs`. |
| **USR-04** | Generate notifications for new complaints, task assignments, pending requests and resolution updates. | Notifications | `notifications` table + server-side event dispatcher + in-app notification bell and dedicated `/notifications` pages. | Phase 6, 8 | Triggering a complaint, assignment, booking decision, or resolution creates targeted notifications for relevant users. |

---

## 2. Suggested AI/ML Applications Traceability (PS-01 §4)

| ID | PS-01 Suggested AI/ML Application | Civora Feature | Phase | Verification Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **AI-01** | Automatic complaint classification using NLP | Feature 1: Complaint Classification (Gemini structured JSON) | Phase 9 | Accurately classifies test complaints into predefined categories with fallback. |
| **AI-02** | Intelligent complaint prioritisation and routing | Feature 2 & 3: Priority Recommendation + Intelligent Routing | Phase 9 | Outputs priority + recommended team/department + explanation. |
| **AI-03** | Predictive maintenance based on historical complaint and maintenance records | Feature 5: Predictive Maintenance | Phase 9 | Flags assets/facilities with rising failure frequency or overdue service intervals. |
| **AI-04** | Facility utilisation prediction and resource allocation recommendations | Feature 6: Facility Utilisation Intelligence | Phase 9 | Identifies demand trends and suggests optimal room/slot allocations. |
| **AI-05** | Identification of recurring infrastructure problems using clustering and anomaly detection | Feature 4: Recurring Issue Detection | Phase 9 | Groups semantically/spatially related historical complaints and surfaces hotspots. |
| **AI-06** | Image-based identification or classification of infrastructure-related issues | Multimodal Complaint Analysis (Gemini Vision on uploaded complaint photos) | Phase 9 | Optionally analyses uploaded photo alongside text to refine category & severity. |
| **AI-07** | *(Civora Extension aligned with PS-01)* Campus Operations Assistant | Feature 7: Permission-aware natural language Q&A over institutional data | Phase 9 | Answers admin/staff operational queries strictly within the user's RLS/role scope. |

---

## 3. Expected Deliverables & Guidelines Traceability (PS-01 §5 & §6)

| ID | PS-01 Deliverable / Guideline | Civora Alignment | Phase |
| :--- | :--- | :--- | :--- |
| **DEL-01** | Functional web-based or mobile-based application | Responsive Next.js App Router web application | Phase 1–12 |
| **DEL-02** | Centralised database for infrastructure, assets, complaints and maintenance records | Supabase PostgreSQL with versioned migrations & RLS | Phase 3 |
| **DEL-03** | Role-based user interfaces and integrated operational workflows | Four distinct workspaces (`/student`, `/faculty`, `/maintenance`, `/admin`) | Phase 4–10 |
| **DEL-04** | At least two meaningful AI/ML-powered functionalities | Seven integrated AI/ML capabilities (exceeds minimum of 2) | Phase 9 |
| **DEL-05** | Interactive dashboard with analytics, reports and intelligent recommendations | Recharts dashboards + exportable reports + AI insights panel | Phase 10 |
| **DEL-06** | Working demonstration using realistic campus-related data | `Civora University — Demo Campus` seeded with persistent synthetic records | Phase 11 |
| **DEL-07** | Technical documentation covering system architecture, database design and ML model evaluation | `docs/` suite (11 documents) + AI evaluation harness in Phase 9/12 | Phase 0, 9, 12 |
| **GUI-01** | Entirely software-based; no physical sensors or hardware prototypes | Pure software platform; manual/booking/complaint inputs only | All |
| **GUI-02** | Water and electricity consumption monitoring outside scope | Explicitly excluded from schema, UI, and analytics | All |
| **GUI-03** | Practical AI/ML applications rather than pre-defined static outputs | Real Gemini API + SQL/statistical pipelines with evaluation feedback | Phase 9 |
| **GUI-04** | Complete end-to-end workflows from reporting to resolution | Full lifecycle tested via Vitest & Playwright E2E | Phase 6, 12 |

---

## 4. Resolved Design Decisions (Confirmed by Project Owner)

1. **Public Campus Directory Visibility:** The public `/campus-directory` page displays only `Civora University — Demo Campus`, institutions that explicitly opt into public visibility (`is_public_directory_visible = true`), and publicly approved buildings/facilities (`is_public = true`). Private institutional data, restricted facilities, personal data, and private hostel/room records are never exposed.
2. **Facility Booking Permissions:** Students may book only facilities marked `student_bookable = true`. Faculty may request or book facilities according to institution-configured permissions (`faculty_bookable` / `bookable_roles`). Administrators configure booking permissions and approval requirements, and all permission and conflict checks are enforced on both the server and PostgreSQL database.
3. **User Onboarding Policy:**
   - **Students:** Institutional enrollment or verified institutional email, with administrator approval where required.
   - **Faculty:** Institutional verification and administrator approval or invitation.
   - **Maintenance:** Administrator invitation only.
   - **Administrators:** Secure initial provisioning and administrator-controlled invitations.
   - Users can never grant themselves privileged roles.
4. **Demo Access Mode:** `Civora University — Demo Campus` (`is_demo = true`) provides isolated, persistent synthetic records with role-specific demo access for Student, Faculty, Maintenance, and Administrator.
