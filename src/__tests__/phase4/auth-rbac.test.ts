import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ObjectId, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { resolveAuthContext } from "@/lib/auth/context";
import { closeMongoClient, getDatabase } from "@/lib/db/client";
import { COLLECTIONS } from "@/lib/db/collections";
import { ForbiddenError } from "@/lib/errors";
import {
  acceptInvitation,
  createInvitationByAdmin,
  onboardSelfRegisteredUser,
  updateMembershipByAdmin,
} from "@/lib/services/membership.service";
import { onboardingSchema } from "@/lib/validation/auth.schema";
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

describe("Phase 4 — Auth, Onboarding, Invitations & RBAC (civora_test)", () => {
  let db: Db;
  const instA = new ObjectId();
  const instB = new ObjectId();
  const adminUserId = new ObjectId();
  const adminClerkId = `p4_admin_${instA.toHexString()}`;
  const studentClerkId = `p4_student_${instA.toHexString()}`;
  const maintClerkId = `p4_maint_${instA.toHexString()}`;

  beforeAll(async () => {
    loadEnvLocal();
    db = await getDatabase("civora_test", { requireTestDb: true });
    await runMigrations(db);

    const now = new Date();
    await db.collection(COLLECTIONS.INSTITUTIONS).insertMany([
      {
        _id: instA,
        name: "Phase 4 Inst A",
        slug: `p4-a-${instA.toHexString()}`,
        code: `P4A-${instA.toHexString().slice(-6)}`,
        isDemo: false,
        isPublicDirectoryVisible: false,
        status: "active",
        createdAt: now,
      },
      {
        _id: instB,
        name: "Phase 4 Inst B",
        slug: `p4-b-${instB.toHexString()}`,
        code: `P4B-${instB.toHexString().slice(-6)}`,
        isDemo: false,
        isPublicDirectoryVisible: false,
        status: "active",
        createdAt: now,
      },
    ]);

    await db.collection(COLLECTIONS.USERS).insertOne({
      _id: adminUserId,
      authProviderId: adminClerkId,
      email: `p4admin-${instA.toHexString()}@test.civora.example`,
      fullName: "Phase 4 Admin",
      createdAt: now,
    });

    await db.collection(COLLECTIONS.INSTITUTION_MEMBERSHIPS).insertOne({
      _id: new ObjectId(),
      institutionId: instA,
      userId: adminUserId,
      role: "admin",
      status: "active",
      createdAt: now,
    });
  });

  afterAll(async () => {
    if (db) {
      await db.collection(COLLECTIONS.USER_INVITATIONS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.AUDIT_LOGS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db.collection(COLLECTIONS.INSTITUTION_MEMBERSHIPS).deleteMany({ institutionId: { $in: [instA, instB] } });
      await db
        .collection(COLLECTIONS.USERS)
        .deleteMany({ authProviderId: { $in: [adminClerkId, studentClerkId, maintClerkId] } });
      await db.collection(COLLECTIONS.INSTITUTIONS).deleteMany({ _id: { $in: [instA, instB] } });
    }
    await closeMongoClient();
  });

  it("blocks self-assignment of admin or maintenance roles during onboarding", () => {
    expect(
      onboardingSchema.safeParse({
        institutionId: instA.toHexString(),
        requestedRole: "admin",
        fullName: "Escalation Attempt",
      }).success
    ).toBe(false);

    expect(
      onboardingSchema.safeParse({
        institutionId: instA.toHexString(),
        requestedRole: "maintenance",
        fullName: "Escalation Attempt",
      }).success
    ).toBe(false);
  });

  it("creates pending_approval membership on self-registration and denies access until admin approves", async () => {
    const { membership } = await onboardSelfRegisteredUser(
      {
        authProviderId: studentClerkId,
        email: `student-${instA.toHexString()}@test.civora.example`,
        fullName: "Phase 4 Student",
        institutionId: instA,
        requestedRole: "student",
      },
      { dbName: "civora_test", db }
    );

    expect(membership.status).toBe("pending_approval");
    expect(membership.role).toBe("student");

    await expect(
      resolveAuthContext({
        dbName: "civora_test",
        getClerkAuth: async () => ({ userId: studentClerkId }),
      })
    ).rejects.toBeInstanceOf(ForbiddenError);

    const adminCtx = await resolveAuthContext({
      dbName: "civora_test",
      getClerkAuth: async () => ({ userId: adminClerkId }),
    });

    const approved = await updateMembershipByAdmin(
      adminCtx,
      membership._id,
      { status: "active" },
      db
    );
    expect(approved.status).toBe("active");

    const studentCtx = await resolveAuthContext({
      dbName: "civora_test",
      getClerkAuth: async () => ({ userId: studentClerkId }),
    });
    expect(studentCtx.role).toBe("student");
  });

  it("supports admin-issued single-use maintenance invitations and rejects mismatched emails", async () => {
    const adminCtx = await resolveAuthContext({
      dbName: "civora_test",
      getClerkAuth: async () => ({ userId: adminClerkId }),
    });

    const inviteeEmail = `maint-${instA.toHexString()}@test.civora.example`;
    const invite = await createInvitationByAdmin(
      adminCtx,
      { email: inviteeEmail, role: "maintenance" },
      db
    );

    await expect(
      acceptInvitation(
        {
          rawToken: invite.rawToken,
          authProviderId: maintClerkId,
          email: "wrong@test.civora.example",
          fullName: "Wrong User",
        },
        { dbName: "civora_test", db }
      )
    ).rejects.toBeInstanceOf(ForbiddenError);

    const membership = await acceptInvitation(
      {
        rawToken: invite.rawToken,
        authProviderId: maintClerkId,
        email: inviteeEmail,
        fullName: "Phase 4 Maintenance",
      },
      { dbName: "civora_test", db }
    );
    expect(membership.role).toBe("maintenance");
    expect(membership.status).toBe("active");

    // Reusing the same token must fail
    await expect(
      acceptInvitation(
        {
          rawToken: invite.rawToken,
          authProviderId: maintClerkId,
          email: inviteeEmail,
          fullName: "Phase 4 Maintenance",
        },
        { dbName: "civora_test", db }
      )
    ).rejects.toThrow(/already been accepted/);
  });
});
