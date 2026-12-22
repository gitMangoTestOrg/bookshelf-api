import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRateLimiter } from '../src/rateLimit.js';
import { createApp } from '../src/app.js';
import { createCollection } from '../src/store.js';

async function serve(env) {
  const server = http.createServer(await createApp({ books: createCollection(), authors: createCollection(), env }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((resolve) => server.close(resolve)) };
}

test('a client gets limit requests, then is refused; another client is not affected', () => {
  const r = createRateLimiter({ limit: 2, now: () => 0 });
  assert.equal(r.take('a').allowed, true);
  assert.equal(r.take('a').allowed, true);
  assert.equal(r.take('a').allowed, false);
  assert.equal(r.take('b').allowed, true);
});

test('tokens come back as the minute passes', () => {
  let t = 0;
  const r = createRateLimiter({ limit: 2, now: () => t });
  r.take('a');
  r.take('a');
  t = 30000;
  assert.equal(r.take('a').allowed, true);
});

test('over the limit the answer is 429 with Retry-After and the limit headers', async () => {
  const s = await serve({ RATE_LIMIT_PER_MINUTE: '1' });
  try {
    const first = await fetch(`${s.url}/nope`);
    assert.equal(first.status, 404);
    assert.equal(first.headers.get('x-ratelimit-limit'), '1');
    assert.equal(first.headers.get('x-ratelimit-remaining'), '0');
    const second = await fetch(`${s.url}/nope`);
    assert.equal(second.status, 429);
    assert.ok(Number(second.headers.get('retry-after')) > 0);
    assert.equal((await second.json()).error.code, 'rate_limited');
  } finally {
    await s.close();
  }
});

test('/health is exempt from the limit', async () => {
  const s = await serve({ RATE_LIMIT_PER_MINUTE: '1' });
  try {
    for (let i = 0; i < 3; i++) {
      const res = await fetch(`${s.url}/health`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('x-ratelimit-limit'), null);
    }
  } finally {
    await s.close();
  }
});

test('buckets idle for ten minutes are dropped', () => {
  let t = 0;
  const r = createRateLimiter({ limit: 5, now: () => t });
  r.take('a');
  t = 11 * 60 * 1000;
  r.take('b');
  assert.equal(r.size, 1);
});

test('the limiter keeps at most 10,000 clients, dropping the oldest', () => {
  const r = createRateLimiter({ limit: 5, now: () => 0 });
  for (let i = 0; i < 10001; i++) r.take(`client-${i}`);
  assert.equal(r.size, 10000);
});
