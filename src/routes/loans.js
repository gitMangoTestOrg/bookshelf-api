import { HttpError } from '../errors.js';
import { createCollection } from '../store.js';
import { readJson, sendJson } from '../http.js';

// An open loan is one record in ctx.loans: { bookId, reader, days, dueDay }. The collection is made on first use.
export default function loans(router, ctx) {
  ctx.loans ??= createCollection();

  router.add('POST', '/books/:id/loan', async (req, res, { id }) => {
    if (!ctx.books.get(id)) throw new HttpError(404, 'not_found', 'Book not found.');
    const { reader, days } = await readJson(req);
    if (typeof reader !== 'string' || !reader.trim() || !Number.isInteger(days) || days < 1 || days > 60) {
      throw new HttpError(400, 'validation_failed', 'reader must be a name and days a whole number from 1 to 60.');
    }
    const dueDay = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
    const loan = ctx.loans.create({ bookId: id, reader: reader.trim(), days, dueDay });
    sendJson(res, 201, loan);
  });

  router.add('DELETE', '/books/:id/loan', (req, res, { id }) => {
    const loan = ctx.loans.list().find((l) => l.bookId === id);
    if (!loan) throw new HttpError(404, 'not_found', 'This book is not on loan.');
    ctx.loans.remove(loan.id);
    res.writeHead(204);
    res.end();
  });

  router.add('GET', '/loans', (req, res) => sendJson(res, 200, { items: ctx.loans.list() }));
}
