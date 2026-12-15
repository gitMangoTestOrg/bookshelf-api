import { HttpError } from '../errors.js';
import { readJson, sendJson } from '../http.js';

export default function booksWrite(router, ctx) {
  router.add('POST', '/books', async (req, res) => {
    const book = ctx.books.create(await readJson(req));
    res.writeHead(200, { 'content-type': 'application/json', location: `/books/${book.id}` });
    res.end(JSON.stringify(book));
  });

  router.add('PUT', '/books/:id', async (req, res, { id }) => {
    if (!ctx.books.get(id)) throw new HttpError(404, 'not_found', 'Book not found.');
    sendJson(res, 200, ctx.books.update(id, await readJson(req)));
  });

  router.add('DELETE', '/books/:id', (req, res, { id }) => {
    if (!ctx.books.get(id)) throw new HttpError(404, 'not_found', 'Book not found.');
    ctx.books.remove(id);
    res.writeHead(204);
    res.end();
  });
}
