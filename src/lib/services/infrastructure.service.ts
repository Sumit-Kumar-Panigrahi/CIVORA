import "server-only";
import type { Db, ObjectId } from "mongodb";
import type { AuthContext, InstitutionDocument } from "@/lib/auth/context";
import { requireInstitutionAdmin } from "@/lib/authorization/guards";
import { COLLECTIONS, getCollection } from "@/lib/db/collections";
import type { DatabaseName } from "@/lib/env";
import { NotFoundError, ValidationError } from "@/lib/errors";
import {
  TenantRepository,
  type TenantDocument,
} from "@/lib/repositories/tenant-repository";
import { recordAuditLog } from "@/lib/services/audit.service";

export interface CampusDocument extends TenantDocument {
  name: string;
  address?: string | null;
  geo?: { latitude: number; longitude: number } | null;
  archivedAt?: Date | null;
}

export interface DepartmentDocument extends TenantDocument {
  name: string;
  code: string;
  type: "academic" | "operational";
  archivedAt?: Date | null;
}

export interface BuildingDocument extends TenantDocument {
  campusId: ObjectId;
  name: string;
  code: string;
  zone?: string | null;
  geo?: { latitude: number; longitude: number } | null;
  floorsCount: number;
  isPublic: boolean;
  status: "active" | "maintenance" | "closed";
  archivedAt?: Date | null;
}

export interface FloorDocument extends TenantDocument {
  buildingId: ObjectId;
  floorNumber: number;
  label: string;
  archivedAt?: Date | null;
}

export interface RoomDocument extends TenantDocument {
  buildingId: ObjectId;
  floorId: ObjectId;
  departmentId?: ObjectId | null;
  roomNumber: string;
  name: string;
  roomType: string;
  capacity: number;
  archivedAt?: Date | null;
}

export interface FacilityBookingPolicy {
  isBookable: boolean;
  studentBookable: boolean;
  facultyBookable: boolean;
  requiresApproval: boolean;
  bookableRoles: Array<"student" | "faculty" | "admin">;
}

export interface FacilityDocument extends TenantDocument {
  buildingId: ObjectId;
  roomId?: ObjectId | null;
  code: string;
  name: string;
  facilityType: string;
  capacity: number;
  availabilityStatus: "available" | "occupied" | "maintenance" | "closed";
  conditionStatus: "good" | "fair" | "needs_repair" | "critical";
  isPublic: boolean;
  summary?: string | null;
  equipment?: string[];
  bookingPolicy: FacilityBookingPolicy;
  bookingLockVersion: number;
  archivedAt?: Date | null;
}

export async function listCampusHierarchy(ctx: AuthContext, db?: Db) {
  const [campuses, departments, buildings, floors, rooms, facilities] =
    await Promise.all([
      new TenantRepository<CampusDocument>(COLLECTIONS.CAMPUSES, ctx, db).findMany(
        { archivedAt: null },
        { sort: { name: 1 } }
      ),
      new TenantRepository<DepartmentDocument>(
        COLLECTIONS.DEPARTMENTS,
        ctx,
        db
      ).findMany({ archivedAt: null }, { sort: { name: 1 } }),
      new TenantRepository<BuildingDocument>(
        COLLECTIONS.BUILDINGS,
        ctx,
        db
      ).findMany({ archivedAt: null }, { sort: { name: 1 } }),
      new TenantRepository<FloorDocument>(COLLECTIONS.FLOORS, ctx, db).findMany(
        { archivedAt: null },
        { sort: { floorNumber: 1 } }
      ),
      new TenantRepository<RoomDocument>(COLLECTIONS.ROOMS, ctx, db).findMany(
        { archivedAt: null },
        { sort: { roomNumber: 1 } }
      ),
      new TenantRepository<FacilityDocument>(
        COLLECTIONS.FACILITIES,
        ctx,
        db
      ).findMany({ archivedAt: null }, { sort: { name: 1 } }),
    ]);

  return { campuses, departments, buildings, floors, rooms, facilities };
}

