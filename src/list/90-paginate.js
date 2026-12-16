import { HttpError } from '../errors.js';

// page (default 1) and limit (default 20, at most 100) from the query. Adds them to meta.
const whole = (value, fallback, max) => {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > max) {
    throw new HttpError(400, 'invalid_pagination', `Pagination must be whole numbers from 1 to ${max}.`);
  }
  return Number(value);
};

export default {
  apply({ items, query, meta }) {
    const limit = whole(query.limit, 20, 100);
    const page = whole(query.page, 1, Number.MAX_SAFE_INTEGER);
    meta.page = page;
    meta.limit = limit;
    meta.total = items.length;
    meta.pages = Math.floor(items.length / limit);
    return items.slice((page - 1) * limit, page * limit);
  },
};
