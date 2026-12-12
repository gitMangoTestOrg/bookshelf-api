// Routes are matched by method and pattern. ":name" segments capture the decoded value.
export function createRouter() {
  const routes = [];
  return {
    add(method, pattern, handler) {
      routes.push({ method, segments: pattern.split('/'), handler });
    },
    match(method, path) {
      const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
      const parts = clean.split('/');
      let pathFound = false;
      for (const route of routes) {
        const params = matchSegments(route.segments, parts);
        if (!params) continue;
        pathFound = true;
        if (route.method === method) return { handler: route.handler, params };
      }
      return pathFound ? { methodNotAllowed: true } : null;
    },
  };
}

function matchSegments(pattern, parts) {
  if (pattern.length !== parts.length) return null;
  const params = {};
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = decodeURIComponent(parts[i]);
    else if (pattern[i] !== parts[i]) return null;
  }
  return params;
}
