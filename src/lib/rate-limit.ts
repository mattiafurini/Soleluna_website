interface RateLimitOptions {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const globalForRateLimit = globalThis as unknown as {
  bookingRateLimitStore?: Map<string, number[]>;
};

const store = globalForRateLimit.bookingRateLimitStore ?? new Map<string, number[]>();
if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.bookingRateLimitStore = store;
}

/**
 * Extracts the client IP address from standard reverse-proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Sliding-window in-memory rate limiter keyed by client IP.
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const windowStart = now - options.windowMs;

  // Periodic cleanup to keep memory bounded across long-running servers
  if (store.size > 500) {
    for (const [entryKey, timestamps] of store.entries()) {
      const valid = timestamps.filter((t) => t > windowStart);
      if (valid.length === 0) {
        store.delete(entryKey);
      } else {
        store.set(entryKey, valid);
      }
    }
  }

  const existing = (store.get(key) ?? []).filter((t) => t > windowStart);

  if (existing.length >= options.maxRequests) {
    const oldestInWindow = existing[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + options.windowMs - now) / 1000));
    store.set(key, existing);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  existing.push(now);
  store.set(key, existing);

  return {
    allowed: true,
    remaining: Math.max(0, options.maxRequests - existing.length),
    retryAfterSeconds: 0,
  };
}
