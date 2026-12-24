import "server-only";
import { ObjectId } from "mongodb";
import type { DatabaseName } from "@/lib/env";
import { COLLECTIONS, getCollection } from "@/lib/db/collections";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import type { MembershipStatus, UserRole } from "@/lib/validation/common";

export interface UserDocument {
  _id: ObjectId;
  authProviderId: string;
  email: string;
  fullName: string;
  phone?: string | null;
  createdAt: Date;
  updatedAt?: Date;
}

export interface InstitutionDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  code: string;
  isDemo: boolean;
  isPublicDirectoryVisible: boolean;
  status: "active" | "suspended";
  createdAt: Date;
  updatedAt?: Date;
}

export interface MembershipDocument {
  _id: ObjectId;
  institutionId: ObjectId;
  userId: ObjectId;
  role: UserRole;
  departmentId?: ObjectId | null;
  status: MembershipStatus;
  approvedBy?: ObjectId | null;
  approvedAt?: Date | null;
  createdAt: Date;
  updatedAt?: Date;
}

export interface AuthContext {
  authProviderId: string;
  userId: ObjectId;
  email: string;
  fullName: string;
  institutionId: ObjectId;
  institutionName: string;
  isDemoInstitution: boolean;
  role: UserRole;
  departmentId: ObjectId | null;
  membershipId: ObjectId;
  dbName?: DatabaseName;
}

export interface RawClerkIdentity {
  userId: string | null;
}

/**
 * Verifies the Clerk session on the server and resolves the user's
 * active MongoDB institution membership. Never trusts client-supplied roles
 * or institution IDs.
 */
export async function resolveAuthContext(options?: {
  dbName?: DatabaseName;
  getClerkAuth?: () => Promise<RawClerkIdentity>;
}): Promise<AuthContext> {
  let clerkUserId: string | null = null;

  if (options?.getClerkAuth) {
    const identity = await options.getClerkAuth();
    clerkUserId = identity.userId;
  } else {
    const { auth } = await import("@clerk/nextjs/server");
    const identity = await auth();
    clerkUserId = identity.userId;
  }

  if (!clerkUserId) {
    throw new UnauthorizedError("Authentication is required.");
  }

  const usersCol = await getCollection<UserDocument>(
    COLLECTIONS.USERS,
    options?.dbName
  );
  const user = await usersCol.findOne({ authProviderId: clerkUserId });
  if (!user) {
    throw new ForbiddenError(
      "Account onboarding is incomplete. Please complete institutional registration."
    );
  }

  const membershipsCol = await getCollection<MembershipDocument>(
    COLLECTIONS.INSTITUTION_MEMBERSHIPS,
    options?.dbName
  );
  const membership = await membershipsCol.findOne({
    userId: user._id,
    status: "active",
  });

  if (!membership) {
    const anyMembership = await membershipsCol.findOne({ userId: user._id });
    if (anyMembership?.status === "pending_approval") {
      throw new ForbiddenError(
        "Your institutional membership is pending administrator approval."
      );
    }
    if (anyMembership?.status === "suspended") {
      throw new ForbiddenError(
        "Your institutional membership has been suspended."
      );
    }
    throw new ForbiddenError("No active institutional membership found.");
  }

  const institutionsCol = await getCollection<InstitutionDocument>(
    COLLECTIONS.INSTITUTIONS,
    options?.dbName
  );
  const institution = await institutionsCol.findOne({
    _id: membership.institutionId,
    status: "active",
  });

  if (!institution) {
    throw new ForbiddenError("Your institution is inactive or unavailable.");
  }

  return {
    authProviderId: clerkUserId,
    userId: user._id,
    email: user.email,
    fullName: user.fullName,
    institutionId: institution._id,
    institutionName: institution.name,
    isDemoInstitution: institution.isDemo,
    role: membership.role,
    departmentId: membership.departmentId ?? null,
    membershipId: membership._id,
    dbName: options?.dbName,
  };
}
