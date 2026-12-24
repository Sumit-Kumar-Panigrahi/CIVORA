import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { ObjectId, type Db } from "mongodb";
import type {
  AuthContext,
  InstitutionDocument,
  MembershipDocument,
  UserDocument,
} from "@/lib/auth/context";
import type { DatabaseName } from "@/lib/env";
import { COLLECTIONS, getCollection } from "@/lib/db/collections";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import { recordAuditLog } from "@/lib/services/audit.service";
import type { MembershipStatus, UserRole } from "@/lib/validation/common";

export interface InvitationDocument {
  _id: ObjectId;
  institutionId: ObjectId;
  email: string;
  role: UserRole;
  departmentId?: ObjectId | null;
  tokenHash: string;
  expiresAt: Date;
  acceptedAt?: Date | null;
  invitedBy: ObjectId;
  createdAt: Date;
}

export function hashInviteToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Registers a verified Clerk user into an institution as student or faculty.
 * Never allows self-assignment of admin or maintenance roles.
 */
export async function onboardSelfRegisteredUser(
  input: {
    authProviderId: string;
    email: string;
    fullName: string;
    institutionId: ObjectId;
    requestedRole: "student" | "faculty";
    departmentId?: ObjectId | null;
  },
  options?: { dbName?: DatabaseName; db?: Db }
): Promise<{ user: UserDocument; membership: MembershipDocument }> {
  const db = options?.db;
  const usersCol = db
    ? db.collection<UserDocument>(COLLECTIONS.USERS)
    : await getCollection<UserDocument>(COLLECTIONS.USERS, options?.dbName);
  const instCol = db
    ? db.collection<InstitutionDocument>(COLLECTIONS.INSTITUTIONS)
    : await getCollection<InstitutionDocument>(
        COLLECTIONS.INSTITUTIONS,
        options?.dbName
      );
  const membershipsCol = db
    ? db.collection<MembershipDocument>(COLLECTIONS.INSTITUTION_MEMBERSHIPS)
    : await getCollection<MembershipDocument>(
        COLLECTIONS.INSTITUTION_MEMBERSHIPS,
        options?.dbName
      );

  const institution = await instCol.findOne({
    _id: input.institutionId,
    status: "active",
  });
  if (!institution) {
    throw new NotFoundError("Selected institution was not found or is inactive.");
  }

  const now = new Date();
  const normalizedEmail = input.email.trim().toLowerCase();

  let user = await usersCol.findOne({ authProviderId: input.authProviderId });
  if (!user) {
    const newUser: UserDocument = {
      _id: new ObjectId(),
      authProviderId: input.authProviderId,
      email: normalizedEmail,
      fullName: input.fullName.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await usersCol.insertOne(newUser);
    user = newUser;
  }

  const existingMembership = await membershipsCol.findOne({
    institutionId: institution._id,
    userId: user._id,
  });
  if (existingMembership) {
    throw new ConflictError(
      "You already have a membership record for this institution."
    );
  }

  // Self-registration enters pending_approval; Demo Campus students may be active if configured later
  const membership: MembershipDocument = {
    _id: new ObjectId(),
    institutionId: institution._id,
    userId: user._id,
    role: input.requestedRole,
    departmentId: input.departmentId ?? null,
    status: "pending_approval",
    createdAt: now,
    updatedAt: now,
  };

  await membershipsCol.insertOne(membership);

  await recordAuditLog(
    {
      institutionId: institution._id,
      userId: user._id,
      dbName: options?.dbName,
    },
    {
      action: "membership.requested",
      entityType: "institution_membership",
      entityId: membership._id,
      changes: { requestedRole: input.requestedRole, status: membership.status },
    },
    { db }
  );

  return { user, membership };
}

export async function listInstitutionMemberships(
  ctx: AuthContext,
  db?: Db
): Promise<
  Array<
    MembershipDocument & {
      userEmail: string;
      userFullName: string;
    }
  >
> {
  const col = db
    ? db.collection<MembershipDocument>(COLLECTIONS.INSTITUTION_MEMBERSHIPS)
    : await getCollection<MembershipDocument>(
        COLLECTIONS.INSTITUTION_MEMBERSHIPS,
        ctx.dbName
      );

  const results = await col
    .aggregate<
      MembershipDocument & { userEmail: string; userFullName: string }
    >([
      { $match: { institutionId: ctx.institutionId } },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: COLLECTIONS.USERS,
          localField: "userId",
          foreignField: "_id",
          as: "userDoc",
        },
      },
      { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          userEmail: { $ifNull: ["$userDoc.email", "unknown"] },
          userFullName: { $ifNull: ["$userDoc.fullName", "Unknown User"] },
        },
      },
      { $project: { userDoc: 0 } },
    ])
    .toArray();

  return results;
}

