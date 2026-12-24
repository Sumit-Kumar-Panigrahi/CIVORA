# Civora — Phase 3: MongoDB Database Schema & Concurrency Design

**Phase:** 3 — Database & Backend Foundation Planning  
**Status:** Planning Only (Not Implemented)  
**Database Engine:** MongoDB Atlas (Replica Set)

---

## 1. Document Modelling Philosophy: Embedded vs. Referenced

- **Reference (`ObjectId`)** when entities grow unboundedly, are queried independently across dashboards, or require independent pagination/indexing: `complaints`, `work_orders`, `maintenance_records`, `inspections`, `assets`, `asset_allocations`, `bookings`, `notifications`, `audit_logs`.
- **Embed** small, bounded, tightly-coupled sub-objects read together with the parent:
  - `buildings.geo`: `{ latitude, longitude, zone }`
  - `complaints.attachments[]`: bounded array (max 5 items) of `{ id, storageKey, mimeType, fileSizeBytes, uploadedBy, uploadedAt }` *(never raw binary data!)*
  - `complaints.latestAiSummary`: `{ category, priority, departmentId, rationale, status, analyzedAt }` (denormalized snapshot for fast list rendering, backed by full `ai_analyses` history)
  - `facilities.bookingPolicy`: `{ isBookable, studentBookable, facultyBookable, requiresApproval, bookableRoles }`
  - `institutions.settings`: `{ requireBookingApproval, allowStudentBookings, defaultStudentBookingMaxHours, slaHoursCritical, slaHoursHigh, slaHoursMedium, slaHoursLow, maintenanceMode }`
- **Timestamps & Soft Archival:** All dates stored as BSON `Date` in UTC (`createdAt`, `updatedAt`). Core infrastructure and asset collections use `archivedAt: Date | null` rather than hard deletion. Ledger collections (`audit_logs`, `complaint_updates`, `asset_history`, `booking_history`, `maintenance_records`) are strictly append-only.

---

## 2. Collection Catalog & Relationships

```mermaid
erDiagram
    institutions ||--o{ campuses : owns
    institutions ||--o{ departments : owns
    institutions ||--o{ institution_memberships : scopes
    campuses ||--o{ buildings : contains
    buildings ||--o{ floors : contains
    floors ||--o{ rooms : contains
    rooms ||--o{ facilities : houses

    users ||--o{ institution_memberships : holds
    institution_memberships ||--o{ complaints : reports
    facilities ||--o{ complaints : locates
    assets ||--o{ complaints : references
    complaints ||--o{ complaint_updates : logs
    complaints ||--o{ work_orders : generates
    work_orders ||--o{ maintenance_records : produces
    facilities ||--o{ inspections : undergoes
    assets ||--o{ inspections : undergoes

    assets ||--o{ asset_allocations : tracks
    assets ||--o{ asset_history : logs
    facilities ||--o{ bookings : reserves
    bookings ||--o{ booking_history : logs
    complaints ||--o{ ai_analyses : evaluates
```

### 2.1 Tenant, Identity & RBAC Collections
1. **`institutions`** *(Global Tenant Root)*
   - Fields: `_id`, `name`, `slug` (unique), `code` (unique), `isDemo` (bool), `isPublicDirectoryVisible` (bool), `status` (`active`|`suspended`), `settings` (embedded SLA & booking defaults), `createdAt`, `updatedAt`.
2. **`users`** *(Global Identity Synced from Clerk)*
   - Fields: `_id`, `authProviderId` (unique string, e.g. Clerk `user_...`), `email` (unique, lowercased), `fullName`, `phone`, `avatarKey`, `createdAt`, `updatedAt`.
3. **`institution_memberships`** *(Tenant-Scoped)*
   - Fields: `_id`, `institutionId`, `userId` (`users._id`), `role` (`student`|`faculty`|`maintenance`|`admin`), `departmentId` (nullable), `status` (`pending_approval`|`active`|`suspended`), `approvedBy`, `approvedAt`, `createdAt`, `updatedAt`.
   - Unique Index: `{ institutionId: 1, userId: 1 }`.
