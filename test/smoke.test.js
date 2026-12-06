import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('../src/index.js', import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

// The port is free only at the moment it is picked: node --test runs files in
// parallel, so another process may take it before the server binds. Retry on a
// new port when the child dies early (EADDRINUSE).
async function tryOnce() {
  const port = await freePort();
  const child = spawn(process.execPath, [entry], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  let exited = false;
  child.once('exit', () => { exited = true; });
  try {
    for (let i = 0; i < 50 && !exited; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/health`);
        // an answer counts only if our child is still alive (not a stranger on the port)
        await sleep(50);
        if (exited) break;
        return { res, body: await res.json() };
      } catch {
        await sleep(100);
      }
    }
    return null;
  } finally {
    child.kill();
  }
}

test('the server answers GET /health', async () => {
  let result = null;
  for (let attempt = 0; attempt < 5 && !result; attempt++) result = await tryOnce();
  assert.ok(result, 'the server did not start');
  assert.equal(result.res.status, 200);
  assert.deepEqual(result.body, { status: 'ok' });
});
