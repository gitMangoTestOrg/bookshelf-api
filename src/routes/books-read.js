import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { HttpError } from '../errors.js';
import { sendJson } from '../http.js';

const listDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'list');

// List steps in src/list, in filename order. Each default-exports { apply({ items, query, meta }) }.
async function listSteps() {
  if (!fs.existsSync(listDir)) return [];
  const files = fs.readdirSync(listDir).filter((f) => f.endsWith('.js')).sort();
  const mods = await Promise.all(files.map((f) => import(pathToFileURL(path.join(listDir, f)).href)));
  return mods.map((m) => m.default);
}

export default function booksRead(router, ctx) {
  router.add('GET', '/books/:id', (req, res, { id }) => {
    const book = ctx.books.get(id);
    if (!book) throw new HttpError(404, 'not_found', 'Book not found.');
    const body = JSON.stringify(book);
    const etag = `W/"${createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { etag });
      return res.end();
    }
    res.writeHead(200, { 'content-type': 'application/json', etag });
    res.end(body);
  });

  router.add('GET', '/books', async (req, res) => {
    const query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
    const meta = {};
    let items = ctx.books.list();
    for (const step of await listSteps()) items = step.apply({ items, query, meta });
    sendJson(res, 200, { items, ...meta });
  });
}
