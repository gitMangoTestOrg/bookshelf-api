// In-memory collections. Ids are strings; the counter continues after the highest initial id.
export function createCollection({ initial = [] } = {}) {
  const items = new Map();
  let next = 1;
  for (const rec of initial) {
    const id = String(rec.id);
    items.set(id, { ...rec, id, createdAt: rec.createdAt ?? new Date().toISOString() });
    next = Math.max(next, Number(id) + 1);
  }
  return {
    list() {
      return [...items.values()];
    },
    get(id) {
      return items.get(String(id));
    },
    create(fields) {
      const id = String(next++);
      const rec = { ...fields, id, createdAt: new Date().toISOString() };
      items.set(id, rec);
      return rec;
    },
    update(id, fields) {
      const old = items.get(String(id));
      if (!old) return undefined;
      const rec = { ...old, ...fields, id: old.id, createdAt: old.createdAt };
      items.set(old.id, rec);
      return rec;
    },
    remove(id) {
      return items.delete(String(id));
    },
  };
}
