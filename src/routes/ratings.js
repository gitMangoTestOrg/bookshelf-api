import { HttpError } from '../errors.js';
import { readJson, sendJson } from '../http.js';
import { findBookOr404 } from '../lookup.js';

// A rating is an integer from 1 to 5. The book keeps the count and the sum of its ratings.
function summary(book) {
  const count = book.ratingCount ?? 0;
  const sum = book.ratingSum ?? 0;
  return { count, average: count ? Math.round((sum / count) * 10) / 10 : null };
}

export default function ratings(router, ctx) {
  router.add('POST', '/books/:id/ratings', async (req, res, { id }) => {
    const book = findBookOr404(ctx.books, id);
    const body = await readJson(req);
    const score = body?.score;
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new HttpError(400, 'validation_failed', 'The rating is not valid.', [{ field: 'score', message: 'must be an integer from 1 to 5' }]);
    }
    const updated = ctx.books.update(id, {
      ratingCount: (book.ratingCount ?? 0) + 1,
      ratingSum: (book.ratingSum ?? 0) + score,
    });
    sendJson(res, 201, summary(updated));
  });

  router.add('GET', '/books/:id/ratings', (req, res, { id }) => {
    const book = findBookOr404(ctx.books, id);
    sendJson(res, 200, summary(book));
  });
}
