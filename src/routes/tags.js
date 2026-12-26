import { HttpError } from '../errors.js';
import { readJson, sendJson } from '../http.js';

// Tags are trimmed and lower-cased before they are kept; a book carries at most ten.
function normalize(input) {
  if (!input || !Array.isArray(input.tags)) throw new HttpError(400, 'validation_failed', 'tags must be an array of strings.');
  const tags = input.tags.map((t) => (typeof t === 'string' ? t.trim().toLowerCase() : ''));
  if (tags.some((t) => t === '')) throw new HttpError(400, 'validation_failed', 'Each tag must be a non-empty string.');
  if (tags.length > 10) throw new HttpError(400, 'validation_failed', 'A book has at most 10 tags.');
  if (new Set(tags).size !== tags.length) throw new HttpError(400, 'validation_failed', 'Tags must not repeat.');
  return tags;
}

export default function tags(router, ctx) {
  // Replaces every tag of the book; answers the book as it is now.
  router.add('PUT', '/books/:id/tags', async (req, res, { id }) => {
    const book = ctx.books.get(id);
    if (!book) throw new HttpError(404, 'not_found', 'Book not found.');
    const updated = ctx.books.update(id, { tags: normalize(await readJson(req)) });
    sendJson(res, 200, updated);
  });

  // Every tag in use, with the number of books that carry it.
  router.add('GET', '/tags', (req, res) => {
    const counts = new Map();
    for (const book of ctx.books.list()) {
      for (const tag of book.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    const items = [...counts.keys()].sort().map((tag) => ({ tag, books: counts.get(tag) }));
    sendJson(res, 200, { items });
  });
}
