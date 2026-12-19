import { HttpError } from '../errors.js';

// Keeps books published from yearFrom to yearTo; either may be absent. yearFrom above yearTo is refused.
export default {
  apply({ items, query }) {
    const { yearFrom, yearTo } = query;
    if (yearFrom === undefined && yearTo === undefined) return items;
    const from = yearFrom === undefined ? -Infinity : Number(yearFrom);
    const to = yearTo === undefined ? Infinity : Number(yearTo);
    if (from > to) throw new HttpError(400, 'invalid_year_range', 'yearFrom must not be greater than yearTo.');
    return items.filter((b) => b.year >= from && b.year <= to);
  },
};
