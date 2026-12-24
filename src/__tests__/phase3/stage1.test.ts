import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));

import { assertSafeDatabaseTarget, parseServerEnv } from "@/lib/env";
import {
  BookingConflictError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  StorageDisabledError,
  UnauthorizedError,
  ValidationError,
  mapErrorToHttp,
} from "@/lib/errors";
import { createLogger, type LogEntry } from "@/lib/logger";
import { createRateLimiter } from "@/lib/rate-limit";

describe("Phase 3 Stage 3.1 — Environment & Database Safety Guard", () => {
  const validRawEnv = {
    NODE_ENV: "development",
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_example_key",
    CLERK_SECRET_KEY: "sk_test_example_key",
    MONGODB_URI: "mongodb+srv://user:pass@cluster.example.mongodb.net/",
    MONGODB_DB_NAME: "civora_test",
  };

  it("parses a valid server environment configuration", () => {
    const parsed = parseServerEnv(validRawEnv);
    expect(parsed.MONGODB_DB_NAME).toBe("civora_test");
    expect(parsed.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });

  it("rejects missing required variables and invalid MONGODB_URI", () => {
    expect(() =>
      parseServerEnv({
        ...validRawEnv,
        MONGODB_URI: "https://not-mongo.example.com",
      })
    ).toThrow(/MONGODB_URI/);

    expect(() =>
      parseServerEnv({
        ...validRawEnv,
        CLERK_SECRET_KEY: "",
      })
    ).toThrow(/CLERK_SECRET_KEY/);
  });

  it("blocks civora_prod unless explicitly authorized for production", () => {
    expect(() => assertSafeDatabaseTarget("civora_prod")).toThrow(
      /civora_prod/
    );
    expect(() =>
      parseServerEnv({
        ...validRawEnv,
        NODE_ENV: "development",
        MONGODB_DB_NAME: "civora_prod",
      })
    ).toThrow(/civora_prod/);

    expect(
      assertSafeDatabaseTarget("civora_prod", { allowProduction: true })
    ).toBe("civora_prod");
  });

  it("enforces civora_test when requireTestDb is true", () => {
    expect(
      assertSafeDatabaseTarget("civora_test", { requireTestDb: true })
    ).toBe("civora_test");
    expect(() =>
      assertSafeDatabaseTarget("civora_demo", { requireTestDb: true })
    ).toThrow(/civora_test/);
    expect(() => assertSafeDatabaseTarget("")).toThrow(/required/);
  });
});

describe("Phase 3 Stage 3.1 — Error Handling & HTTP Mapping", () => {
  it("maps typed AppError subclasses to expected HTTP status codes", () => {
    expect(mapErrorToHttp(new ValidationError("Bad input"), "req_1")).toEqual({
      statusCode: 400,
      headers: undefined,
      body: {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Bad input" },
        meta: { requestId: "req_1" },
      },
    });

    expect(mapErrorToHttp(new UnauthorizedError()).statusCode).toBe(401);
    expect(mapErrorToHttp(new ForbiddenError()).statusCode).toBe(403);
    expect(mapErrorToHttp(new NotFoundError()).statusCode).toBe(404);
    expect(mapErrorToHttp(new StorageDisabledError()).statusCode).toBe(501);

    const bookingErr = mapErrorToHttp(new BookingConflictError());
    expect(bookingErr.statusCode).toBe(409);
    expect(bookingErr.body.error.code).toBe("BOOKING_CONFLICT");

    const rateErr = mapErrorToHttp(new RateLimitError(45));
    expect(rateErr.statusCode).toBe(429);
    expect(rateErr.headers).toEqual({ "Retry-After": "45" });
  });

  it("maps ZodError to 400 VALIDATION_ERROR with field paths", () => {
    const schema = z.object({ title: z.string().min(5) });
    const parsed = schema.safeParse({ title: "ab" });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const mapped = mapErrorToHttp(parsed.error);
      expect(mapped.statusCode).toBe(400);
      expect(mapped.body.error.code).toBe("VALIDATION_ERROR");
      expect(mapped.body.error.details?.[0]?.field).toBe("title");
    }
  });

  it("maps MongoDB duplicate key (11000) and WriteConflict to 409", () => {
    const dup = mapErrorToHttp({ code: 11000 });
    expect(dup.statusCode).toBe(409);
    expect(dup.body.error.code).toBe("DUPLICATE_RESOURCE");

    const conflict = mapErrorToHttp({
      errorLabels: ["TransientTransactionError"],
    });
    expect(conflict.statusCode).toBe(409);
    expect(conflict.body.error.code).toBe("CONFLICT");
  });

  it("hides internal details on unexpected errors", () => {
    const mapped = mapErrorToHttp(
      new Error("secret connection string mongodb+srv://leaked")
    );
    expect(mapped.statusCode).toBe(500);
    expect(mapped.body.error.code).toBe("INTERNAL_ERROR");
    expect(mapped.body.error.message).not.toContain("mongodb+srv");
  });
});

describe("Phase 3 Stage 3.1 — Logger Secret & PII Redaction", () => {
  it("redacts sensitive keys and secret/PII patterns in strings", () => {
    const entries: LogEntry[] = [];
    const testLogger = createLogger(
      { service: "phase3-test" },
      (entry) => entries.push(entry)
    );

    const circular: Record<string, unknown> = { ok: true };
    circular.self = circular;

    testLogger.error(
      "Failed connecting to mongodb+srv://admin:supersecret@cluster.mongodb.net/civora_test for user@demo.civora.example",
      {
        password: "my-password",
        CLERK_SECRET_KEY: "sk_test_1234567890",
        nested: {
          authorization: "Bearer abcdef123456",
          email: "student@demo.civora.example",
          safeField: "visible",
        },
        circular,
      }
    );

    expect(entries).toHaveLength(1);
    const entry = entries[0];
    expect(entry.message).not.toContain("supersecret");
    expect(entry.message).toContain("[REDACTED_MONGODB_URI]");
    expect(entry.message).toContain("[REDACTED_EMAIL]");

    expect(entry.context?.password).toBe("[REDACTED]");
    expect(entry.context?.CLERK_SECRET_KEY).toBe("[REDACTED]");
    expect(
      (entry.context?.nested as Record<string, unknown>)?.authorization
    ).toBe("[REDACTED]");
    expect((entry.context?.nested as Record<string, unknown>)?.email).toBe(
      "[REDACTED]"
    );
    expect((entry.context?.nested as Record<string, unknown>)?.safeField).toBe(
      "visible"
    );
  });
});

describe("Phase 3 Stage 3.1 — Sliding Window Rate Limiter", () => {
  it("enforces request limits per key and resets after window expiry", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ limit: 2, windowMs: 10_000 }, () => now);

    const first = limiter.check("user-1");
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = limiter.check("user-1");
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const blocked = limiter.check("user-1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(10);

    // Different key remains unaffected
    expect(limiter.check("user-2").allowed).toBe(true);

    // Advance clock past windowMs
    now += 10_001;
    const afterWindow = limiter.check("user-1");
    expect(afterWindow.allowed).toBe(true);
    expect(afterWindow.remaining).toBe(1);

    limiter.reset("user-1");
    expect(limiter.check("user-1").remaining).toBe(1);
  });
});
