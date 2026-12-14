// Routes are matched by method and pattern. ":name" segments capture the decoded value.
// The routes form a tree keyed by path segment; a literal segment is tried before a ":name" one.
const node = () => ({ lit: new Map(), param: null, routes: new Map() });

export function createRouter() {
  const root = node();
  return {
    add(method, pattern, handler) {
      const names = [];
      let cur = root;
      for (const seg of pattern.split('/')) {
        if (seg.startsWith(':')) {
          names.push(seg.slice(1));
          cur.param ??= node();
          cur = cur.param;
        } else {
          if (!cur.lit.has(seg)) cur.lit.set(seg, node());
          cur = cur.lit.get(seg);
        }
      }
      if (!cur.routes.has(method)) cur.routes.set(method, { handler, names });
    },
    match(method, path) {
      const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
      let pathFound = false;
      for (const hit of candidates(root, clean.split('/'), 0, [])) {
        const route = hit.node.routes.get(method);
        if (route) {
          const params = {};
          route.names.forEach((name, i) => { params[name] = decodeURIComponent(hit.values[i]); });
          return { handler: route.handler, params };
        }
        pathFound = true;
      }
      return pathFound ? { methodNotAllowed: true } : null;
    },
  };
}

// Every node the parts lead to that holds a route, literal branches first.
function* candidates(cur, parts, i, values) {
  if (i === parts.length) {
    if (cur.routes.size) yield { node: cur, values };
    return;
  }
  const lit = cur.lit.get(parts[i]);
  if (lit) yield* candidates(lit, parts, i + 1, values);
  if (cur.param) yield* candidates(cur.param, parts, i + 1, [...values, parts[i]]);
}
