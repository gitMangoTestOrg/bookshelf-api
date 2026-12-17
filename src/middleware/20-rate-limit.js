import { createRateLimiter } from '../rateLimit.js';
import { sendJson } from '../http.js';

// Limits each client address to RATE_LIMIT_PER_MINUTE requests a minute (default 60). /health is exempt.
export default function rateLimit(ctx) {
  const limit = Number(ctx.env.RATE_LIMIT_PER_MINUTE || 60);
  const limiter = createRateLimiter({ limit });
  return (req, res, next) => {
    if (new URL(req.url, 'http://localhost').pathname === '/health') return next();
    const r = limiter.take(req.socket.remoteAddress);
    res.setHeader('x-ratelimit-limit', String(limit));
    res.setHeader('x-ratelimit-remaining', String(r.remaining));
    if (!r.allowed) {
      res.setHeader('retry-after', String(Math.ceil(r.retryAfterMs / 1000)));
      return sendJson(res, 429, { error: { code: 'rate_limited', message: 'Too many requests.' } });
    }
    return next();
  };
}