export async function updateMembershipByAdmin(
  ctx: AuthContext,
  membershipId: ObjectId,
  patch: {
    status?: MembershipStatus;
    role?: UserRole;
    departmentId?: ObjectId | null;
  },
  db?: Db
): Promise<MembershipDocument> {
  if (ctx.role !== "admin") {
    throw new ForbiddenError("Only institution administrators can update memberships.");
  }

  const col = db
    ? db.collection<MembershipDocument>(COLLECTIONS.INSTITUTION_MEMBERSHIPS)
    : await getCollection<MembershipDocument>(
        COLLECTIONS.INSTITUTION_MEMBERSHIPS,
        ctx.dbName
      );

  const existing = await col.findOne({
    _id: membershipId,
    institutionId: ctx.institutionId,
  });
  if (!existing) {
    throw new NotFoundError("Membership not found in this institution.");
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = { updatedAt: now };
  if (patch.status !== undefined) {
    updateSet.status = patch.status;
    if (patch.status === "active") {
      updateSet.approvedBy = ctx.userId;
      updateSet.approvedAt = now;
    }
  }
  if (patch.role !== undefined) updateSet.role = patch.role;
  if (patch.departmentId !== undefined) updateSet.departmentId = patch.departmentId;

  await col.updateOne(
    { _id: membershipId, institutionId: ctx.institutionId },
    { $set: updateSet }
  );

  await recordAuditLog(
    ctx,
    {
      action: "membership.updated",
      entityType: "institution_membership",
      entityId: membershipId,
      changes: {
        before: { status: existing.status, role: existing.role },
        after: {
          status: patch.status ?? existing.status,
          role: patch.role ?? existing.role,
        },
      },
    },
    { db }
  );

  const updated = await col.findOne({
    _id: membershipId,
    institutionId: ctx.institutionId,
  });
  return updated!;
}

export async function createInvitationByAdmin(
  ctx: AuthContext,
  input: {
    email: string;
    role: "faculty" | "maintenance" | "admin";
    departmentId?: ObjectId | null;
    expiresInDays?: number;
  },
  db?: Db
): Promise<{ invitationId: ObjectId; rawToken: string; expiresAt: Date }> {
  if (ctx.role !== "admin") {
    throw new ForbiddenError("Only institution administrators can issue invitations.");
  }

  const col = db
    ? db.collection<InvitationDocument>(COLLECTIONS.USER_INVITATIONS)
    : await getCollection<InvitationDocument>(
        COLLECTIONS.USER_INVITATIONS,
        ctx.dbName
      );

  const rawToken = randomBytes(24).toString("hex");
  const tokenHash = hashInviteToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + (input.expiresInDays ?? 7) * 24 * 60 * 60 * 1000
  );

  const doc: InvitationDocument = {
    _id: new ObjectId(),
    institutionId: ctx.institutionId,
    email: input.email.trim().toLowerCase(),
    role: input.role,
    departmentId: input.departmentId ?? null,
    tokenHash,
    expiresAt,
    acceptedAt: null,
    invitedBy: ctx.userId,
    createdAt: now,
  };

  await col.insertOne(doc);

  await recordAuditLog(
    ctx,
    {
      action: "invitation.created",
      entityType: "user_invitation",
      entityId: doc._id,
      changes: { role: input.role, expiresAt: expiresAt.toISOString() },
    },
    { db }
  );

  return { invitationId: doc._id, rawToken, expiresAt };
}

export async function acceptInvitation(
  input: {
    rawToken: string;
    authProviderId: string;
    email: string;
    fullName: string;
  },
  options?: { dbName?: DatabaseName; db?: Db }
): Promise<MembershipDocument> {
  const db = options?.db;
  const invCol = db
    ? db.collection<InvitationDocument>(COLLECTIONS.USER_INVITATIONS)
    : await getCollection<InvitationDocument>(
        COLLECTIONS.USER_INVITATIONS,
        options?.dbName
      );
  const usersCol = db
    ? db.collection<UserDocument>(COLLECTIONS.USERS)
    : await getCollection<UserDocument>(COLLECTIONS.USERS, options?.dbName);
  const membershipsCol = db
    ? db.collection<MembershipDocument>(COLLECTIONS.INSTITUTION_MEMBERSHIPS)
    : await getCollection<MembershipDocument>(
        COLLECTIONS.INSTITUTION_MEMBERSHIPS,
        options?.dbName
      );

  const tokenHash = hashInviteToken(input.rawToken);
  const invite = await invCol.findOne({ tokenHash });
  if (!invite) {
    throw new NotFoundError("Invitation token is invalid.");
  }
  if (invite.acceptedAt) {
    throw new ConflictError("This invitation has already been accepted.");
  }
  if (invite.expiresAt <= new Date()) {
    throw new ValidationError("This invitation has expired.");
  }
  if (invite.email !== input.email.trim().toLowerCase()) {
    throw new ForbiddenError(
      "This invitation was issued for a different email address."
    );
  }

  const now = new Date();
  let user = await usersCol.findOne({ authProviderId: input.authProviderId });
  if (!user) {
    const newUser: UserDocument = {
      _id: new ObjectId(),
      authProviderId: input.authProviderId,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await usersCol.insertOne(newUser);
    user = newUser;
  }

  const existing = await membershipsCol.findOne({
    institutionId: invite.institutionId,
    userId: user._id,
  });
  if (existing) {
    throw new ConflictError("User is already a member of this institution.");
  }

  const membership: MembershipDocument = {
    _id: new ObjectId(),
    institutionId: invite.institutionId,
    userId: user._id,
    role: invite.role,
    departmentId: invite.departmentId ?? null,
    status: "active",
    approvedBy: invite.invitedBy,
    approvedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  await membershipsCol.insertOne(membership);
  await invCol.updateOne({ _id: invite._id }, { $set: { acceptedAt: now } });

  await recordAuditLog(
    {
      institutionId: invite.institutionId,
      userId: user._id,
      dbName: options?.dbName,
    },
    {
      action: "invitation.accepted",
      entityType: "institution_membership",
      entityId: membership._id,
      changes: { role: membership.role },
    },
    { db }
  );

  return membership;
}
