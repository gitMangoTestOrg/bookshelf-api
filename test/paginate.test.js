import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

const seed = (s, n) => {
  for (let i = 0; i < n; i++) s.books.create({ title: `Book ${i}`, author: 'Anon' });
};

test('a page is sliced by page and limit', async () => {
  const s = await startTestServer();
  try {
    seed(s, 25);
    const body = await (await fetch(`${s.url}/books?page=2&limit=20`)).json();
    assert.equal(body.items.length, 5);
    assert.equal(body.page, 2);
  } finally {
    await s.close();
  }
});

test('pages counts every page, a partial one included', async () => {
  const s = await startTestServer();
  try {
    seed(s, 41);
    const body = await (await fetch(`${s.url}/books?limit=20`)).json();
    assert.equal(body.pages, 3);
    assert.equal(body.total, 41);
  } finally {
    await s.close();
  }
});

test('a limit above 100 or a word is 400 invalid_pagination', async () => {
  const s = await startTestServer();
  try {
    const a = await fetch(`${s.url}/books?limit=101`);
    assert.equal(a.status, 400);
    assert.equal((await a.json()).error.code, 'invalid_pagination');
    assert.equal((await fetch(`${s.url}/books?page=x`)).status, 400);
  } finally {
    await s.close();
  }
});
