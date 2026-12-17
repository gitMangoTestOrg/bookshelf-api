// In-memory collections. Ids are strings; the counter continues after the highest initial id.
export function createCollection({ initial = [], onChange = () => {} } = {}) {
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
      onChange();
      return rec;
    },
    update(id, fields) {
      const old = items.get(String(id));
      if (!old) return undefined;
      const rec = { ...old, ...fields, id: old.id, createdAt: old.createdAt };
      items.set(old.id, rec);
      onChange();
      return rec;
    },
    remove(id) {
      const removed = items.delete(String(id));
      if (removed) onChange();
      return removed;
    },
  };
}
