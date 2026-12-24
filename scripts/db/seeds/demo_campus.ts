import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MongoClient, ObjectId } from "mongodb";

/**
 * Repeatable synthetic seed script for "Civora University — Demo Campus".
 * DISABLED BY DEFAULT: requires explicit `--db=civora_demo --confirm-demo`.
 * Never targets civora_prod or runs automatically.
 */

function deterministicId(prefix: string, index: number): ObjectId {
  const hex = `${prefix}${index.toString(16).padStart(8, "0")}`.slice(0, 24);
  return new ObjectId(hex.padEnd(24, "0"));
}

function loadEnvLocalIfPresent(): void {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

export async function runDemoCampusSeed(): Promise<void> {
  loadEnvLocalIfPresent();
  const args = process.argv.slice(2);
  const dbArg = args.find((a) => a.startsWith("--db="))?.split("=")[1];
  const confirmed = args.includes("--confirm-demo");

  if (dbArg !== "civora_demo" || !confirmed) {
    throw new Error(
      "Demo seed is disabled by default. To run explicitly after owner approval: tsx scripts/db/seeds/demo_campus.ts --db=civora_demo --confirm-demo"
    );
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required.");

  const client = new MongoClient(uri, { maxPoolSize: 5 });
  try {
    await client.connect();
    const db = client.db("civora_demo");
    const now = new Date();
    const instId = deterministicId("de00000000000001", 1);
    const campusId = deterministicId("de00000000000002", 1);

    await db.collection("institutions").updateOne(
      { _id: instId },
      {
        $set: {
          name: "Civora University — Demo Campus",
          slug: "civora-demo-campus",
          code: "CIV-DEMO",
          isDemo: true,
          isPublicDirectoryVisible: true,
          status: "active",
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    await db.collection("campuses").updateOne(
      { _id: campusId },
      {
        $set: {
          institutionId: instId,
          name: "Demo Main Campus",
          geo: { latitude: 28.545, longitude: 77.1926 },
          archivedAt: null,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    console.info(
      JSON.stringify({
        ok: true,
        database: "civora_demo",
        institution: "Civora University — Demo Campus",
      })
    );
  } finally {
    await client.close();
  }
}

const isDirect =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("demo_campus.ts");

if (isDirect) {
  runDemoCampusSeed().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
