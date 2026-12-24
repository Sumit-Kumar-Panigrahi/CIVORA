import "server-only";
import type { ObjectId } from "mongodb";
import type { DatabaseName } from "@/lib/env";
import {
  resolveAuthContext,
  type AuthContext,
  type RawClerkIdentity,
} from "@/lib/auth/context";
import { ForbiddenError } from "@/lib/errors";
import type { UserRole } from "@/lib/validation/common";

export function requireRole(
  ctx: AuthContext,
  allowedRoles: readonly UserRole[]
): void {
  if (!allowedRoles.includes(ctx.role)) {
    throw new ForbiddenError(
      `Role "${ctx.role}" is not authorized for this operation.`
    );
  }
}

export async function requireAuthContext(
  allowedRoles?: readonly UserRole[],
  options?: {
    dbName?: DatabaseName;
    getClerkAuth?: () => Promise<RawClerkIdentity>;
  }
): Promise<AuthContext> {
  const ctx = await resolveAuthContext(options);
  if (allowedRoles && allowedRoles.length > 0) {
    requireRole(ctx, allowedRoles);
  }
  return ctx;
}

export function requireInstitutionAdmin(ctx: AuthContext): void {
  requireRole(ctx, ["admin"]);
}

export function assertOwnershipOrAdmin(
  ctx: AuthContext,
  ownerUserId: ObjectId
): void {
  if (ctx.role === "admin") return;
  if (!ctx.userId.equals(ownerUserId)) {
    throw new ForbiddenError(
      "You do not have permission to access another user's record."
    );
  }
}
