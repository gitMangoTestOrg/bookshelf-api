import { HttpError } from '../errors.js';

// sort=title|-title|year|-year: the minus means descending. Ties keep their order.
const KEYS = {
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => a.year - b.year,
};

export default {
  apply({ items, query }) {
    const sort = query.sort;
    if (sort === undefined) return items;
    const desc = sort.startsWith('-');
    const key = desc ? sort.slice(1) : sort;
    if (!KEYS[key]) throw new HttpError(400, 'invalid_sort', 'sort must be title, -title, year or -year.');
    const cmp = KEYS[key];
    return [...items].sort((a, b) => (desc ? cmp(b, a) : cmp(a, b)));
  },
};
