import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createFileStorage } from '../src/storage.js';
import { createCollection } from '../src/store.js';

test('a missing file loads as empty data', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookshelf-'));
  assert.deepEqual(createFileStorage(path.join(dir, 'x.json')).load(), { books: [], authors: [] });
  fs.rmSync(dir, { recursive: true, force: true });
});

test('save creates the directory and load reads back what was saved', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookshelf-'));
  const file = path.join(dir, 'sub', 'data.json');
  const storage = createFileStorage(file);
  storage.save({ books: [{ id: '1', title: 'Emma' }], authors: [] });
  assert.deepEqual(storage.load().books, [{ id: '1', title: 'Emma' }]);
  assert.deepEqual(fs.readdirSync(path.dirname(file)), ['data.json']);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('onChange runs after each create, update and remove', () => {
  let calls = 0;
  const c = createCollection({ onChange: () => calls++ });
  const a = c.create({ title: 'A' });
  c.update(a.id, { title: 'B' });
  c.remove(a.id);
  assert.equal(calls, 3);
});
