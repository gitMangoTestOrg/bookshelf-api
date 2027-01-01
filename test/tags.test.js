import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

const put = (s, id, body) => fetch(`${s.url}/books/${id}/tags`, {
  method: 'PUT',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

test('PUT /books/:id/tags replaces the tags, trimmed and lower case', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await put(s, book.id, { tags: [' Classic ', 'novel'] });
    assert.equal(res.status, 200);
    assert.deepEqual((await res.json()).tags, ['classic', 'novel']);
  } finally {
    await s.close();
  }
});

test('PUT /books/:id/tags refuses a repeated tag', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await put(s, book.id, { tags: ['a', 'A'] });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'validation_failed');
  } finally {
    await s.close();
  }
});

test('GET /tags counts the books of each tag', async () => {
  const s = await startTestServer();
  try {
    const a = s.books.create({ title: 'Emma' });
    const b = s.books.create({ title: 'Persuasion' });
    await put(s, a.id, { tags: ['classic'] });
    await put(s, b.id, { tags: ['classic', 'romance'] });
    const body = await (await fetch(`${s.url}/tags`)).json();
    assert.deepEqual(body.items, [{ tag: 'classic', books: 2 }, { tag: 'romance', books: 1 }]);
  } finally {
    await s.close();
  }
});
