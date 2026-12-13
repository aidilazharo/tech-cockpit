import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dependencyProblems } from './check-dependencies.mjs';

for (const [cli, pkg] of [['nest', '@nestjs/cli'], ['vite', 'vite']]) {
  test(cli + ': detects missing folder, missing Windows launcher and version mismatch', () => {
    const root = mkdtempSync(join(tmpdir(), 'tc-deps-'));
    try {
      assert.deepEqual(dependencyProblems(root, cli, 'win32'), ['node_modules is missing']);
      const modules = join(root, 'node_modules');
      const dir = join(modules, pkg);
      mkdirSync(dir, { recursive: true });
      mkdirSync(join(modules, '.bin'));
      writeFileSync(join(root, 'package.json'), JSON.stringify({ devDependencies: { [pkg]: '^1.0.0' } }));
      writeFileSync(join(root, 'package-lock.json'), JSON.stringify({ packages: { ['node_modules/' + pkg]: { version: '1.0.0' } } }));
      const metadata = version => JSON.stringify({ version, bin: { [cli]: 'cli.js' } });
      writeFileSync(join(dir, 'package.json'), metadata('1.0.0'));
      writeFileSync(join(dir, 'cli.js'), '');
      assert.ok(dependencyProblems(root, cli, 'win32').some(p => p.includes('missing local launcher')));
      writeFileSync(join(modules, '.bin', cli + '.cmd'), '');
      writeFileSync(join(modules, '.bin', cli), '');
      assert.deepEqual(dependencyProblems(root, cli, 'win32'), []);
      assert.deepEqual(dependencyProblems(root, cli, 'linux'), []);
      writeFileSync(join(dir, 'package.json'), metadata('2.0.0'));
      assert.ok(dependencyProblems(root, cli, 'win32').some(p => p.includes('expected 1.0.0')));
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
}
