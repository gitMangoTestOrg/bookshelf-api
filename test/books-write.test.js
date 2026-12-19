import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

const json = (method, body) => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('POST /books creates a book with 201 and a Location header', async () => {
  const s = await startTestServer();
  try {
    const res = await fetch(`${s.url}/books`, json('POST', { title: 'Emma', author: 'Jane Austen', year: 1815 }));
    assert.equal(res.status, 201);
    assert.ok(res.headers.get('location').startsWith('/books/'));
  } finally {
    await s.close();
  }
});

test('PUT /books/:id updates a book, or 404 when unknown', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await fetch(`${s.url}/books/${book.id}`, json('PUT', { title: 'Persuasion' }));
    assert.equal(res.status, 200);
    assert.equal((await res.json()).title, 'Persuasion');
    assert.equal((await fetch(`${s.url}/books/nope`, json('PUT', { title: 'x' }))).status, 404);
  } finally {
    await s.close();
  }
});

test('DELETE /books/:id removes a book with 204, or 404 when unknown', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    assert.equal((await fetch(`${s.url}/books/${book.id}`, { method: 'DELETE' })).status, 204);
    assert.equal(s.books.get(book.id), undefined);
    assert.equal((await fetch(`${s.url}/books/nope`, { method: 'DELETE' })).status, 404);
  } finally {
    await s.close();
  }
});
