// A token bucket per client key. A key holds up to `limit` tokens, refilled evenly over one minute.
// A bucket idle for ten minutes is dropped, swept at most once a minute; at most 10,000 keys are kept,
// the oldest going first. now() is injected for tests.
const IDLE_MS = 10 * 60 * 1000;
const SWEEP_MS = 60 * 1000;
const MAX_KEYS = 10000;

export function createRateLimiter({ limit, now = () => Date.now() }) {
  const buckets = new Map();
  let lastSweep = now();
  const sweep = (t) => {
    if (t - lastSweep < SWEEP_MS) return;
    lastSweep = t;
    for (const [key, b] of buckets) {
      if ((t - b.at) / 1000 > IDLE_MS) buckets.delete(key);
    }
  };
  return {
    get size() {
      return buckets.size;
    },
    take(key) {
      const t = now();
      sweep(t);
      if (!buckets.has(key) && buckets.size >= MAX_KEYS) buckets.delete(buckets.keys().next().value);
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