4. **`user_invitations`** *(Tenant-Scoped)*
   - Fields: `_id`, `institutionId`, `email`, `role`, `departmentId`, `tokenHash` (unique), `expiresAt` (TTL index optional after grace period), `acceptedAt`, `invitedBy`, `createdAt`.

### 2.2 Infrastructure Collections (All Tenant-Scoped with `institutionId`)
5. **`campuses`**: `_id`, `institutionId`, `name`, `address`, `geo` (`{ latitude, longitude }`), `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, name: 1 }`.
6. **`departments`**: `_id`, `institutionId`, `name`, `code`, `type` (`academic`|`operational`), `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, code: 1 }`.
7. **`buildings`**: `_id`, `institutionId`, `campusId`, `name`, `code`, `zone`, `geo` (`{ latitude, longitude }`), `floorsCount`, `isPublic`, `status` (`active`|`maintenance`|`closed`), `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, code: 1 }`.
8. **`floors`**: `_id`, `institutionId`, `buildingId`, `floorNumber`, `label`, `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, buildingId: 1, floorNumber: 1 }`.
9. **`rooms`**: `_id`, `institutionId`, `floorId`, `buildingId`, `departmentId`, `roomNumber`, `name`, `roomType` (`classroom`|`lab`|`library`|`hostel`|`seminar_hall`|`auditorium`|`office`|`common_area`|`utility`), `capacity`, `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, floorId: 1, roomNumber: 1 }`.
10. **`facilities`**: `_id`, `institutionId`, `buildingId`, `roomId`, `code`, `name`, `facilityType` (`classroom`|`lab`|`library`|`hostel`|`seminar_hall`|`auditorium`|`common_area`), `capacity`, `availabilityStatus` (`available`|`occupied`|`maintenance`|`closed`), `conditionStatus` (`good`|`fair`|`needs_repair`|`critical`), `isPublic`, `bookingPolicy` (embedded), `bookingLockVersion` (int, default 0 — *used for atomic booking concurrency*), `summary`, `equipment` (`string[]`), `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, code: 1 }`.

### 2.3 Complaints & Maintenance Collections (All Tenant-Scoped)
11. **`complaints`**: `_id`, `institutionId`, `ticketCode`, `reporterId`, `buildingId`, `floorId`, `roomId`, `facilityId`, `assetId`, `title`, `description`, `category`, `priority` (`low`|`medium`|`high`|`critical`), `status` (`submitted`|`triaged`|`assigned`|`in_progress`|`resolved`|`closed`|`rejected`), `aiStatus` (`pending`|`completed`|`failed`|`skipped`), `latestAiSummary` (embedded), `attachments` (embedded array, max 5), `assignedTo` (nullable `users._id`), `slaDueAt`, `resolvedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, ticketCode: 1 }`.
12. **`complaint_updates`** *(Append-Only)*: `_id`, `institutionId`, `complaintId`, `actorId`, `previousStatus`, `newStatus`, `comment`, `isInternal` (bool), `createdAt`.
13. **`work_orders`**: `_id`, `institutionId`, `complaintId`, `facilityId`, `assetId`, `assignedTo`, `assignedBy`, `departmentId`, `title`, `priority`, `status` (`open`|`in_progress`|`on_hold`|`completed`|`cancelled`), `dueAt`, `completedAt`, `createdAt`, `updatedAt`.
14. **`inspections`**: `_id`, `institutionId`, `facilityId`, `assetId`, `inspectorId`, `inspectionType` (`routine`|`predictive`|`post_repair`), `conditionRating` (`good`|`fair`|`needs_repair`|`critical`), `findings`, `attachments` (embedded keys), `inspectedAt`, `nextDueAt`, `createdAt`.
15. **`maintenance_records`** *(Append-Only)*: `_id`, `institutionId`, `workOrderId`, `assetId`, `facilityId`, `performedBy`, `actionTaken`, `partsUsed`, `costEstimate`, `attachments` (embedded keys), `completedAt`, `createdAt`.

