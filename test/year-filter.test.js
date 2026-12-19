import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

test('yearFrom and yearTo keep the books in that range, both years included', async () => {
  const s = await startTestServer();
  try {
    s.books.create({ title: 'Old', year: 1800 });
    s.books.create({ title: 'Middle', year: 1850 });
    s.books.create({ title: 'New', year: 1900 });
    const body = await (await fetch(`${s.url}/books?yearFrom=1800&yearTo=1900`)).json();
    assert.deepEqual(body.items.map((b) => b.title), ['Old', 'Middle', 'New']);
  } finally {
    await s.close();
  }
});

test('yearFrom above yearTo answers 400 invalid_year_range', async () => {
  const s = await startTestServer();
  try {
    const res = await fetch(`${s.url}/books?yearFrom=1900&yearTo=1800`);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'invalid_year_range');
  } finally {
    await s.close();
  }
});
