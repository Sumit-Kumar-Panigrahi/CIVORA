import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ObjectId, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { resolveAuthContext } from "@/lib/auth/context";
import {
  assertOwnershipOrAdmin,
  requireRole,
} from "@/lib/authorization/guards";
import { closeMongoClient, getDatabase, pingDatabase } from "@/lib/db/client";
import { COLLECTIONS } from "@/lib/db/collections";
import { BookingConflictError, StorageDisabledError } from "@/lib/errors";
import {
  AppendOnlyTenantRepository,
  TenantRepository,
  type TenantDocument,
} from "@/lib/repositories/tenant-repository";
import { recordAuditLog } from "@/lib/services/audit.service";
import { createBookingAtomic } from "@/lib/services/booking-lock";
import { getStorageProvider } from "@/lib/storage";
import { runMigrations } from "../../../scripts/db/migrate";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

interface TestCampusDoc extends TenantDocument {
  name: string;
}

describe("Phase 3 Stages 3.2–3.5 — Live Atlas M0 (civora_test) Verification", () => {
  let db: Db;
  const instA = new ObjectId();
  const instB = new ObjectId();
  const campusA = new ObjectId();
  const buildingA = new ObjectId();
  const facilityA = new ObjectId();
  const userActiveId = new ObjectId();
  const userPendingId = new ObjectId();
  const clerkActiveId = `test_clerk_active_${instA.toHexString()}`;
  const clerkPendingId = `test_clerk_pending_${instA.toHexString()}`;

  beforeAll(async () => {
    loadEnvLocal();
    db = await getDatabase("civora_test", { requireTestDb: true });
    await runMigrations(db);

    const now = new Date();
    await db.collection(COLLECTIONS.INSTITUTIONS).insertMany([
      {
        _id: instA,
        name: "Test Inst A",
        slug: `test-a-${instA.toHexString()}`,
        code: `TA-${instA.toHexString().slice(-6)}`,
        isDemo: false,
        isPublicDirectoryVisible: false,
        status: "active",
        createdAt: now,
      },
      {
        _id: instB,
        name: "Test Inst B",
        slug: `test-b-${instB.toHexString()}`,
        code: `TB-${instB.toHexString().slice(-6)}`,
        isDemo: false,
        isPublicDirectoryVisible: false,
        status: "active",
        createdAt: now,
      },
    ]);

    await db.collection(COLLECTIONS.USERS).insertMany([
      {
        _id: userActiveId,
        authProviderId: clerkActiveId,
        email: `active-${instA.toHexString()}@test.civora.example`,
        fullName: "Test Active Faculty",
        createdAt: now,
      },
      {
        _id: userPendingId,
        authProviderId: clerkPendingId,
        email: `pending-${instA.toHexString()}@test.civora.example`,
        fullName: "Test Pending Student",
        createdAt: now,
      },
    ]);

    await db.collection(COLLECTIONS.INSTITUTION_MEMBERSHIPS).insertMany([
      {
        _id: new ObjectId(),
        institutionId: instA,
        userId: userActiveId,
        role: "faculty",
        status: "active",
        createdAt: now,
      },
      {
        _id: new ObjectId(),
        institutionId: instA,
        userId: userPendingId,
        role: "student",
        status: "pending_approval",
        createdAt: now,
      },
    ]);

    await db.collection(COLLECTIONS.CAMPUSES).insertOne({
      _id: campusA,
      institutionId: instA,
      name: `Test Campus ${instA.toHexString()}`,
      createdAt: now,
    });

    await db.collection(COLLECTIONS.BUILDINGS).insertOne({
      _id: buildingA,
      institutionId: instA,
      campusId: campusA,
      name: "Test Building A",
      code: `TB-${instA.toHexString().slice(-6)}`,
      isPublic: false,
      status: "active",
      createdAt: now,
    });

    await db.collection(COLLECTIONS.FACILITIES).insertOne({
      _id: facilityA,
      institutionId: instA,
      buildingId: buildingA,
      code: `FAC-${instA.toHexString().slice(-6)}`,
      name: "Test Seminar Hall",
      facilityType: "seminar_hall",
      capacity: 40,
      availabilityStatus: "available",
      conditionStatus: "good",
      isPublic: false,
      bookingLockVersion: 0,
      archivedAt: null,
      createdAt: now,
    });
  });

  afterAll(async () => {
    if (db) {
      await db.collection(COLLECTIONS.BOOKINGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.AUDIT_LOGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.FACILITIES).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.BUILDINGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.CAMPUSES).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.INSTITUTION_MEMBERSHIPS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.USERS).deleteMany({ _id: { $in: [userActiveId, userPendingId] } });
      await db.collection(COLLECTIONS.INSTITUTIONS).deleteMany({ _id: { $in: [instA, instB] } });
    }
    await closeMongoClient();
  });

  it("pings Atlas M0 civora_test and confirms migration idempotency", async () => {
    const ping = await pingDatabase("civora_test", { requireTestDb: true });
    expect(ping.ok).toBe(true);
    expect(ping.database).toBe("civora_test");

    const secondRun = await runMigrations(db);
    expect(secondRun.applied).toEqual([]);
    expect(secondRun.skipped.length).toBeGreaterThanOrEqual(2);
  });

  it("enforces $jsonSchema validation requiring institutionId on tenant collections", async () => {
    await expect(
      db.collection(COLLECTIONS.CAMPUSES).insertOne({
        name: "Invalid Missing Tenant",
        createdAt: new Date(),
      })
    ).rejects.toThrow();
  });

  it("enforces strict cross-institution isolation in TenantRepository", async () => {
    const repoA = new TenantRepository<TestCampusDoc>(
      COLLECTIONS.CAMPUSES,
      { institutionId: instA, dbName: "civora_test" },
      db
    );
    const repoB = new TenantRepository<TestCampusDoc>(
      COLLECTIONS.CAMPUSES,
      { institutionId: instB, dbName: "civora_test" },
      db
    );

    expect(await repoA.findById(campusA)).not.toBeNull();
    expect(await repoB.findById(campusA)).toBeNull();
    expect(await repoB.findMany({})).toHaveLength(0);
    expect(
      await repoB.updateOneById(campusA, { $set: { name: "Hijacked" } })
    ).toBe(false);

    const aggB = await repoB.aggregate([{ $match: { _id: campusA } }]);
    expect(aggB).toHaveLength(0);
  });

  it("writes append-only audit logs and blocks update/delete on AppendOnlyTenantRepository", async () => {
    const log = await recordAuditLog(
      { institutionId: instA, userId: userActiveId, dbName: "civora_test" },
      {
        action: "test.audit",
        entityType: "campus",
        entityId: campusA,
      },
      { db }
    );
    expect(log.institutionId.equals(instA)).toBe(true);

    const appendRepo = new AppendOnlyTenantRepository(
      COLLECTIONS.AUDIT_LOGS,
      { institutionId: instA, dbName: "civora_test" },
      db
    );
    expect((appendRepo as unknown as Record<string, unknown>).updateOneById).toBeUndefined();
    expect((appendRepo as unknown as Record<string, unknown>).deleteOne).toBeUndefined();
  });

  it("verifies Clerk auth resolution, pending denial, and role guards", async () => {
    await expect(
      resolveAuthContext({
        dbName: "civora_test",
        getClerkAuth: async () => ({ userId: null }),
      })
    ).rejects.toThrow(/Authentication is required/);

    await expect(
      resolveAuthContext({
        dbName: "civora_test",
        getClerkAuth: async () => ({ userId: clerkPendingId }),
      })
    ).rejects.toThrow(/pending administrator approval/);

    const ctx = await resolveAuthContext({
      dbName: "civora_test",
      getClerkAuth: async () => ({ userId: clerkActiveId }),
    });
    expect(ctx.role).toBe("faculty");
    expect(ctx.institutionId.equals(instA)).toBe(true);

    expect(() => requireRole(ctx, ["admin"])).toThrow(/not authorized/);
    expect(() => assertOwnershipOrAdmin(ctx, userPendingId)).toThrow(
      /another user's record/
    );
  });

  it("returns DisabledStorageProvider cleanly without AWS/R2 credentials", async () => {
    const storage = getStorageProvider();
    expect(storage.isEnabled).toBe(false);
    await expect(
      storage.createPresignedUploadUrl({
        institutionId: instA.toHexString(),
        domain: "complaints",
        entityId: new ObjectId().toHexString(),
        mimeType: "image/jpeg",
        fileSizeBytes: 1024,
      })
    ).rejects.toBeInstanceOf(StorageDisabledError);
  });

  it("prevents concurrent double-bookings on live Atlas M0 (1 success + 1 409 BOOKING_CONFLICT)", async () => {
    const start = new Date("2027-01-15T10:00:00.000Z");
    const end = new Date("2027-01-15T11:00:00.000Z");

    const results = await Promise.allSettled([
      createBookingAtomic(
        { institutionId: instA, userId: userActiveId, dbName: "civora_test" },
        {
          facilityId: facilityA,
          title: "Concurrent Booking 1",
          purpose: "Concurrency test",
          expectedAttendees: 20,
          startTime: start,
          endTime: end,
        }
      ),
      createBookingAtomic(
        { institutionId: instA, userId: userActiveId, dbName: "civora_test" },
        {
          facilityId: facilityA,
          title: "Concurrent Booking 2",
          purpose: "Concurrency test",
          expectedAttendees: 20,
          startTime: new Date("2027-01-15T10:30:00.000Z"),
          endTime: new Date("2027-01-15T11:30:00.000Z"),
        }
      ),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    if (rejected[0]?.status === "rejected") {
      expect(rejected[0].reason).toBeInstanceOf(BookingConflictError);
    }

    const persistedCount = await db
      .collection(COLLECTIONS.BOOKINGS)
      .countDocuments({ institutionId: instA, facilityId: facilityA });
    expect(persistedCount).toBe(1);
  });
});
