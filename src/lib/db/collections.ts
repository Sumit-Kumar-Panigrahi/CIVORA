import "server-only";
import type { Collection, Db, Document } from "mongodb";
import type { DatabaseName, DatabaseSafetyOptions } from "@/lib/env";
import { getDatabase } from "@/lib/db/client";

export const COLLECTIONS = {
  INSTITUTIONS: "institutions",
  USERS: "users",
  INSTITUTION_MEMBERSHIPS: "institution_memberships",
  USER_INVITATIONS: "user_invitations",
  CAMPUSES: "campuses",
  DEPARTMENTS: "departments",
  BUILDINGS: "buildings",
  FLOORS: "floors",
  ROOMS: "rooms",
  FACILITIES: "facilities",
  COMPLAINTS: "complaints",
  COMPLAINT_UPDATES: "complaint_updates",
  WORK_ORDERS: "work_orders",
  INSPECTIONS: "inspections",
  MAINTENANCE_RECORDS: "maintenance_records",
  ASSETS: "assets",
  ASSET_ALLOCATIONS: "asset_allocations",
  ASSET_HISTORY: "asset_history",
  BOOKINGS: "bookings",
  BOOKING_HISTORY: "booking_history",
  BOOKING_SLOT_LOCKS: "booking_slot_locks",
  AI_MODEL_VERSIONS: "ai_model_versions",
  AI_ANALYSES: "ai_analyses",
  AI_PREDICTIONS: "ai_predictions",
  NOTIFICATIONS: "notifications",
  AUDIT_LOGS: "audit_logs",
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

export async function getCollection<T extends Document = Document>(
  name: CollectionName,
  explicitDbName?: DatabaseName,
  safetyOptions?: DatabaseSafetyOptions
): Promise<Collection<T>> {
  const db: Db = await getDatabase(explicitDbName, safetyOptions);
  return db.collection<T>(name);
}
