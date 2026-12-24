import { z } from "zod";
import { objectIdStringSchema } from "@/lib/validation/common";

export const FACILITY_TYPES = [
  "classroom",
  "lab",
  "library",
  "hostel",
  "seminar_hall",
  "auditorium",
  "common_area",
] as const;

export const ROOM_TYPES = [
  ...FACILITY_TYPES,
  "office",
  "utility",
] as const;

export const AVAILABILITY_STATUSES = [
  "available",
  "occupied",
  "maintenance",
  "closed",
] as const;

export const CONDITION_STATUSES = [
  "good",
  "fair",
  "needs_repair",
  "critical",
] as const;

export const BUILDING_STATUSES = ["active", "maintenance", "closed"] as const;

export const bookingPolicySchema = z.object({
  isBookable: z.boolean().default(false),
  studentBookable: z.boolean().default(false),
  facultyBookable: z.boolean().default(true),
  requiresApproval: z.boolean().default(true),
  bookableRoles: z
    .array(z.enum(["student", "faculty", "admin"]))
    .default(["faculty", "admin"]),
});

export const createCampusSchema = z.object({
  name: z.string().trim().min(2).max(120),
  address: z.string().trim().max(240).optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
});

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(24).toUpperCase(),
  type: z.enum(["academic", "operational"]),
});

export const createBuildingSchema = z.object({
  campusId: objectIdStringSchema,
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().min(2).max(24).toUpperCase(),
  zone: z.string().trim().max(80).optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  floorsCount: z.coerce.number().int().min(1).max(100).default(1),
  isPublic: z.boolean().default(false),
  status: z.enum(BUILDING_STATUSES).default("active"),
});

export const updateBuildingSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  zone: z.string().trim().max(80).optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  isPublic: z.boolean().optional(),
  status: z.enum(BUILDING_STATUSES).optional(),
});

export const createFloorSchema = z.object({
  buildingId: objectIdStringSchema,
  floorNumber: z.coerce.number().int().min(-10).max(150),
  label: z.string().trim().min(1).max(60),
});

export const createRoomSchema = z.object({
  buildingId: objectIdStringSchema,
  floorId: objectIdStringSchema,
  departmentId: objectIdStringSchema.optional().nullable(),
  roomNumber: z.string().trim().min(1).max(32),
  name: z.string().trim().min(2).max(120),
  roomType: z.enum(ROOM_TYPES),
  capacity: z.coerce.number().int().min(0).max(5000).default(0),
});

export const createFacilitySchema = z.object({
  buildingId: objectIdStringSchema,
  roomId: objectIdStringSchema.optional().nullable(),
  code: z.string().trim().min(2).max(32).toUpperCase(),
  name: z.string().trim().min(2).max(140),
  facilityType: z.enum(FACILITY_TYPES),
  capacity: z.coerce.number().int().min(0).max(5000).default(0),
  availabilityStatus: z.enum(AVAILABILITY_STATUSES).default("available"),
  conditionStatus: z.enum(CONDITION_STATUSES).default("good"),
  isPublic: z.boolean().default(false),
  summary: z.string().trim().max(400).optional().nullable(),
  equipment: z.array(z.string().trim().min(1).max(60)).max(25).default([]),
  bookingPolicy: bookingPolicySchema.default({
    isBookable: false,
    studentBookable: false,
    facultyBookable: true,
    requiresApproval: true,
    bookableRoles: ["faculty", "admin"],
  }),
});

export const updateFacilitySchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  capacity: z.coerce.number().int().min(0).max(5000).optional(),
  availabilityStatus: z.enum(AVAILABILITY_STATUSES).optional(),
  conditionStatus: z.enum(CONDITION_STATUSES).optional(),
  isPublic: z.boolean().optional(),
  summary: z.string().trim().max(400).optional().nullable(),
  bookingPolicy: bookingPolicySchema.optional(),
});
