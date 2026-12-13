import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Launch the checked-out development code without fetching or modifying user files.
const root = dirname(dirname(fileURLToPath(import.meta.url)));
if (!existsSync(join(root, '.git'))) {
  console.warn('No Git metadata: use the development branch ZIP or an offline copy of that branch. Source branch cannot be verified.');
} else {
  const result = spawnSync('git', ['symbolic-ref', '--quiet', '--short', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
  });
  const branch = result.stdout?.trim();
  if (result.error || result.status !== 0 || branch !== 'development') {
    console.error('Tech Cockpit local installers require the development branch.');
    console.error('Current branch: ' + (branch || 'unavailable (detached HEAD or Git error)'));
    console.error('Preserve local changes, then run: git switch development');
    console.error('To update online: git pull --ff-only origin development');
    process.exitCode = 1;
  } else {
    console.log('Tech Cockpit source branch: development');
  }
}
