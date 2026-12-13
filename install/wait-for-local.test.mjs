import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backendReady, localReady, windowsReady, waitForLocal } from './wait-for-local.mjs';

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

test('backend readiness checks the direct loopback health endpoint and requires a healthy database', async () => {
  assert.equal(await backendReady(async url => {
    assert.equal(url, 'http://127.0.0.1:3000/api/v1/health');
    return Response.json({ status: 'ok', database: 'up' });
  }), true);
  assert.equal(await backendReady(async () => Response.json({ status: 'ok', database: 'down' })), false);
  assert.equal(await backendReady(async () => new Response('', { status: 503 })), false);
  assert.equal(await backendReady(async () => { throw Error('connection refused'); }), false);
});

test('Windows launch refuses an old preview without the scoped reset handler', async () => {
  const check = reset => windowsReady(async url => {
    if (url.endsWith('/health')) return Response.json({ status: 'ok', database: 'up' });
    if (url.includes('/__techcockpit_reset?')) return reset;
    return new Response('<html></html>', { headers: { 'content-type': 'text/html' } });
  });
  assert.equal(await check(new Response('<html>old preview</html>')), false);
  assert.equal(await check(new Response('reset', { headers: { 'X-TechCockpit-Local-Reset': '1' } })), false);
  assert.equal(await check(new Response('reset', { headers: {
    'X-TechCockpit-Local-Reset': '1', 'Clear-Site-Data': '"cache", "storage"',
  } })), true);
});