### 2.4 Assets Collections (All Tenant-Scoped)
16. **`assets`**: `_id`, `institutionId`, `assetTag`, `name`, `category` (`equipment`|`furniture`|`it`|`lab_instrument`|`av`|`other`), `serialNumber`, `roomId`, `departmentId`, `currentCustodianId` (nullable), `conditionStatus` (`good`|`fair`|`needs_repair`|`retired`), `purchaseDate`, `warrantyExpiry`, `documentKeys` (`string[]`), `archivedAt`, `createdAt`, `updatedAt`. Unique: `{ institutionId: 1, assetTag: 1 }`.
17. **`asset_allocations`**: `_id`, `institutionId`, `assetId`, `allocatedToUserId`, `allocatedToDepartmentId`, `roomId`, `allocatedBy`, `allocatedAt`, `returnedAt`.
18. **`asset_history`** *(Append-Only)*: `_id`, `institutionId`, `assetId`, `eventType` (`created`|`allocated`|`transferred`|`repaired`|`inspected`|`retired`), `actorId`, `notes`, `createdAt`.

### 2.5 Facility Bookings Collections (All Tenant-Scoped)
19. **`bookings`**: `_id`, `institutionId`, `facilityId`, `requesterId`, `title`, `purpose`, `expectedAttendees`, `startTime` (UTC Date), `endTime` (UTC Date), `status` (`pending`|`approved`|`rejected`|`cancelled`|`completed`), `approval` (embedded `{ reviewerId, decision, remarks, decidedAt }` nullable), `createdAt`, `updatedAt`.
20. **`booking_history`** *(Append-Only)*: `_id`, `institutionId`, `bookingId`, `actorId`, `previousStatus`, `newStatus`, `notes`, `createdAt`.

### 2.6 AI, Notifications & Audit Collections (All Tenant-Scoped except `ai_model_versions`)
21. **`ai_model_versions`** *(Global)*: `_id`, `provider` (`google_gemini`), `modelName`, `featureKey`, `promptVersion`, `isActive`, `createdAt`.
22. **`ai_analyses`**: `_id`, `institutionId`, `complaintId`, `modelVersionId`, `featureKey`, `suggestedCategory`, `suggestedPriority`, `suggestedDepartmentId`, `rationale`, `rawStructuredOutput`, `latencyMs`, `status` (`completed`|`failed`), `feedback` (embedded `{ reviewerId, wasAccepted, correctedCategory, correctedPriority, notes, reviewedAt }` nullable), `createdAt`.
23. **`ai_predictions`**: `_id`, `institutionId`, `predictionType` (`recurring_issue`|`predictive_maintenance`|`utilisation_insight`), `targetEntityType`, `targetEntityId`, `summary`, `severity`, `evidenceCount`, `modelVersionId`, `dismissedAt`, `createdAt`.
24. **`notifications`**: `_id`, `institutionId`, `recipientId`, `type`, `title`, `message`, `entityType`, `entityId`, `isRead` (bool), `readAt`, `createdAt`.
25. **`audit_logs`** *(Append-Only)*: `_id`, `institutionId`, `actorId`, `action`, `entityType`, `entityId`, `changes`, `ipAddress`, `createdAt`.

---

## 3. Atomic Booking Concurrency Strategy

Because MongoDB does not have PostgreSQL's `btree_gist` range exclusion constraint, Civora prevents concurrent double-bookings using a **MongoDB Multi-Document ACID Transaction + Facility-Level Document Lock**:

1. **Transaction Boundary:** `bookingService.createBooking()` opens a MongoDB ClientSession and runs `session.withTransaction(...)`.
2. **Facility Write-Lock Acquisition:** The first operation inside the transaction executes:
   ```ts
   const facility = await facilitiesCol.findOneAndUpdate(
     { _id: facilityId, institutionId, archivedAt: null },
     { $inc: { bookingLockVersion: 1 } },
     { session, returnDocument: "after" }
   );
   ```
   In WiredTiger, updating `facility` acquires an **exclusive document-level write lock** on that specific `facility` document until the transaction commits or aborts. Two concurrent requests for the *same* facility cannot interleave their overlap checks: the second transaction receives a `WriteConflict` (`TransientTransactionError`) and retries or aborts cleanly, while requests for *different* facilities run in full parallel.
