import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCollection } from '../src/store.js';

test('create, get, update and remove', () => {
  const c = createCollection();
  const a = c.create({ title: 'A' });
  assert.equal(a.id, '1');
  assert.ok(a.createdAt);
  assert.equal(c.get('1').title, 'A');
  assert.equal(c.update('1', { title: 'B' }).title, 'B');
  assert.equal(c.remove('1'), true);
  assert.equal(c.get('1'), undefined);
});

test('an unknown id is undefined or false', () => {
  const c = createCollection();
  assert.equal(c.get('9'), undefined);
  assert.equal(c.update('9', { title: 'x' }), undefined);
  assert.equal(c.remove('9'), false);
});

test('initial records keep their ids and the counter continues after them', () => {
  const c = createCollection({ initial: [{ id: '3', title: 'x' }, { id: '5', title: 'y' }] });
  assert.equal(c.list().length, 2);
  assert.equal(c.create({ title: 'z' }).id, '6');
});
