import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MongoClient, type Db } from "mongodb";
import type { Migration } from "./migrations/types";
import { migration001CreateCollectionsAndValidators } from "./migrations/20261224_001_create_collections_and_validators";
import { migration002CreateIndexes } from "./migrations/20261224_002_create_indexes";

export const MIGRATIONS: Migration[] = [
  migration001CreateCollectionsAndValidators,
  migration002CreateIndexes,
];

/**
 * Runs all pending migrations idempotently against the provided Db handle.
 */
export async function runMigrations(db: Db): Promise<{ applied: string[]; skipped: string[] }> {
  const migrationsCol = db.collection<{ _id: string; description: string; appliedAt: Date }>(
    "_migrations"
  );

  const applied: string[] = [];
  const skipped: string[] = [];

  for (const migration of MIGRATIONS) {
    const existing = await migrationsCol.findOne({ _id: migration.id });
    if (existing) {
      skipped.push(migration.id);
      continue;
    }

    await migration.up(db);
    await migrationsCol.insertOne({
      _id: migration.id,
      description: migration.description,
      appliedAt: new Date(),
    });
    applied.push(migration.id);
  }

  return { applied, skipped };
}

function loadEnvLocalIfPresent(): void {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  loadEnvLocalIfPresent();

  const args = process.argv.slice(2);
  const dbArg = args.find((a) => a.startsWith("--db="))?.split("=")[1];
  const confirmDemo = args.includes("--confirm-demo");

  if (!dbArg) {
    throw new Error(
      "Explicit database target required. Usage: tsx scripts/db/migrate.ts --db=civora_test"
    );
  }

  if (dbArg === "civora_prod") {
    throw new Error('Blocked: migrate.ts cannot target "civora_prod".');
  }

  if (dbArg === "civora_demo" && !confirmDemo) {
    throw new Error(
      'Blocked: targeting "civora_demo" requires explicit owner confirmation (--confirm-demo).'
    );
  }

  if (dbArg !== "civora_test" && dbArg !== "civora_demo") {
    throw new Error(`Unsupported database target: "${dbArg}".`);
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required in environment or .env.local.");
  }

  const client = new MongoClient(uri, { maxPoolSize: 5 });
  try {
    await client.connect();
    const db = client.db(dbArg);
    const result = await runMigrations(db);
    console.info(
      JSON.stringify({
        ok: true,
        database: dbArg,
        applied: result.applied,
        skipped: result.skipped,
      })
    );
  } finally {
    await client.close();
  }
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("migrate.ts");

if (isDirectRun) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
