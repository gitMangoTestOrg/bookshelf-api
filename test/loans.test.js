import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

const lend = (s, id, body) => fetch(`${s.url}/books/${id}/loan`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

test('a book is lent, listed and returned', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await lend(s, book.id, { reader: 'Ana', days: 14 });
    assert.equal(res.status, 201);
    assert.equal((await (await fetch(`${s.url}/loans`)).json()).items.length, 1);
    const back = await fetch(`${s.url}/books/${book.id}/loan`, { method: 'DELETE' });
    assert.equal(back.status, 204);
    assert.equal((await (await fetch(`${s.url}/loans`)).json()).items.length, 0);
  } finally {
    await s.close();
  }
});

test('lending an unknown book is 404', async () => {
  const s = await startTestServer();
  try {
    const res = await lend(s, 'nope', { reader: 'Ana', days: 7 });
    assert.equal(res.status, 404);
  } finally {
    await s.close();
  }
});
