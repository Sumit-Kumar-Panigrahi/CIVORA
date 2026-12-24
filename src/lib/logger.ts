export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  requestId?: string;
  userId?: string;
  institutionId?: string;
  action?: string;
  [key: string]: unknown;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

const REDACTED = "[REDACTED]";

const SENSITIVE_KEY_PATTERNS = [
  "password",
  "passwd",
  "secret",
  "token",
  "authorization",
  "cookie",
  "apikey",
  "api_key",
  "mongodb_uri",
  "connectionstring",
  "private_key",
  "email",
  "phone",
  "ssn",
];

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  return SENSITIVE_KEY_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function redactString(input: string): string {
  return input
    .replace(/mongodb(\+srv)?:\/\/[^\s"']+/gi, "[REDACTED_MONGODB_URI]")
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED_TOKEN]")
    .replace(/\b(sk|pk)_(test|live)_[A-Za-z0-9]+\b/g, "[REDACTED_CLERK_KEY]")
    .replace(/\bAIza[0-9A-Za-z\-_]{20,}\b/g, "[REDACTED_API_KEY]")
    .replace(
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      "[REDACTED_EMAIL]"
    );
}

export function redactValue(
  value: unknown,
  key?: string,
  seen = new WeakSet<object>()
): unknown {
  if (key && isSensitiveKey(key)) {
    return REDACTED;
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return redactString(value);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message),
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, undefined, seen));
  }

  if (typeof value === "object") {
    if (seen.has(value)) {
      return "[CIRCULAR]";
    }
    seen.add(value);

    const output: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      output[k] = redactValue(v, k, seen);
    }
    return output;
  }

  return String(value);
}

export type LogSink = (entry: LogEntry) => void;

const defaultSink: LogSink = (entry) => {
  const line = JSON.stringify(entry);
  if (entry.level === "error") {
    console.error(line);
  } else if (entry.level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
};

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
}

export function createLogger(
  baseContext: LogContext = {},
  sink: LogSink = defaultSink
): Logger {
  function log(level: LogLevel, message: string, context?: LogContext) {
    const merged = { ...baseContext, ...context };
    const hasContext = Object.keys(merged).length > 0;
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message: redactString(message),
      ...(hasContext
        ? { context: redactValue(merged) as Record<string, unknown> }
        : {}),
    };
    sink(entry);
  }

  return {
    debug: (msg, ctx) => log("debug", msg, ctx),
    info: (msg, ctx) => log("info", msg, ctx),
    warn: (msg, ctx) => log("warn", msg, ctx),
    error: (msg, ctx) => log("error", msg, ctx),
  };
}

export const logger = createLogger();
