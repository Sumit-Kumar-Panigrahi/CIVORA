import { ObjectId } from "mongodb";
import { z } from "zod";
import { ValidationError } from "@/lib/errors";

export const USER_ROLES = [
  "student",
  "faculty",
  "maintenance",
  "admin",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const MEMBERSHIP_STATUSES = [
  "pending_approval",
  "active",
  "suspended",
] as const;

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const objectIdStringSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Must be a valid 24-character ObjectId");

export function toObjectId(id: string, fieldName = "id"): ObjectId {
  if (!ObjectId.isValid(id) || !/^[0-9a-fA-F]{24}$/.test(id)) {
    throw new ValidationError(`Invalid ${fieldName} format.`, [
      { field: fieldName, message: "Must be a valid 24-character ObjectId" },
    ]);
  }
  return new ObjectId(id);
}

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
