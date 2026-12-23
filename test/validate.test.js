import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateBook, validIsbn } from '../src/validate.js';

const book = { title: 'Emma', author: 'Jane Austen', year: 1815 };

test('a complete book is valid', () => {
  assert.equal(validateBook(book).ok, true);
});

test('title and author are required', () => {
  const r = validateBook({ year: 1815 });
  assert.deepEqual(r.errors.map((e) => e.field).sort(), ['author', 'title']);
});

test('the year must be a whole number in range', () => {
  assert.equal(validateBook({ ...book, year: 1200 }).ok, false);
  assert.equal(validateBook({ ...book, year: 1815.5 }).ok, false);
});

test('unknown fields are rejected', () => {
  assert.equal(validateBook({ ...book, colour: 'red' }).ok, false);
});

test('a partial update may leave fields out', () => {
  assert.equal(validateBook({ year: 1820 }, { partial: true }).ok, true);
});

test('an ISBN-10 checksum is checked', () => {
  assert.equal(validIsbn('0-306-40615-2'), true);
  assert.equal(validIsbn('0-306-40615-3'), false);
});

test('a wrong ISBN-13 checksum is rejected', () => {
  assert.equal(validIsbn('978-0-306-40615-8'), false);
});

test('a valid ISBN-13 is accepted', () => {
  assert.equal(validIsbn('978-0-306-40615-7'), true);
});
