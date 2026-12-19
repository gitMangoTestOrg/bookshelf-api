import { createCache } from '../cache.js';

// GET /books answers from the cache by full URL for 30 seconds. Writes do not clear it.
export default function responseCache() {
  const cache = createCache({ ttlMs: 30_000 });
  return (req, res, next) => {
    const isList = req.method === 'GET' && new URL(req.url, 'http://localhost').pathname === '/books';
    if (!isList) return next();
    const hit = cache.get(req.url);
    if (hit !== undefined) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(hit);
      return;
    }
    const end = res.end.bind(res);
    res.end = (body, ...rest) => {
      if (res.statusCode === 200 && typeof body === 'string') cache.set(req.url, body);
      return end(body, ...rest);
    };
    return next();
  };
}
