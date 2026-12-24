import { z } from "zod";
import { objectIdStringSchema } from "@/lib/validation/common";

export const SELF_REGISTER_ROLES = ["student", "faculty"] as const;

export const onboardingSchema = z.object({
  institutionId: objectIdStringSchema,
  requestedRole: z.enum(SELF_REGISTER_ROLES, {
    error: "Self-registration is restricted to student or faculty roles.",
  }),
  fullName: z.string().trim().min(2).max(120),
  departmentId: objectIdStringSchema.optional().nullable(),
});

export const createInvitationSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  role: z.enum(["faculty", "maintenance", "admin"]),
  departmentId: objectIdStringSchema.optional().nullable(),
  expiresInDays: z.coerce.number().int().min(1).max(30).default(7),
});

export const acceptInviteSchema = z.object({
  token: z.string().trim().min(16).max(256),
});

export const updateMembershipSchema = z.object({
  status: z.enum(["pending_approval", "active", "suspended"]).optional(),
  role: z.enum(["student", "faculty", "maintenance", "admin"]).optional(),
  departmentId: objectIdStringSchema.optional().nullable(),
});
