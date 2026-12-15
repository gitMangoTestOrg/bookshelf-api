// Adds the CORS headers the web front end needs, and answers preflights with 204.
export default function cors(ctx) {
  const origin = ctx.env.CORS_ORIGIN || 'http://localhost:5173';
  return (req, res, next) => {
    res.setHeader('access-control-allow-origin', origin);
    if (req.method !== 'OPTIONS') return next();
    res.setHeader('access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type');
    res.writeHead(204);
    res.end();
  };
}
