import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpError, errorBody, statusOf } from '../src/errors.js';

test('an HttpError answers its own code and message', () => {
  const body = errorBody(new HttpError(404, 'not_found', 'No such book.'));
  assert.deepEqual(body, { error: { code: 'not_found', message: 'No such book.', details: undefined } });
  assert.equal(statusOf(new HttpError(404, 'not_found', 'x')), 404);
});

test('an unexpected error answers 500 with a fixed message and a request id', () => {
  const prev = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    assert.equal(statusOf(new Error('boom')), 500);
    const body = errorBody(new Error('boom'));
    assert.equal(body.error.code, 'internal');
    assert.equal(body.error.message, 'Internal error');
    assert.ok(body.error.requestId);
  } finally {
    if (prev === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prev;
  }
});
