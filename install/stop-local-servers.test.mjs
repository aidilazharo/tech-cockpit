import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNetstat, parseSs, identifyTechCockpit } from './stop-local-servers.mjs';

test('Windows listener scan ignores established connections, UDP and other ports', () => {
  assert.deepEqual(parseNetstat([
    'TCP 127.0.0.1:3000 0.0.0.0:0 LISTENING 123',
    'TCP [::1]:5173 [::]:0 LISTENING 456',
    'TCP 127.0.0.1:5173 127.0.0.1:1234 ESTABLISHED 789',
    'TCP 127.0.0.1:80 0.0.0.0:0 LISTENING 99',
    'UDP 127.0.0.1:3000 *:* 42',
  ].join('\r\n')), [
    { address: '127.0.0.1', port: 3000, pid: 123 },
    { address: '::1', port: 5173, pid: 456 },
  ]);
});

test('Linux listener scan retains unidentified listeners instead of ignoring them', () => {
  assert.deepEqual(parseSs([
    'LISTEN 0 511 127.0.0.1:3000 0.0.0.0:* users:(("node",pid=123,fd=20))',
    'LISTEN 0 511 [::1]:5173 [::]:*',
  ].join('\n')), [
    { address: '127.0.0.1', port: 3000, pid: 123 },
    { address: '::1', port: 5173, pid: null },
  ]);
});

test('frontend identification accepts current reset endpoint and legacy app title only', async () => {
  const entry = { address: '::1', port: 5173, pid: 456 };
  assert.equal(await identifyTechCockpit(entry, async () => ({ status: 200, headers: { 'x-techcockpit-local-reset': '1' }, body: '' })), true);
  assert.equal(await identifyTechCockpit(entry, async () => ({ status: 200, headers: {}, body: '<title>AIA TechCockpit</title>' })), true);
  assert.equal(await identifyTechCockpit(entry, async () => ({ status: 200, headers: {}, body: '<title>Other Vite app</title>' })), false);
  assert.equal(await identifyTechCockpit({ ...entry, address: '192.168.1.2' }, async () => { throw Error('must not probe LAN'); }), false);
});

test('backend identification needs healthy database and exact development redirect', async () => {
  const entry = { address: '127.0.0.1', port: 3000, pid: 123 };
  const check = location => identifyTechCockpit(entry, async (_host, _port, path) =>
    path.endsWith('/health') ? { status: 200, headers: {}, body: '{"status":"ok","database":"up"}' } :
      { status: 303, headers: { location }, body: '' });
  assert.equal(await check('http://localhost:5173'), true);
  assert.equal(await check('https://unrelated.example'), false);
});
