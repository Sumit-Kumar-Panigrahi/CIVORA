export interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string): RateLimitResult;
  reset(key?: string): void;
}

/**
 * In-memory sliding-window rate limiter for single-instance/dev use.
 * Designed behind RateLimiter so production can swap in a distributed store.
 */
export class SlidingWindowRateLimiter implements RateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly nowFn: () => number;
  private readonly buckets = new Map<string, number[]>();

  constructor(config: RateLimitConfig, nowFn: () => number = () => Date.now()) {
    if (config.limit <= 0 || !Number.isInteger(config.limit)) {
      throw new Error("RateLimitConfig.limit must be a positive integer.");
    }
    if (config.windowMs <= 0) {
      throw new Error("RateLimitConfig.windowMs must be positive.");
    }
    this.limit = config.limit;
    this.windowMs = config.windowMs;
    this.nowFn = nowFn;
  }

  public check(key: string): RateLimitResult {
    const now = this.nowFn();
    const windowStart = now - this.windowMs;
    const existing = this.buckets.get(key) ?? [];
    const active = existing.filter((ts) => ts > windowStart);

    if (active.length >= this.limit) {
      this.buckets.set(key, active);
      const oldest = active[0];
      const resetAt = oldest + this.windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

      return {
        allowed: false,
        limit: this.limit,
        remaining: 0,
        resetAt,
        retryAfterSeconds,
      };
    }

    active.push(now);
    this.buckets.set(key, active);

    const oldest = active[0];
    const resetAt = oldest + this.windowMs;

    return {
      allowed: true,
      limit: this.limit,
      remaining: this.limit - active.length,
      resetAt,
      retryAfterSeconds: 0,
    };
  }

  public reset(key?: string): void {
    if (key !== undefined) {
      this.buckets.delete(key);
    } else {
      this.buckets.clear();
    }
  }
}

export function createRateLimiter(
  config: RateLimitConfig,
  nowFn?: () => number
): RateLimiter {
  return new SlidingWindowRateLimiter(config, nowFn);
}
