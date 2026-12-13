import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installDependencies } from './install-dependencies.mjs';

async function exercise(results, strictOffline = false) {
  const calls = [];
  const code = await installDependencies({
    strictOffline, report: () => {},
    run: async args => { calls.push(args); return results[calls.length - 1]; },
  });
  return { code, calls };
}
test('complete cache avoids registry fallback', async () => {
  const { code, calls } = await exercise([{ code: 0, output: '' }]);
  assert.equal(code, 0);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].includes('--offline'));
});
test('missing cache falls back to configured registry only in normal mode', async () => {
  const results = [{ code: 1, output: 'npm error code ENOTCACHED' }, { code: 0, output: '' }];
  const normal = await exercise(results);
  assert.equal(normal.code, 0);
  assert.equal(normal.calls.length, 2);
  assert.ok(normal.calls[1].includes('--prefer-offline'));
  const offline = await exercise(results, true);
  assert.equal(offline.code, 1);
  assert.equal(offline.calls.length, 1);
});
test('locked files and forbidden registry errors do not trigger reinstall attempts', async () => {
  for (const error of ['EPERM', 'EACCES', 'EBUSY', 'E403', 'ENOTCACHED EPERM']) {
    const result = await exercise([{ code: 1, output: error }]);
    assert.equal(result.code, 1);
    assert.equal(result.calls.length, 1);
  }
});
