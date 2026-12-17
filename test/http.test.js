import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Readable } from 'node:stream';
import { readJson, sendJson, MAX_BODY_BYTES } from '../src/http.js';
import { statusOf, errorBody } from '../src/errors.js';

test('a body declared larger than 1 MB is refused with 413 before it is read', async () => {
  const req = Readable.from(['{}']);
  req.headers = { 'content-length': String(MAX_BODY_BYTES + 1) };
  await assert.rejects(readJson(req), { status: 413, code: 'payload_too_large' });
});

test('a body without a Content-Length stops being read once it passes 1 MB', async () => {
  const half = 'x'.repeat(512 * 1024);
  const req = Readable.from([half, half, half]);
  req.headers = {};
  await assert.rejects(readJson(req), { status: 413, code: 'payload_too_large' });
});

test('over HTTP, an oversized body answers 413 and a small one is still read', async () => {
  const server = http.createServer(async (req, res) => {
    try {
      sendJson(res, 200, await readJson(req));
    } catch (err) {
      sendJson(res, statusOf(err), errorBody(err));
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  try {
    assert.equal((await fetch(url, { method: 'POST', body: 'x'.repeat(MAX_BODY_BYTES + 1) })).status, 413);
    const small = await fetch(url, { method: 'POST', body: '{"title":"Emma"}' });
    assert.equal(small.status, 200);
    assert.deepEqual(await small.json(), { title: 'Emma' });
  } finally {
    server.close();
  }
});
