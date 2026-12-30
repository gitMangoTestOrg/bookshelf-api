import { HttpError } from '../errors.js';
import { sendJson } from '../http.js';

// GET /authors/:id/books: the books whose authorId is that author.
export default function authorBooks(router, ctx) {
  router.add('GET', '/authors/:id/books', (req, res, { id }) => {
    if (!ctx.authors.get(id)) throw new HttpError(404, 'not_found', 'Author not found.');
    const items = ctx.books.list().filter((book) => book.authorId === id);
    sendJson(res, 200, { items });
  });
}
