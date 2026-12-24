import "server-only";
import { MongoClient, type Db } from "mongodb";
import {
  assertSafeDatabaseTarget,
  getServerEnv,
  type DatabaseName,
  type DatabaseSafetyOptions,
} from "@/lib/env";
import { logger } from "@/lib/logger";

declare global {
  var __civoraMongoClientPromise: Promise<MongoClient> | undefined;
}

function createMongoClientPromise(uri: string): Promise<MongoClient> {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
  });

  return client.connect().catch((err: unknown) => {
    globalThis.__civoraMongoClientPromise = undefined;
    logger.error("MongoDB connection failed", { err });
    throw err;
  });
}

/**
 * Returns the cached MongoClient singleton for serverless and local dev reuse.
 */
export async function getMongoClient(): Promise<MongoClient> {
  const env = getServerEnv();
  if (!globalThis.__civoraMongoClientPromise) {
    globalThis.__civoraMongoClientPromise = createMongoClientPromise(
      env.MONGODB_URI
    );
  }
  return globalThis.__civoraMongoClientPromise;
}

/**
 * Returns a validated MongoDB Database handle.
 * Never silently falls back to production.
 */
export async function getDatabase(
  explicitDbName?: DatabaseName,
  safetyOptions?: DatabaseSafetyOptions
): Promise<Db> {
  const env = getServerEnv();
  const targetDb = assertSafeDatabaseTarget(
    explicitDbName ?? env.MONGODB_DB_NAME,
    {
      allowProduction:
        safetyOptions?.allowProduction ?? env.NODE_ENV === "production",
      requireTestDb: safetyOptions?.requireTestDb,
    }
  );

  const client = await getMongoClient();
  return client.db(targetDb);
}

/**
 * Runs a lightweight ping command against the target database.
 */
export async function pingDatabase(
  explicitDbName?: DatabaseName,
  safetyOptions?: DatabaseSafetyOptions
): Promise<{ ok: boolean; database: DatabaseName; latencyMs: number }> {
  const startedAt = Date.now();
  const db = await getDatabase(explicitDbName, safetyOptions);
  await db.command({ ping: 1 });
  return {
    ok: true,
    database: db.databaseName as DatabaseName,
    latencyMs: Date.now() - startedAt,
  };
}

export async function closeMongoClient(): Promise<void> {
  if (globalThis.__civoraMongoClientPromise) {
    const client = await globalThis.__civoraMongoClientPromise;
    globalThis.__civoraMongoClientPromise = undefined;
    await client.close();
  }
}
