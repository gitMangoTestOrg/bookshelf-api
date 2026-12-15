import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

test('GET /books/:id answers the book, or 404 when unknown', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const ok = await fetch(`${s.url}/books/${book.id}`);
    assert.equal(ok.status, 200);
    assert.equal((await ok.json()).title, 'Emma');
    const missing = await fetch(`${s.url}/books/nope`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, 'not_found');
  } finally {
    await s.close();
  }
});

test('GET /books lists every book', async () => {
  const s = await startTestServer();
  try {
    s.books.create({ title: 'Emma' });
    const body = await (await fetch(`${s.url}/books`)).json();
    assert.equal(body.items.length, 1);
  } finally {
    await s.close();
  }
});
