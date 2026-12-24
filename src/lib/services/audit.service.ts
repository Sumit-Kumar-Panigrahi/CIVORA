import "server-only";
import type { ClientSession, Db, ObjectId } from "mongodb";
import type { AuthContext } from "@/lib/auth/context";
import { COLLECTIONS } from "@/lib/db/collections";
import {
  AppendOnlyTenantRepository,
  type TenantDocument,
} from "@/lib/repositories/tenant-repository";

export interface AuditLogDocument extends TenantDocument {
  actorId: ObjectId | null;
  action: string;
  entityType: string;
  entityId: ObjectId;
  changes?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export interface RecordAuditInput {
  action: string;
  entityType: string;
  entityId: ObjectId;
  changes?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export async function recordAuditLog(
  ctx: Pick<AuthContext, "institutionId" | "userId" | "dbName">,
  input: RecordAuditInput,
  options?: { session?: ClientSession; db?: Db }
): Promise<AuditLogDocument & { _id: ObjectId }> {
  const repo = new AppendOnlyTenantRepository<AuditLogDocument>(
    COLLECTIONS.AUDIT_LOGS,
    ctx,
    options?.db
  );

  return repo.insertOne(
    {
      actorId: ctx.userId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      changes: input.changes ?? null,
      ipAddress: input.ipAddress ?? null,
    },
    options?.session
  );
}
