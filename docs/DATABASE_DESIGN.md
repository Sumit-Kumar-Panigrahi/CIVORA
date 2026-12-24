# Civora — Database Design

> **Architecture Revision Notice (Phase 3):** Civora has migrated its primary database design from Supabase PostgreSQL to **MongoDB Atlas** (with independent Clerk authentication and Cloudflare R2 private storage) to minimize local 8 GB RAM overhead and decouple infrastructure services. See [PHASE_3_DATABASE_ARCHITECTURE.md](./PHASE_3_DATABASE_ARCHITECTURE.md) and [PHASE_3_DATABASE_SCHEMA.md](./PHASE_3_DATABASE_SCHEMA.md) for the canonical MongoDB collection schemas, `$jsonSchema` validators, compound indexes, and ACID transaction booking-concurrency strategy.

## 1. Design Principles

- **Multi-Institution Ready:** Every institutional entity carries `institution_id` (UUID) for strict tenant isolation via PostgreSQL Row Level Security (RLS).
- **Demo Isolation:** `institutions.is_demo` (boolean) cleanly separates `Civora University — Demo Campus` from real institutions.
- **Primary Keys:** UUIDv4 (`gen_random_uuid()`) across all tables.
- **Timestamps:** All timestamps use `timestamptz` in UTC (`now()`).
- **Normalized Relational Model:** No monolithic JSON blobs; `jsonb` is reserved strictly for structured metadata (e.g., `audit_logs.changes`, `ai_analyses.raw_structured_output`).
- **Conflict Prevention:** Facility bookings use PostgreSQL `btree_gist` exclusion constraints to guarantee zero overlapping approved/confirmed bookings at the database level.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    institutions ||--o{ campuses : has
    institutions ||--o{ departments : has
    institutions ||--o{ institution_memberships : has
    campuses ||--o{ buildings : contains
    buildings ||--o{ floors : contains
    floors ||--o{ rooms : contains
    rooms ||--o{ facilities : houses
    departments ||--o{ rooms : manages

    profiles ||--o{ institution_memberships : holds
    roles ||--o{ institution_memberships : defines
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : maps

    institution_memberships ||--o{ complaints : submits
    facilities ||--o{ complaints : locates
    complaints ||--o{ complaint_attachments : has
    complaints ||--o{ complaint_updates : logs
    complaints ||--o{ complaint_assignments : assigns
    complaints ||--o{ work_orders : generates

    work_orders ||--o{ maintenance_records : produces
    facilities ||--o{ inspections : undergoes
    assets ||--o{ inspections : undergoes

    assets ||--o{ asset_allocations : allocated_to
    assets ||--o{ asset_history : tracks
    assets ||--o{ asset_maintenance : serviced_by

    facilities ||--o{ bookings : reserved_in
    bookings ||--o{ booking_approvals : reviewed_by
    bookings ||--o{ booking_history : logs

    complaints ||--o{ ai_analyses : analyzed_by
    ai_model_versions ||--o{ ai_analyses : produces
    ai_analyses ||--o{ ai_feedback : evaluated_by
    institutions ||--o{ ai_predictions : forecasts
```

---

## 3. Domain Table Definitions

### 3.1 Institution & Infrastructure Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `institutions` | `id` (PK), `name`, `slug` (UNIQUE), `code` (UNIQUE), `is_demo` (bool, default false), `is_public_directory_visible` (bool, default false), `status` (`active`/`suspended`), `created_at`, `updated_at` | Top-level tenant boundary. |
| `campuses` | `id` (PK), `institution_id` (FK), `name`, `address`, `latitude` (numeric), `longitude` (numeric), `created_at` | Physical campus locations. |
| `departments` | `id` (PK), `institution_id` (FK), `name`, `code`, `type` (`academic`/`operational`), `created_at` | Academic & maintenance departments. |
| `buildings` | `id` (PK), `institution_id` (FK), `campus_id` (FK), `name`, `code`, `latitude`, `longitude`, `floors_count`, `is_public` (bool, default false), `status`, `created_at` | Campus buildings with map pins. |
| `floors` | `id` (PK), `institution_id` (FK), `building_id` (FK), `floor_number` (int), `label`, UNIQUE(`building_id`, `floor_number`) | Floors within a building. |
| `rooms` | `id` (PK), `institution_id` (FK), `floor_id` (FK), `department_id` (FK nullable), `room_number`, `name`, `room_type`, `capacity` (int >= 0), UNIQUE(`floor_id`, `room_number`) | Individual rooms/halls/labs. |
| `facilities` | `id` (PK), `institution_id` (FK), `room_id` (FK nullable), `building_id` (FK), `name`, `facility_type` (`classroom`/`lab`/`library`/`hostel`/`seminar_hall`/`common_area`), `capacity` (int), `availability_status` (`available`/`occupied`/`maintenance`/`closed`), `condition_status` (`good`/`fair`/`needs_repair`/`critical`), `is_public` (bool, default false), `is_bookable` (bool), `student_bookable` (bool, default false), `faculty_bookable` (bool, default true), `requires_approval` (bool, default true), `bookable_roles` (`text[]`), `created_at` | Central directory & bookable facility entity. |

### 3.2 Users, Roles & Permissions Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `profiles` | `id` (PK, FK → `auth.users.id`), `full_name`, `email` (UNIQUE), `phone`, `avatar_path`, `created_at`, `updated_at` | User identity profile synced with Supabase Auth. |
| `roles` | `id` (PK), `name` (UNIQUE: `student`, `faculty`, `maintenance`, `admin`), `description` | System-defined canonical roles. |
| `permissions` | `id` (PK), `code` (UNIQUE, e.g., `complaints:assign`), `description` | Granular permission catalog. |
| `role_permissions` | `role_id` (FK), `permission_id` (FK), PK(`role_id`, `permission_id`) | Role-to-permission mapping. |
| `institution_memberships` | `id` (PK), `institution_id` (FK), `user_id` (FK → `profiles`), `role_id` (FK → `roles`), `department_id` (FK nullable), `status` (`pending_approval`/`active`/`suspended`), `approved_by` (FK nullable), `created_at`, UNIQUE(`institution_id`, `user_id`) | Binds user to an institution with one role & status. |
| `user_invitations` | `id` (PK), `institution_id` (FK), `email`, `role_id` (FK), `department_id` (FK nullable), `token_hash` (UNIQUE), `expires_at`, `accepted_at`, `invited_by` (FK), `created_at` | Secure invite-only onboarding for staff/admins. |

### 3.3 Complaints & Maintenance Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `complaints` | `id` (PK), `institution_id` (FK), `ticket_code` (UNIQUE per institution), `reporter_id` (FK → `profiles`), `building_id` (FK), `floor_id` (FK nullable), `room_id` (FK nullable), `facility_id` (FK nullable), `asset_id` (FK nullable), `title`, `description`, `category`, `priority` (`low`/`medium`/`high`/`critical`), `status` (`submitted`/`triaged`/`assigned`/`in_progress`/`resolved`/`closed`/`rejected`), `resolved_at`, `created_at`, `updated_at` | Core issue reports. |
| `complaint_attachments` | `id` (PK), `institution_id` (FK), `complaint_id` (FK), `storage_path`, `mime_type`, `file_size_bytes`, `uploaded_by` (FK), `created_at` | Private storage references for issue photos. |
| `complaint_updates` | `id` (PK), `institution_id` (FK), `complaint_id` (FK), `actor_id` (FK), `previous_status`, `new_status`, `comment`, `is_internal` (bool), `created_at` | Chronological status & comment log. |
| `complaint_assignments` | `id` (PK), `institution_id` (FK), `complaint_id` (FK), `assigned_to` (FK → `profiles`), `assigned_by` (FK), `department_id` (FK nullable), `assigned_at`, `unassigned_at` | Assignment history & accountability. |
| `work_orders` | `id` (PK), `institution_id` (FK), `complaint_id` (FK nullable), `facility_id` (FK nullable), `asset_id` (FK nullable), `assigned_to` (FK), `title`, `priority`, `status` (`open`/`in_progress`/`on_hold`/`completed`/`cancelled`), `due_at`, `completed_at`, `created_at` | Actionable maintenance tasks. |
| `inspections` | `id` (PK), `institution_id` (FK), `facility_id` (FK nullable), `asset_id` (FK nullable), `inspector_id` (FK), `inspection_type` (`routine`/`predictive`/`post_repair`), `condition_rating`, `findings`, `inspected_at`, `next_due_at` | Facility & asset inspection records. |
| `maintenance_records` | `id` (PK), `institution_id` (FK), `work_order_id` (FK), `asset_id` (FK nullable), `performed_by` (FK), `action_taken`, `parts_used`, `cost_estimate` (numeric nullable), `completed_at` | Permanent repair & service log. |

### 3.4 Assets Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `assets` | `id` (PK), `institution_id` (FK), `asset_tag`, `name`, `category` (`equipment`/`furniture`/`it`/`lab_instrument`/`av`/`other`), `serial_number`, `room_id` (FK nullable), `department_id` (FK nullable), `condition_status` (`good`/`fair`/`needs_repair`/`retired`), `purchase_date`, `warranty_expiry`, `created_at`, UNIQUE(`institution_id`, `asset_tag`) | Institutional asset registry. |
| `asset_allocations` | `id` (PK), `institution_id` (FK), `asset_id` (FK), `allocated_to_user_id` (FK nullable), `allocated_to_department_id` (FK nullable), `room_id` (FK nullable), `allocated_by` (FK), `allocated_at`, `returned_at` | Current & historical asset custody. |
| `asset_history` | `id` (PK), `institution_id` (FK), `asset_id` (FK), `event_type` (`created`/`allocated`/`transferred`/`repaired`/`retired`), `actor_id` (FK), `notes`, `created_at` | Immutable asset lifecycle ledger. |
| `asset_maintenance` | `id` (PK), `institution_id` (FK), `asset_id` (FK), `maintenance_record_id` (FK nullable), `service_type`, `scheduled_date`, `completed_date`, `notes` | Scheduled & completed asset servicing. |

### 3.5 Facility Bookings Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `bookings` | `id` (PK), `institution_id` (FK), `facility_id` (FK), `requester_id` (FK), `title`, `purpose`, `expected_attendees` (int), `start_time` (timestamptz), `end_time` (timestamptz), `status` (`pending`/`approved`/`rejected`/`cancelled`/`completed`), `created_at`, CHECK (`end_time > start_time`), `EXCLUDE USING gist (facility_id WITH =, tstzrange(start_time, end_time) WITH &&) WHERE (status IN ('pending', 'approved'))` | Conflict-free facility reservations. |
| `booking_approvals` | `id` (PK), `institution_id` (FK), `booking_id` (FK), `reviewer_id` (FK), `decision` (`approved`/`rejected`), `remarks`, `decided_at` | Approval audit trail. |
| `booking_history` | `id` (PK), `institution_id` (FK), `booking_id` (FK), `actor_id` (FK), `previous_status`, `new_status`, `notes`, `created_at` | Booking state transitions. |

### 3.6 AI & Operations Domain

| Table | Key Columns & Constraints | Purpose |
| :--- | :--- | :--- |
| `ai_model_versions` | `id` (PK), `provider` (`google_gemini`), `model_name`, `feature_key`, `prompt_version`, `is_active` (bool), `created_at` | Tracks AI model & prompt versions. |
| `ai_analyses` | `id` (PK), `institution_id` (FK), `complaint_id` (FK nullable), `model_version_id` (FK), `feature_key`, `suggested_category`, `suggested_priority`, `suggested_department_id` (FK nullable), `rationale`, `raw_structured_output` (`jsonb`), `latency_ms` (int), `status` (`completed`/`failed`), `created_at` | Persisted AI triage & vision outputs. |
| `ai_predictions` | `id` (PK), `institution_id` (FK), `prediction_type` (`recurring_issue`/`predictive_maintenance`/`utilisation_insight`), `target_entity_type`, `target_entity_id` (uuid), `summary`, `severity`, `evidence_count` (int), `model_version_id` (FK), `created_at`, `dismissed_at` | Stored operational insights & forecasts. |
| `ai_feedback` | `id` (PK), `institution_id` (FK), `ai_analysis_id` (FK), `reviewer_id` (FK), `was_accepted` (bool), `corrected_category`, `corrected_priority`, `notes`, `created_at` | Human-in-the-loop accuracy evaluation. |
| `notifications` | `id` (PK), `institution_id` (FK), `recipient_id` (FK), `type`, `title`, `message`, `entity_type`, `entity_id` (uuid), `is_read` (bool, default false), `read_at`, `created_at` | In-app operational notifications. |
| `audit_logs` | `id` (PK), `institution_id` (FK), `actor_id` (FK nullable), `action`, `entity_type`, `entity_id` (uuid), `changes` (`jsonb`), `ip_address`, `created_at` | Immutable security & operational audit log. |
| `system_settings` | `id` (PK), `institution_id` (FK UNIQUE), `require_booking_approval` (bool), `allow_student_bookings` (bool, default true), `default_student_booking_max_hours` (int), `sla_hours_critical` (int), `sla_hours_high` (int), `maintenance_mode` (bool), `updated_at` | Per-institution operational configuration. |

---

## 4. Indexing & Transaction Strategy

### Indexing Strategy
- **Tenant Isolation Composite Indexes:** `(institution_id, created_at DESC)` on `complaints`, `work_orders`, `bookings`, `notifications`, `audit_logs`.
- **Workflow Queues:** `(institution_id, status, priority)` on `complaints` and `work_orders`; `(facility_id, start_time, end_time)` on `bookings`.
- **Unread Notifications:** Partial index `(recipient_id, created_at DESC) WHERE is_read = false` on `notifications`.
- **Asset Lookup:** `(institution_id, asset_tag)` and `(institution_id, room_id)` on `assets`.

### Transaction Requirements
- **Complaint Creation:** Insert `complaints` + `complaint_attachments` + initial `complaint_updates` + `audit_logs` in a single database transaction (PostgreSQL RPC or unit-of-work).
- **Booking Creation:** Rely on `EXCLUDE USING gist` constraint so concurrent booking requests for overlapping slots atomically fail with `23P01` (`exclusion_violation`) mapped to HTTP `409 Conflict`.
- **Asset Transfer:** Close active `asset_allocations` row (`returned_at = now()`), insert new `asset_allocations` row, and append `asset_history` atomically.
