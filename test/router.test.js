import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/router.js';

test('matches a path and captures its id decoded', () => {
  const r = createRouter();
  r.add('GET', '/books/:id', () => 'h');
  assert.equal(r.match('GET', '/books/a%20b').params.id, 'a b');
});

test('tells a wrong method from an unknown path', () => {
  const r = createRouter();
  r.add('GET', '/books', () => {});
  assert.deepEqual(r.match('POST', '/books'), { methodNotAllowed: true });
  assert.equal(r.match('GET', '/nope'), null);
});

test('a trailing slash still matches', () => {
  const r = createRouter();
  r.add('GET', '/books/:id', () => 'h');
  assert.equal(r.match('GET', '/books/1/').params.id, '1');
});
