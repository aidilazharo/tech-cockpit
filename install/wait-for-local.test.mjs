import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backendReady, localReady, windowsReady, sqliteSessionReady, waitForLocal } from './wait-for-local.mjs';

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
    if (url.endsWith('/auto-login')) return new Response(null, { status: 204, headers: { 'Set-Cookie': 'tc_access=test; HttpOnly' } });
    if (url.endsWith('/me')) return Response.json({ user: { username: 'sqlite-dev-admin' }, isSystemAdmin: true });
    if (url.endsWith('/traceability')) return Response.json({ items: [{ brId: 'BR-055' }] });
    if (url.endsWith('/logout')) return new Response(null, { status: 204 });
    return new Response('<html></html>', { headers: { 'content-type': 'text/html' } });
  });
  assert.equal(await check(new Response('<html>old preview</html>')), false);
  assert.equal(await check(new Response('reset', { headers: { 'X-TechCockpit-Local-Reset': '1' } })), false);
  assert.equal(await check(new Response('reset', { headers: {
    'X-TechCockpit-Local-Reset': '1', 'Clear-Site-Data': '"cache", "storage"',
  } })), true);
});

test('session readiness rejects mock users and verifies the actual BR catalogue', async () => {
  const check = (username, items) => sqliteSessionReady(async (url, opts) => {
    if (url.endsWith('/auto-login')) {
      assert.equal(opts.method, 'POST');
      return new Response(null, { status: 204, headers: { 'Set-Cookie': 'tc_access=test; HttpOnly' } });
    }
    if (url.endsWith('/me')) {
      assert.equal(opts.headers.Cookie, 'tc_access=test');
      return Response.json({ user: { username }, isSystemAdmin: true });
    }
    if (url.endsWith('/traceability')) return Response.json({ items });
    if (url.endsWith('/logout')) return new Response(null, { status: 204 });
    throw Error('unexpected endpoint');
  });
  assert.equal(await check('mock-user', [{ brId: 'BR-055' }]), false);
  assert.equal(await check('sqlite-dev-admin', []), false);
  assert.equal(await check('sqlite-dev-admin', [{ brId: 'BR-055' }]), true);
});

test('browser launch readiness does not consume auto-login attempts', async () => {
  const requests = [];
  const ready = await windowsReady(async url => {
    requests.push(url);
    if (url.endsWith('/health')) return Response.json({ status: 'ok', database: 'up' });
    if (url.includes('/__techcockpit_reset?')) return new Response('reset', { headers: {
      'X-TechCockpit-Local-Reset': '1', 'Clear-Site-Data': '"cache", "storage"',
    } });
    if (url.endsWith('/')) return new Response('<html></html>', { headers: { 'content-type': 'text/html' } });
    throw Error('Unexpected authentication request during readiness');
  });
  assert.equal(ready, true);
  assert.equal(requests.length, 3);
  assert.equal(requests.some(url => url.includes('/auth/')), false);
});

test('readiness reports the failing proxy HTTP status', async () => {
  const messages = [];
  assert.equal(await windowsReady(async () => new Response('', { status: 502 }), message => messages.push(message)), false);
  assert.deepEqual(messages, ['Frontend API health returned HTTP 502']);
});
