import type { Db } from "mongodb";
import type { Migration } from "./types";

export const migration002CreateIndexes: Migration = {
  id: "20261224_002_create_indexes",
  description: "Create unique, compound, and tenant-scoped indexes",
  async up(db: Db) {
    // Institutions & Users
    await db.collection("institutions").createIndex({ slug: 1 }, { unique: true });
    await db.collection("institutions").createIndex({ code: 1 }, { unique: true });
    await db.collection("users").createIndex({ authProviderId: 1 }, { unique: true });
    await db.collection("users").createIndex({ email: 1 }, { unique: true });

    // Memberships & Invitations
    await db
      .collection("institution_memberships")
      .createIndex({ institutionId: 1, userId: 1 }, { unique: true });
    await db
      .collection("institution_memberships")
      .createIndex({ institutionId: 1, status: 1, role: 1 });
    await db
      .collection("user_invitations")
      .createIndex({ tokenHash: 1 }, { unique: true });
    await db
      .collection("user_invitations")
      .createIndex({ institutionId: 1, email: 1 });

    // Infrastructure Hierarchy
    await db
      .collection("campuses")
      .createIndex({ institutionId: 1, name: 1 }, { unique: true });
    await db
      .collection("departments")
      .createIndex({ institutionId: 1, code: 1 }, { unique: true });
    await db
      .collection("buildings")
      .createIndex({ institutionId: 1, code: 1 }, { unique: true });
    await db
      .collection("buildings")
      .createIndex({ institutionId: 1, isPublic: 1, archivedAt: 1 });
    await db
      .collection("floors")
      .createIndex({ institutionId: 1, buildingId: 1, floorNumber: 1 }, { unique: true });
    await db
      .collection("rooms")
      .createIndex({ institutionId: 1, floorId: 1, roomNumber: 1 }, { unique: true });
    await db
      .collection("facilities")
      .createIndex({ institutionId: 1, code: 1 }, { unique: true });
    await db
      .collection("facilities")
      .createIndex({ institutionId: 1, buildingId: 1, isPublic: 1, archivedAt: 1 });

    // Bookings & Concurrency Slot Locks
    await db
      .collection("bookings")
      .createIndex({ institutionId: 1, facilityId: 1, status: 1, startTime: 1, endTime: 1 });
    await db
      .collection("bookings")
      .createIndex({ institutionId: 1, requesterId: 1, startTime: -1 });
    await db
      .collection("booking_slot_locks")
      .createIndex({ institutionId: 1, facilityId: 1, slotStart: 1 }, { unique: true });

    // Audit & Notifications
    await db
      .collection("audit_logs")
      .createIndex({ institutionId: 1, createdAt: -1 });
    await db
      .collection("audit_logs")
      .createIndex({ institutionId: 1, entityType: 1, entityId: 1 });
    await db
      .collection("notifications")
      .createIndex({ institutionId: 1, recipientId: 1, isRead: 1, createdAt: -1 });
  },
};
