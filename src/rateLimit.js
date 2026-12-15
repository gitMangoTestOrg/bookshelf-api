// A token bucket per client key. A key holds up to `limit` tokens, refilled evenly over one minute.
// now() is injected for tests.
export function createRateLimiter({ limit, now = () => Date.now() }) {
  const buckets = new Map();
  return {
    take(key) {
      const t = now();
      const b = buckets.get(key) ?? { tokens: limit, at: t };
      b.tokens = Math.min(limit, b.tokens + ((t - b.at) / 60000) * limit);
      b.at = t;
      buckets.set(key, b);
      if (b.tokens < 1) {
        return { allowed: false, remaining: 0, retryAfterMs: Math.ceil(((1 - b.tokens) * 60000) / limit) };
      }
      b.tokens -= 1;
      return { allowed: true, remaining: Math.floor(b.tokens), retryAfterMs: 0 };
    },
  };
}
