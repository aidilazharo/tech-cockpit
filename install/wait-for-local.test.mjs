import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localReady, waitForLocal } from './wait-for-local.mjs';

test('only accepts healthy SQLite API and a successful HTML page', async () => {
  const check = (health, page) => localReady(async url => url.endsWith('/health') ? health : page);
  const healthy = () => Response.json({ status: 'ok', database: 'up' });
  const html = () => new Response('<html></html>', { headers: { 'content-type': 'text/html' } });
  assert.equal(await check(healthy(), html()), true);
  assert.equal(await check(Response.json({ status: 'ok', database: 'down' }), html()), false);
  assert.equal(await check(new Response('', { status: 502 }), html()), false);
  assert.equal(await check(healthy(), new Response('', { status: 503 })), false);
  assert.equal(await check(healthy(), Response.json({})), false);
  assert.equal(await localReady(async () => { throw Error('offline'); }), false);
});

test('waits for readiness and exits on timeout', async () => {
  let calls = 0;
  assert.equal(await waitForLocal({ ready: async () => ++calls >= 2, timeoutMs: 1000, intervalMs: 1, report: () => {} }), true);
  assert.equal(calls, 2);
  assert.equal(await waitForLocal({ ready: async () => false, timeoutMs: 0, intervalMs: 1, report: () => {} }), false);
});
