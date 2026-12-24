import type { Db, Document } from "mongodb";
import type { Migration } from "./types";

async function ensureCollectionWithValidator(
  db: Db,
  name: string,
  validator: Document
): Promise<void> {
  const existing = await db.listCollections({ name }).toArray();
  if (existing.length === 0) {
    await db.createCollection(name, {
      validator,
      validationLevel: "strict",
      validationAction: "error",
    });
  } else {
    await db.command({
      collMod: name,
      validator,
      validationLevel: "strict",
      validationAction: "error",
    });
  }
}

function tenantValidator(extraRequired: string[] = [], extraProps: Document = {}): Document {
  return {
    $jsonSchema: {
      bsonType: "object",
      required: ["institutionId", "createdAt", ...extraRequired],
      properties: {
        institutionId: { bsonType: "objectId" },
        createdAt: { bsonType: "date" },
        ...extraProps,
      },
    },
  };
}

export const migration001CreateCollectionsAndValidators: Migration = {
  id: "20261224_001_create_collections_and_validators",
  description: "Create core Civora collections and server-side $jsonSchema validators",
  async up(db: Db) {
    await ensureCollectionWithValidator(db, "institutions", {
      $jsonSchema: {
        bsonType: "object",
        required: ["name", "slug", "code", "isDemo", "isPublicDirectoryVisible", "status", "createdAt"],
        properties: {
          name: { bsonType: "string" },
          slug: { bsonType: "string" },
          code: { bsonType: "string" },
          isDemo: { bsonType: "bool" },
          isPublicDirectoryVisible: { bsonType: "bool" },
          status: { enum: ["active", "suspended"] },
          createdAt: { bsonType: "date" },
        },
      },
    });

    await ensureCollectionWithValidator(db, "users", {
      $jsonSchema: {
        bsonType: "object",
        required: ["authProviderId", "email", "fullName", "createdAt"],
        properties: {
          authProviderId: { bsonType: "string" },
          email: { bsonType: "string" },
          fullName: { bsonType: "string" },
          createdAt: { bsonType: "date" },
        },
      },
    });

    await ensureCollectionWithValidator(
      db,
      "institution_memberships",
      tenantValidator(["userId", "role", "status"], {
        userId: { bsonType: "objectId" },
        role: { enum: ["student", "faculty", "maintenance", "admin"] },
        status: { enum: ["pending_approval", "active", "suspended"] },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "user_invitations",
      tenantValidator(["email", "role", "tokenHash", "expiresAt", "invitedBy"], {
        email: { bsonType: "string" },
        role: { enum: ["student", "faculty", "maintenance", "admin"] },
        tokenHash: { bsonType: "string" },
        expiresAt: { bsonType: "date" },
        invitedBy: { bsonType: "objectId" },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "campuses",
      tenantValidator(["name"], { name: { bsonType: "string" } })
    );

    await ensureCollectionWithValidator(
      db,
      "departments",
      tenantValidator(["name", "code", "type"], {
        name: { bsonType: "string" },
        code: { bsonType: "string" },
        type: { enum: ["academic", "operational"] },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "buildings",
      tenantValidator(["campusId", "name", "code", "isPublic", "status"], {
        campusId: { bsonType: "objectId" },
        name: { bsonType: "string" },
        code: { bsonType: "string" },
        isPublic: { bsonType: "bool" },
        status: { enum: ["active", "maintenance", "closed"] },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "floors",
      tenantValidator(["buildingId", "floorNumber", "label"], {
        buildingId: { bsonType: "objectId" },
        floorNumber: { bsonType: "int" },
        label: { bsonType: "string" },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "rooms",
      tenantValidator(["floorId", "buildingId", "roomNumber", "name", "roomType", "capacity"], {
        floorId: { bsonType: "objectId" },
        buildingId: { bsonType: "objectId" },
        roomNumber: { bsonType: "string" },
        name: { bsonType: "string" },
        roomType: {
          enum: [
            "classroom",
            "lab",
            "library",
            "hostel",
            "seminar_hall",
            "auditorium",
            "office",
            "common_area",
            "utility",
          ],
        },
        capacity: { bsonType: "int", minimum: 0 },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "facilities",
      tenantValidator(
        [
          "buildingId",
          "code",
          "name",
          "facilityType",
          "capacity",
          "availabilityStatus",
          "conditionStatus",
          "isPublic",
        ],
        {
          buildingId: { bsonType: "objectId" },
          code: { bsonType: "string" },
          name: { bsonType: "string" },
          facilityType: {
            enum: [
              "classroom",
              "lab",
              "library",
              "hostel",
              "seminar_hall",
              "auditorium",
              "common_area",
            ],
          },
          capacity: { bsonType: "int", minimum: 0 },
          availabilityStatus: {
            enum: ["available", "occupied", "maintenance", "closed"],
          },
          conditionStatus: {
            enum: ["good", "fair", "needs_repair", "critical"],
          },
          isPublic: { bsonType: "bool" },
        }
      )
    );

    await ensureCollectionWithValidator(
      db,
      "bookings",
      tenantValidator(
        ["facilityId", "requesterId", "title", "startTime", "endTime", "status"],
        {
          facilityId: { bsonType: "objectId" },
          requesterId: { bsonType: "objectId" },
          title: { bsonType: "string" },
          startTime: { bsonType: "date" },
          endTime: { bsonType: "date" },
          status: {
            enum: ["pending", "approved", "rejected", "cancelled", "completed"],
          },
        }
      )
    );

    await ensureCollectionWithValidator(
      db,
      "booking_slot_locks",
      tenantValidator(["facilityId", "slotStart", "bookingId"], {
        facilityId: { bsonType: "objectId" },
        slotStart: { bsonType: "date" },
        bookingId: { bsonType: "objectId" },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "audit_logs",
      tenantValidator(["action", "entityType", "entityId"], {
        action: { bsonType: "string" },
        entityType: { bsonType: "string" },
        entityId: { bsonType: "objectId" },
      })
    );

    await ensureCollectionWithValidator(
      db,
      "notifications",
      tenantValidator(["recipientId", "type", "title", "message", "isRead"], {
        recipientId: { bsonType: "objectId" },
        type: { bsonType: "string" },
        title: { bsonType: "string" },
        message: { bsonType: "string" },
        isRead: { bsonType: "bool" },
      })
    );
  },
};
