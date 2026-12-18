import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config.js';

test('defaults apply when nothing is set', () => {
  assert.deepEqual(loadConfig({}), { port: 3000, dataFile: './data/bookshelf.json', logLevel: null, rateLimitPerMinute: 60 });
});

test('values come from the environment', () => {
  const config = loadConfig({ PORT: '8080', DATA_FILE: 'data/other.json', LOG_LEVEL: 'info', RATE_LIMIT_PER_MINUTE: '120' });
  assert.deepEqual(config, { port: 8080, dataFile: 'data/other.json', logLevel: 'info', rateLimitPerMinute: 120 });
});

test('a non-numeric PORT or limit is refused, naming the variable', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT must be a whole number/);
  assert.throws(() => loadConfig({ RATE_LIMIT_PER_MINUTE: 'lots' }), /RATE_LIMIT_PER_MINUTE must be a whole number/);
});

test('an unknown LOG_LEVEL is refused', () => {
  assert.throws(() => loadConfig({ LOG_LEVEL: 'loud' }), /LOG_LEVEL must be one of debug, info, warn, error/);
});
