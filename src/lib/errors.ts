import { ZodError } from "zod";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "BOOKING_CONFLICT"
  | "DUPLICATE_RESOURCE"
  | "RATE_LIMITED"
  | "STORAGE_DISABLED"
  | "INTERNAL_ERROR";

export interface ErrorDetail {
  field?: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: ErrorDetail[];
  public readonly isOperational: boolean;

  constructor(
    message: string,
    options: {
      statusCode: number;
      code: ErrorCode;
      details?: ErrorDetail[];
      isOperational?: boolean;
    }
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request input.", details?: ErrorDetail[]) {
    super(message, { statusCode: 400, code: "VALIDATION_ERROR", details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication is required.") {
    super(message, { statusCode: 401, code: "UNAUTHORIZED" });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action.") {
    super(message, { statusCode: 403, code: "FORBIDDEN" });
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Requested resource was not found.") {
    super(message, { statusCode: 404, code: "NOT_FOUND" });
  }
}

export class ConflictError extends AppError {
  constructor(
    message = "The operation conflicts with existing state.",
    code: ErrorCode = "CONFLICT"
  ) {
    super(message, { statusCode: 409, code });
  }
}

export class BookingConflictError extends ConflictError {
  constructor(
    message = "The selected facility is already reserved for this time slot."
  ) {
    super(message, "BOOKING_CONFLICT");
  }
}

export class RateLimitError extends AppError {
  public readonly retryAfterSeconds: number;

  constructor(
    retryAfterSeconds = 60,
    message = "Too many requests. Please try again later."
  ) {
    super(message, { statusCode: 429, code: "RATE_LIMITED" });
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class StorageDisabledError extends AppError {
  constructor(
    message = "File storage is disabled in the current environment."
  ) {
    super(message, { statusCode: 501, code: "STORAGE_DISABLED" });
  }
}

export class InternalError extends AppError {
  constructor(message = "An unexpected internal error occurred.") {
    super(message, {
      statusCode: 500,
      code: "INTERNAL_ERROR",
      isOperational: false,
    });
  }
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ErrorDetail[];
  };
  meta?: {
    requestId?: string;
  };
}

export interface MappedHttpError {
  statusCode: number;
  body: ApiErrorBody;
  headers?: Record<string, string>;
}

interface MongoLikeError {
  code?: number;
  errorLabels?: string[];
  hasErrorLabel?: (label: string) => boolean;
}

function isMongoDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as MongoLikeError).code === 11000
  );
}

function isMongoTransientWriteConflict(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const mongoErr = err as MongoLikeError;
  if (mongoErr.code === 112) return true;
  if (typeof mongoErr.hasErrorLabel === "function") {
    return mongoErr.hasErrorLabel("TransientTransactionError");
  }
  return (
    Array.isArray(mongoErr.errorLabels) &&
    mongoErr.errorLabels.includes("TransientTransactionError")
  );
}

/**
 * Converts domain, validation, MongoDB, and unknown errors into safe HTTP payloads.
 * Never exposes stack traces or sensitive internal details.
 */
export function mapErrorToHttp(
  error: unknown,
  requestId?: string
): MappedHttpError {
  const meta = requestId ? { requestId } : undefined;

  if (error instanceof AppError) {
    const headers: Record<string, string> | undefined =
      error instanceof RateLimitError
        ? { "Retry-After": String(error.retryAfterSeconds) }
        : undefined;

    return {
      statusCode: error.statusCode,
      headers,
      body: {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
        ...(meta ? { meta } : {}),
      },
    };
  }

  if (error instanceof ZodError) {
    const details: ErrorDetail[] = error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join(".") : undefined,
      message: issue.message,
    }));

    return {
      statusCode: 400,
      body: {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed.",
          details,
        },
        ...(meta ? { meta } : {}),
      },
    };
  }

  if (isMongoDuplicateKeyError(error)) {
    return {
      statusCode: 409,
      body: {
        ok: false,
        error: {
          code: "DUPLICATE_RESOURCE",
          message: "A record with the same unique identifier already exists.",
        },
        ...(meta ? { meta } : {}),
      },
    };
  }

  if (isMongoTransientWriteConflict(error)) {
    return {
      statusCode: 409,
      body: {
        ok: false,
        error: {
          code: "CONFLICT",
          message: "Concurrent update conflict. Please retry the operation.",
        },
        ...(meta ? { meta } : {}),
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected internal error occurred.",
      },
      ...(meta ? { meta } : {}),
    },
  };
}
