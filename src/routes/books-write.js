import { HttpError } from '../errors.js';
import { readJson, sendJson } from '../http.js';
import { validateBook } from '../validate.js';

function checked(input, options) {
  const result = validateBook(input, options);
  if (!result.ok) throw new HttpError(400, 'validation_failed', 'The book is not valid.', result.errors);
  return input;
}

export default function booksWrite(router, ctx) {
  router.add('POST', '/books', async (req, res) => {
    const book = ctx.books.create(checked(await readJson(req)));
    res.writeHead(201, { 'content-type': 'application/json', location: `/books/${book.id}` });
    res.end(JSON.stringify(book));
  });

  router.add('PUT', '/books/:id', async (req, res, { id }) => {
    if (!ctx.books.get(id)) throw new HttpError(404, 'not_found', 'Book not found.');
    sendJson(res, 200, ctx.books.update(id, checked(await readJson(req), { partial: true })));
  });

  router.add('DELETE', '/books/:id', (req, res, { id }) => {
    if (!ctx.books.get(id)) throw new HttpError(404, 'not_found', 'Book not found.');
    ctx.books.remove(id);
    res.writeHead(204);
    res.end();
  });
}