export async function createCampus(
  ctx: AuthContext,
  input: {
    name: string;
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<CampusDocument>(COLLECTIONS.CAMPUSES, ctx, db);
  const doc = await repo.insertOne({
    name: input.name,
    address: input.address ?? null,
    geo:
      input.latitude != null && input.longitude != null
        ? { latitude: input.latitude, longitude: input.longitude }
        : null,
    archivedAt: null,
    updatedAt: new Date(),
  });
  await recordAuditLog(
    ctx,
    { action: "campus.created", entityType: "campus", entityId: doc._id },
    { db }
  );
  return doc;
}

export async function createDepartment(
  ctx: AuthContext,
  input: { name: string; code: string; type: "academic" | "operational" },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<DepartmentDocument>(
    COLLECTIONS.DEPARTMENTS,
    ctx,
    db
  );
  const doc = await repo.insertOne({
    name: input.name,
    code: input.code,
    type: input.type,
    archivedAt: null,
    updatedAt: new Date(),
  });
  await recordAuditLog(
    ctx,
    {
      action: "department.created",
      entityType: "department",
      entityId: doc._id,
      changes: { code: doc.code },
    },
    { db }
  );
  return doc;
}

export async function createBuilding(
  ctx: AuthContext,
  input: {
    campusId: ObjectId;
    name: string;
    code: string;
    zone?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    floorsCount: number;
    isPublic: boolean;
    status: "active" | "maintenance" | "closed";
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const campus = await new TenantRepository<CampusDocument>(
    COLLECTIONS.CAMPUSES,
    ctx,
    db
  ).findById(input.campusId);
  if (!campus) {
    throw new NotFoundError("Parent campus not found in this institution.");
  }

  const repo = new TenantRepository<BuildingDocument>(
    COLLECTIONS.BUILDINGS,
    ctx,
    db
  );
  const doc = await repo.insertOne({
    campusId: input.campusId,
    name: input.name,
    code: input.code,
    zone: input.zone ?? null,
    geo:
      input.latitude != null && input.longitude != null
        ? { latitude: input.latitude, longitude: input.longitude }
        : null,
    floorsCount: input.floorsCount,
    isPublic: input.isPublic,
    status: input.status,
    archivedAt: null,
    updatedAt: new Date(),
  });
  await recordAuditLog(
    ctx,
    {
      action: "building.created",
      entityType: "building",
      entityId: doc._id,
      changes: { code: doc.code, isPublic: doc.isPublic },
    },
    { db }
  );
  return doc;
}

export async function updateBuilding(
  ctx: AuthContext,
  buildingId: ObjectId,
  patch: {
    name?: string;
    zone?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    isPublic?: boolean;
    status?: "active" | "maintenance" | "closed";
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<BuildingDocument>(
    COLLECTIONS.BUILDINGS,
    ctx,
    db
  );
  const updateSet: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.name !== undefined) updateSet.name = patch.name;
  if (patch.zone !== undefined) updateSet.zone = patch.zone;
  if (patch.isPublic !== undefined) updateSet.isPublic = patch.isPublic;
  if (patch.status !== undefined) updateSet.status = patch.status;
  if (patch.latitude != null && patch.longitude != null) {
    updateSet.geo = { latitude: patch.latitude, longitude: patch.longitude };
  }

  const matched = await repo.updateOneById(buildingId, { $set: updateSet });
  if (!matched) {
    throw new NotFoundError("Building not found in this institution.");
  }
  await recordAuditLog(
    ctx,
    {
      action: "building.updated",
      entityType: "building",
      entityId: buildingId,
      changes: patch,
    },
    { db }
  );
  return repo.findById(buildingId);
}

export async function archiveBuilding(
  ctx: AuthContext,
  buildingId: ObjectId,
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<BuildingDocument>(
    COLLECTIONS.BUILDINGS,
    ctx,
    db
  );
  const now = new Date();
  const matched = await repo.updateOneById(buildingId, {
    $set: { archivedAt: now, updatedAt: now, isPublic: false },
  });
  if (!matched) {
    throw new NotFoundError("Building not found in this institution.");
  }
  await recordAuditLog(
    ctx,
    { action: "building.archived", entityType: "building", entityId: buildingId },
    { db }
  );
}

export async function createFloor(
  ctx: AuthContext,
  input: { buildingId: ObjectId; floorNumber: number; label: string },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const building = await new TenantRepository<BuildingDocument>(
    COLLECTIONS.BUILDINGS,
    ctx,
    db
  ).findById(input.buildingId);
  if (!building) {
    throw new NotFoundError("Parent building not found in this institution.");
  }

  const repo = new TenantRepository<FloorDocument>(COLLECTIONS.FLOORS, ctx, db);
  const doc = await repo.insertOne({
    buildingId: input.buildingId,
    floorNumber: input.floorNumber,
    label: input.label,
    archivedAt: null,
    updatedAt: new Date(),
  });
  await recordAuditLog(
    ctx,
    { action: "floor.created", entityType: "floor", entityId: doc._id },
    { db }
  );
  return doc;
}

export async function createRoom(
  ctx: AuthContext,
  input: {
    buildingId: ObjectId;
    floorId: ObjectId;
    departmentId?: ObjectId | null;
    roomNumber: string;
    name: string;
    roomType: string;
    capacity: number;
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const floor = await new TenantRepository<FloorDocument>(
    COLLECTIONS.FLOORS,
    ctx,
    db
  ).findById(input.floorId);
  if (!floor || !floor.buildingId.equals(input.buildingId)) {
    throw new ValidationError("Floor does not belong to the specified building.");
  }

  const repo = new TenantRepository<RoomDocument>(COLLECTIONS.ROOMS, ctx, db);
  const doc = await repo.insertOne({
    buildingId: input.buildingId,
    floorId: input.floorId,
    departmentId: input.departmentId ?? null,
    roomNumber: input.roomNumber,
    name: input.name,
    roomType: input.roomType,
    capacity: input.capacity,
    archivedAt: null,
    updatedAt: new Date(),
  });
  await recordAuditLog(
    ctx,
    { action: "room.created", entityType: "room", entityId: doc._id },
    { db }
  );
  return doc;
}

export async function createFacility(
  ctx: AuthContext,
  input: {
    buildingId: ObjectId;
    roomId?: ObjectId | null;
    code: string;
    name: string;
    facilityType: string;
    capacity: number;
    availabilityStatus: "available" | "occupied" | "maintenance" | "closed";
    conditionStatus: "good" | "fair" | "needs_repair" | "critical";
    isPublic: boolean;
    summary?: string | null;
    equipment?: string[];
    bookingPolicy: FacilityBookingPolicy;
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const building = await new TenantRepository<BuildingDocument>(
    COLLECTIONS.BUILDINGS,
    ctx,
    db
  ).findById(input.buildingId);
  if (!building) {
    throw new NotFoundError("Parent building not found in this institution.");
  }

  // Never allow hostel facilities to be marked public in the public directory
  const safeIsPublic = input.facilityType === "hostel" ? false : input.isPublic;

  const repo = new TenantRepository<FacilityDocument>(
    COLLECTIONS.FACILITIES,
    ctx,
    db
  );
  const doc = await repo.insertOne({
    buildingId: input.buildingId,
    roomId: input.roomId ?? null,
    code: input.code,
    name: input.name,
    facilityType: input.facilityType,
    capacity: input.capacity,
    availabilityStatus: input.availabilityStatus,
    conditionStatus: input.conditionStatus,
    isPublic: safeIsPublic,
    summary: input.summary ?? null,
    equipment: input.equipment ?? [],
    bookingPolicy: input.bookingPolicy,
    bookingLockVersion: 0,
    archivedAt: null,
    updatedAt: new Date(),
  });

  await recordAuditLog(
    ctx,
    {
      action: "facility.created",
      entityType: "facility",
      entityId: doc._id,
      changes: { code: doc.code, isPublic: doc.isPublic },
    },
    { db }
  );
  return doc;
}

export async function updateFacility(
  ctx: AuthContext,
  facilityId: ObjectId,
  patch: {
    name?: string;
    capacity?: number;
    availabilityStatus?: "available" | "occupied" | "maintenance" | "closed";
    conditionStatus?: "good" | "fair" | "needs_repair" | "critical";
    isPublic?: boolean;
    summary?: string | null;
    bookingPolicy?: FacilityBookingPolicy;
  },
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<FacilityDocument>(
    COLLECTIONS.FACILITIES,
    ctx,
    db
  );
  const existing = await repo.findById(facilityId);
  if (!existing) {
    throw new NotFoundError("Facility not found in this institution.");
  }

  const updateSet: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.name !== undefined) updateSet.name = patch.name;
  if (patch.capacity !== undefined) updateSet.capacity = patch.capacity;
  if (patch.availabilityStatus !== undefined)
    updateSet.availabilityStatus = patch.availabilityStatus;
  if (patch.conditionStatus !== undefined)
    updateSet.conditionStatus = patch.conditionStatus;
  if (patch.summary !== undefined) updateSet.summary = patch.summary;
  if (patch.bookingPolicy !== undefined)
    updateSet.bookingPolicy = patch.bookingPolicy;
  if (patch.isPublic !== undefined) {
    updateSet.isPublic =
      existing.facilityType === "hostel" ? false : patch.isPublic;
  }

  await repo.updateOneById(facilityId, { $set: updateSet });
  await recordAuditLog(
    ctx,
    {
      action: "facility.updated",
      entityType: "facility",
      entityId: facilityId,
      changes: patch,
    },
    { db }
  );
  return repo.findById(facilityId);
}

export async function archiveFacility(
  ctx: AuthContext,
  facilityId: ObjectId,
  db?: Db
) {
  requireInstitutionAdmin(ctx);
  const repo = new TenantRepository<FacilityDocument>(
    COLLECTIONS.FACILITIES,
    ctx,
    db
  );
  const now = new Date();
  const matched = await repo.updateOneById(facilityId, {
    $set: {
      archivedAt: now,
      updatedAt: now,
      availabilityStatus: "closed",
      isPublic: false,
    },
  });
  if (!matched) {
    throw new NotFoundError("Facility not found in this institution.");
  }
  await recordAuditLog(
    ctx,
    { action: "facility.archived", entityType: "facility", entityId: facilityId },
    { db }
  );
}

/**
 * Public-safe campus directory query.
 * Exposes ONLY public-safe facilities (never hostels, private rooms, or personal data)
 * belonging to active institutions that opted into public directory visibility.
 */
export async function listPublicDirectoryFacilities(
  dbName?: DatabaseName,
  db?: Db
) {
  const instCol = db
    ? db.collection<InstitutionDocument>(COLLECTIONS.INSTITUTIONS)
    : await getCollection<InstitutionDocument>(COLLECTIONS.INSTITUTIONS, dbName);
  const bldCol = db
    ? db.collection<BuildingDocument>(COLLECTIONS.BUILDINGS)
    : await getCollection<BuildingDocument>(COLLECTIONS.BUILDINGS, dbName);
  const facCol = db
    ? db.collection<FacilityDocument>(COLLECTIONS.FACILITIES)
    : await getCollection<FacilityDocument>(COLLECTIONS.FACILITIES, dbName);

  const publicInsts = await instCol
    .find({ status: "active", isPublicDirectoryVisible: true })
    .project<{ _id: ObjectId; name: string; isDemo: boolean }>({
      _id: 1,
      name: 1,
      isDemo: 1,
    })
    .toArray();

  if (publicInsts.length === 0) return [];
  const instIds = publicInsts.map((i) => i._id);
  const instMap = new Map(publicInsts.map((i) => [i._id.toHexString(), i]));

  const publicBuildings = await bldCol
    .find({
      institutionId: { $in: instIds },
      isPublic: true,
      archivedAt: null,
    })
    .toArray();
  if (publicBuildings.length === 0) return [];

  const bldIds = publicBuildings.map((b) => b._id);
  const bldMap = new Map(publicBuildings.map((b) => [b._id.toHexString(), b]));

  const publicFacilities = await facCol
    .find({
      institutionId: { $in: instIds },
      buildingId: { $in: bldIds },
      isPublic: true,
      facilityType: { $ne: "hostel" },
      archivedAt: null,
    })
    .sort({ name: 1 })
    .toArray();

  return publicFacilities.map((f) => {
    const inst = instMap.get(f.institutionId.toHexString());
    const bld = bldMap.get(f.buildingId.toHexString());
    return {
      id: f._id.toHexString(),
      institutionName: inst?.name ?? "Demo Campus",
      isDemo: inst?.isDemo ?? false,
      code: f.code,
      name: f.name,
      buildingName: bld?.name ?? "",
      buildingCode: bld?.code ?? "",
      zone: bld?.zone ?? null,
      geo: bld?.geo ?? null,
      facilityType: f.facilityType,
      capacity: f.capacity,
      availabilityStatus: f.availabilityStatus,
      conditionStatus: f.conditionStatus,
      studentBookable: f.bookingPolicy?.studentBookable ?? false,
      facultyBookable: f.bookingPolicy?.facultyBookable ?? true,
      summary: f.summary ?? null,
      equipment: f.equipment ?? [],
    };
  });
}
