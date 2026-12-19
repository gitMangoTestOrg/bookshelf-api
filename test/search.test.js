import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/server.js';

test('?q= finds a book by part of its title, without accents', async () => {
  const s = await startTestServer();
  try {
    s.books.create({ title: 'Cien años de soledad', author: 'Gabriel García Márquez' });
    s.books.create({ title: 'Emma', author: 'Jane Austen' });
    const body = await (await fetch(`${s.url}/books?q=anos`)).json();
    assert.deepEqual(body.items.map((b) => b.title), ['Cien años de soledad']);
  } finally {
    await s.close();
  }
});

test('a blank q keeps every book', async () => {
  const s = await startTestServer();
  try {
    s.books.create({ title: 'Emma', author: 'Jane Austen' });
    s.books.create({ title: 'Persuasion', author: 'Jane Austen' });
    const body = await (await fetch(`${s.url}/books?q=%20`)).json();
    assert.equal(body.items.length, 2);
  } finally {
    await s.close();
  }
});

test('the query is folded too, so AÑOS finds the same book', async () => {
  const s = await startTestServer();
  try {
    s.books.create({ title: 'Cien años de soledad', author: 'Gabriel García Márquez' });
    const body = await (await fetch(`${s.url}/books?q=${encodeURIComponent('AÑOS')}`)).json();
    assert.equal(body.items.length, 1);
  } finally {
    await s.close();
  }
});
