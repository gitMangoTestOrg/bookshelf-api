import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

const rate = (url, id, score) => fetch(`${url}/books/${id}/ratings`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ score }),
});

test('ratings add up and the average is rounded to one decimal', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    assert.equal((await rate(s.url, book.id, 4)).status, 201);
    assert.equal((await rate(s.url, book.id, 5)).status, 201);
    assert.equal((await rate(s.url, book.id, 5)).status, 201);
    const res = await fetch(`${s.url}/books/${book.id}/ratings`);
    assert.deepEqual(await res.json(), { count: 3, average: 4.7 });
  } finally {
    await s.close();
  }
});

test('an unrated book has a null average', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await fetch(`${s.url}/books/${book.id}/ratings`);
    assert.deepEqual(await res.json(), { count: 0, average: null });
  } finally {
    await s.close();
  }
});

test('an unknown book is 404 for both verbs', async () => {
  const s = await startTestServer();
  try {
    assert.equal((await rate(s.url, 'nope', 3)).status, 404);
    assert.equal((await fetch(`${s.url}/books/nope/ratings`)).status, 404);
  } finally {
    await s.close();
  }
});

test('a score of 0 is refused with 400 validation_failed', async () => {
  const s = await startTestServer();
  try {
    const book = s.books.create({ title: 'Emma' });
    const res = await rate(s.url, book.id, 0);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'validation_failed');
  } finally {
    await s.close();
  }
});
