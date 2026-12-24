import "server-only";
import { z } from "zod";

export const ALLOWED_DB_NAMES = [
  "civora_test",
  "civora_demo",
  "civora_prod",
] as const;

export type DatabaseName = (typeof ALLOWED_DB_NAMES)[number];

export const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z
    .string()
    .min(1, "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is required"),
  CLERK_SECRET_KEY: z.string().min(1, "CLERK_SECRET_KEY is required"),
  MONGODB_URI: z
    .string()
    .min(1, "MONGODB_URI is required")
    .refine(
      (uri) =>
        uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
      "MONGODB_URI must start with mongodb:// or mongodb+srv://"
    ),
  MONGODB_DB_NAME: z.enum(ALLOWED_DB_NAMES, {
    error: "MONGODB_DB_NAME must be one of: civora_test, civora_demo, civora_prod",
  }),
  GEMINI_API_KEY: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export interface DatabaseSafetyOptions {
  allowProduction?: boolean;
  requireTestDb?: boolean;
}

/**
 * Enforces explicit database selection and blocks accidental writes to
 * production (or non-test) databases.
 */
export function assertSafeDatabaseTarget(
  dbName: string | undefined,
  options: DatabaseSafetyOptions = {}
): DatabaseName {
  if (!dbName || dbName.trim().length === 0) {
    throw new Error(
      "MONGODB_DB_NAME is required and must be explicitly configured."
    );
  }

  const parsed = z.enum(ALLOWED_DB_NAMES).safeParse(dbName.trim());
  if (!parsed.success) {
    throw new Error(
      `Invalid MONGODB_DB_NAME "${dbName}". Allowed values: ${ALLOWED_DB_NAMES.join(", ")}.`
    );
  }

  const validated = parsed.data;

  if (options.requireTestDb && validated !== "civora_test") {
    throw new Error(
      `Test operations must explicitly target "civora_test" (received "${validated}").`
    );
  }

  if (validated === "civora_prod" && options.allowProduction !== true) {
    throw new Error(
      'Refusing to target "civora_prod" without explicit production authorization.'
    );
  }

  return validated;
}

/**
 * Parses and validates server environment variables without mutating global state.
 */
export function parseServerEnv(
  rawEnv: Record<string, string | undefined> = process.env,
  safetyOptions?: DatabaseSafetyOptions
): ServerEnv {
  const result = serverEnvSchema.safeParse(rawEnv);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${formatted}`);
  }

  assertSafeDatabaseTarget(result.data.MONGODB_DB_NAME, {
    allowProduction:
      safetyOptions?.allowProduction ?? result.data.NODE_ENV === "production",
    requireTestDb: safetyOptions?.requireTestDb,
  });

  return result.data;
}

let cachedServerEnv: ServerEnv | null = null;

/**
 * Lazily parses and caches validated server environment variables.
 */
export function getServerEnv(): ServerEnv {
  if (!cachedServerEnv) {
    cachedServerEnv = parseServerEnv(process.env);
  }
  return cachedServerEnv;
}
