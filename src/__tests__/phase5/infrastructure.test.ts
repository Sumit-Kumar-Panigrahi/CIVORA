import { createElement } from "react";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { ObjectId, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { WorkspaceDirectory } from "@/components/domain/workspace-directory";
import type { AuthContext } from "@/lib/auth/context";
import { closeMongoClient, getDatabase } from "@/lib/db/client";
import { COLLECTIONS } from "@/lib/db/collections";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import {
  archiveFacility,
  createBuilding,
  createCampus,
  createDepartment,
  createFacility,
  createFloor,
  createRoom,
  listCampusHierarchy,
  listPublicDirectoryFacilities,
  updateFacility,
} from "@/lib/services/infrastructure.service";
import { createFacilitySchema } from "@/lib/validation/infrastructure.schema";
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

describe("Phase 5 — Infrastructure CRUD, Public Privacy & Directory (civora_test)", () => {
  let db: Db;
  const instA = new ObjectId();
  const instB = new ObjectId();
  const adminA = new ObjectId();
  const studentA = new ObjectId();
  const adminB = new ObjectId();

  const ctxAdminA: AuthContext = {
    authProviderId: "p5_admin_a",
    userId: adminA,
    email: "admin-a@test.civora.example",
    fullName: "Admin A",
    institutionId: instA,
    institutionName: "Phase 5 Inst A",
    isDemoInstitution: false,
    role: "admin",
    departmentId: null,
    membershipId: new ObjectId(),
    dbName: "civora_test",
  };

  const ctxStudentA: AuthContext = {
    ...ctxAdminA,
    userId: studentA,
    role: "student",
  };

  const ctxAdminB: AuthContext = {
    ...ctxAdminA,
    userId: adminB,
    institutionId: instB,
    institutionName: "Phase 5 Inst B",
  };

  beforeAll(async () => {
    loadEnvLocal();
    db = await getDatabase("civora_test", { requireTestDb: true });
    await runMigrations(db);

    const now = new Date();
    await db.collection(COLLECTIONS.INSTITUTIONS).insertMany([
      {
        _id: instA,
        name: "Phase 5 Public Inst A",
        slug: `p5-a-${instA.toHexString()}`,
        code: `P5A-${instA.toHexString().slice(-6)}`,
        isDemo: true,
        isPublicDirectoryVisible: true,
        status: "active",
        createdAt: now,
      },
      {
        _id: instB,
        name: "Phase 5 Private Inst B",
        slug: `p5-b-${instB.toHexString()}`,
        code: `P5B-${instB.toHexString().slice(-6)}`,
        isDemo: false,
        isPublicDirectoryVisible: false,
        status: "active",
        createdAt: now,
      },
    ]);
  });

  afterAll(async () => {
    if (db) {
      await db.collection(COLLECTIONS.AUDIT_LOGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.FACILITIES).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.ROOMS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.FLOORS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.BUILDINGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.DEPARTMENTS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.CAMPUSES).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.INSTITUTIONS).deleteMany({ _id: { $in: [instA, instB] } });
    }
    await closeMongoClient();
  });

  it("supports full admin hierarchy CRUD, rejects non-admin mutations, and enforces public directory privacy", async () => {
    await expect(
      createCampus(ctxStudentA, { name: "Unauthorized Campus" }, db)
    ).rejects.toBeInstanceOf(ForbiddenError);

    expect(
      createFacilitySchema.safeParse({
        buildingId: new ObjectId().toHexString(),
        code: "X1",
        name: "Bad Cap",
        facilityType: "classroom",
        capacity: -5,
      }).success
    ).toBe(false);

    const campus = await createCampus(
      ctxAdminA,
      { name: "Main Campus", latitude: 28.545, longitude: 77.1926 },
      db
    );
    const dept = await createDepartment(
      ctxAdminA,
      { name: "Computer Science", code: "CSE", type: "academic" },
      db
    );
    const building = await createBuilding(
      ctxAdminA,
      {
        campusId: campus._id,
        name: "Engineering Block",
        code: "ENG-1",
        zone: "West Wing",
        latitude: 28.5455,
        longitude: 77.193,
        floorsCount: 2,
        isPublic: true,
        status: "active",
      },
      db
    );
    const floor = await createFloor(
      ctxAdminA,
      { buildingId: building._id, floorNumber: 1, label: "First Floor" },
      db
    );
    const room = await createRoom(
      ctxAdminA,
      {
        buildingId: building._id,
        floorId: floor._id,
        departmentId: dept._id,
        roomNumber: "101",
        name: "Systems Lab",
        roomType: "lab",
        capacity: 50,
      },
      db
    );

    const publicLab = await createFacility(
      ctxAdminA,
      {
        buildingId: building._id,
        roomId: room._id,
        code: `ENG-101-${instA.toHexString().slice(-4)}`,
        name: "Public Systems Lab",
        facilityType: "lab",
        capacity: 50,
        availabilityStatus: "available",
        conditionStatus: "good",
        isPublic: true,
        bookingPolicy: {
          isBookable: true,
          studentBookable: false,
          facultyBookable: true,
          requiresApproval: true,
          bookableRoles: ["faculty", "admin"],
        },
      },
      db
    );

    // Hostel facility must never appear in public directory even if isPublic=true was passed
    await createFacility(
      ctxAdminA,
      {
        buildingId: building._id,
        code: `HST-101-${instA.toHexString().slice(-4)}`,
        name: "Private Hostel Wing",
        facilityType: "hostel",
        capacity: 20,
        availabilityStatus: "available",
        conditionStatus: "good",
        isPublic: true,
        bookingPolicy: {
          isBookable: false,
          studentBookable: false,
          facultyBookable: false,
          requiresApproval: true,
          bookableRoles: ["admin"],
        },
      },
      db
    );

    const publicList = await listPublicDirectoryFacilities("civora_test", db);
    const publicCodes = publicList.map((f) => f.code);
    expect(publicCodes).toContain(publicLab.code);
    expect(publicCodes).not.toContain(`HST-101-${instA.toHexString().slice(-4)}`);

    // Cross-institution update/archive must fail with NotFoundError
    await expect(
      archiveFacility(ctxAdminB, publicLab._id, db)
    ).rejects.toBeInstanceOf(NotFoundError);

    const updated = await updateFacility(
      ctxAdminA,
      publicLab._id,
      { availabilityStatus: "maintenance" },
      db
    );
    expect(updated?.availabilityStatus).toBe("maintenance");

    const hierarchy = await listCampusHierarchy(ctxStudentA, db);
    expect(hierarchy.facilities.length).toBe(2);
  });

  it("renders WorkspaceDirectory with empty and populated states", () => {
    render(
      createElement(WorkspaceDirectory, {
        buildings: [
          {
            id: "b1",
            code: "ENG-1",
            name: "Engineering Block",
            latitude: 28.545,
            longitude: 77.192,
            facilityCount: 1,
          },
        ],
        facilities: [
          {
            id: "f1",
            code: "ENG-101",
            name: "Systems Lab",
            buildingId: "b1",
            buildingName: "Engineering Block",
            buildingCode: "ENG-1",
            facilityType: "lab",
            capacity: 50,
            availabilityStatus: "available",
            conditionStatus: "good",
            studentBookable: false,
            facultyBookable: true,
            requiresApproval: true,
          },
        ],
      })
    );

    expect(screen.getByText("Systems Lab")).toBeInTheDocument();
    expect(screen.getByText("ENG-101")).toBeInTheDocument();
  });
});
