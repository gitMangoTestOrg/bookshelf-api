import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../src/cache.js';

test('an entry is kept for ttlMs and then expires', () => {
  let t = 1000;
  const c = createCache({ ttlMs: 30000, now: () => t });
  c.set('/books', 'body');
  t += 29999;
  assert.equal(c.get('/books'), 'body');
  t += 1;
  assert.equal(c.get('/books'), undefined);
});

test('an unknown key is a miss', () => {
  const c = createCache({ ttlMs: 1000, now: () => 0 });
  assert.equal(c.get('/nope'), undefined);
});
