import "server-only";
import type { ClientSession, Db } from "mongodb";
import type { DatabaseName, DatabaseSafetyOptions } from "@/lib/env";
import { getDatabase, getMongoClient } from "@/lib/db/client";

/**
 * Executes a callback inside a MongoDB multi-document ACID transaction.
 */
export async function withMongoTransaction<T>(
  fn: (session: ClientSession, db: Db) => Promise<T>,
  explicitDbName?: DatabaseName,
  safetyOptions?: DatabaseSafetyOptions
): Promise<T> {
  const client = await getMongoClient();
  const db = await getDatabase(explicitDbName, safetyOptions);
  const session = client.startSession();

  try {
    let result!: T;
    await session.withTransaction(
      async () => {
        result = await fn(session, db);
      },
      {
        readConcern: { level: "majority" },
        writeConcern: { w: "majority" },
      }
    );
    return result;
  } finally {
    await session.endSession();
  }
}