3. **Serialized Overlap Check:** Inside the same transaction, query `bookings`:
   ```ts
   const conflict = await bookingsCol.findOne({
     institutionId,
     facilityId,
     status: { $in: ["pending", "approved"] },
     startTime: { $lt: requestedEnd },
     endTime: { $gt: requestedStart },
   }, { session });
   ```
   If `conflict` is non-null → throw `ConflictError` (`409 BOOKING_CONFLICT`), aborting the transaction.
4. **Atomic Insert:** Insert into `bookings`, `booking_history`, `audit_logs`, and `notifications` within the same transaction and commit.

### Limitations & Verification (Mandatory Atlas M0 Gate)
- **Replica Set Requirement:** Multi-document transactions require a MongoDB Replica Set (provided by MongoDB Atlas M0 clusters `[Requires Current Verification]`).
- **M0 Free-Tier Transaction Verification:** Before relying on this design in Phase 8, Phase 3 integration tests **must** execute concurrent `Promise.all` booking requests directly against the actual **Atlas M0** cluster (`civora_test`) to verify transaction support, `WriteConflict` retry behavior, and acceptable latency.
- **Fallback Contingency:** If M0 shared-tier limits cause excessive `WriteConflict` retries, supplement with a unique-indexed `booking_slot_locks` collection (`{ institutionId: 1, facilityId: 1, slotStart: 1 }`) for 15/30-minute discrete booking slots.

---

## 4. Key Compound Indexes & Analytics Pipelines

- `complaints`: `{ institutionId: 1, status: 1, priority: 1, createdAt: -1 }`, `{ institutionId: 1, reporterId: 1, createdAt: -1 }`, `{ institutionId: 1, buildingId: 1, category: 1, createdAt: -1 }`
- `work_orders`: `{ institutionId: 1, assignedTo: 1, status: 1 }`
- `bookings`: `{ institutionId: 1, facilityId: 1, status: 1, startTime: 1, endTime: 1 }`, `{ institutionId: 1, requesterId: 1, startTime: -1 }`
- `assets`: `{ institutionId: 1, roomId: 1 }`, `{ institutionId: 1, departmentId: 1 }`
- `notifications`: `{ institutionId: 1, recipientId: 1, isRead: 1, createdAt: -1 }` (with partial filter `{ isRead: false }` for unread badge counts)
- `audit_logs`: `{ institutionId: 1, createdAt: -1 }`, `{ institutionId: 1, entityType: 1, entityId: 1 }`

**Analytics Aggregation Pipelines:** All dashboard KPIs, SLA durations, recurring-issue clusters (90-day `$match` + `$group` by `buildingId`/`category`), and facility utilisation percentages (`$sum` of approved/completed booking hours vs available hours) execute as tenant-scoped `$match: { institutionId }` first-stage aggregation pipelines.

---

## 5. PS-01 Requirement-to-Collection-to-API Traceability Matrix

| PS-01 ID | Requirement | MongoDB Collection(s) | Planned API / Service Entry |
| :--- | :--- | :--- | :--- |
| **INF-01..04** | Buildings, floors, rooms, facilities, map, directory | `campuses`, `buildings`, `floors`, `rooms`, `facilities` | `/api/infrastructure/*`, `/api/public/directory` |
| **CMP-01..06** | Complaint intake, photos, AI triage, assignment, SLA, recurring | `complaints`, `complaint_updates`, `work_orders`, `ai_analyses`, `ai_predictions` | `/api/complaints/*`, `/api/work-orders/*`, `/api/ai/*` |
| **AST-01..02** | Asset inventory, allocation, service history | `assets`, `asset_allocations`, `asset_history`, `maintenance_records`, `inspections` | `/api/assets/*`, `/api/inspections/*` |
| **UTL-01..03** | Facility booking, conflict prevention, utilisation | `bookings`, `booking_history`, `facilities`, `ai_predictions` | `/api/bookings/*`, `/api/analytics/utilisation` |
| **USR-01..04** | 4 roles, approvals, audit logs, notifications | `users`, `institution_memberships`, `user_invitations`, `audit_logs`, `notifications` | `/api/memberships/*`, `/api/notifications/*`, `/api/audit-logs` |
