import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Check direct locked packages and the actual local CLI launcher, not merely the directory. */
export function dependencyProblems(root, cli, platform = process.platform) {
  const problems = [];
  const cliPackages = { nest: '@nestjs/cli', vite: 'vite' };
  if (!Object.hasOwn(cliPackages, cli)) return ['Unsupported CLI: ' + cli];
  const modules = join(root, 'node_modules');
  if (!existsSync(modules)) return ['node_modules is missing'];
  const read = path => JSON.parse(readFileSync(path, 'utf8'));
  try {
    const manifest = read(join(root, 'package.json'));
    const lock = read(join(root, 'package-lock.json'));
    for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
      const installedPath = join(modules, name, 'package.json');
      try {
        const installed = read(installedPath);
        const expected = lock.packages?.['node_modules/' + name]?.version;
        if (!expected || installed.version !== expected) {
          problems.push(name + ': installed ' + installed.version + ', expected ' + (expected ?? 'lockfile entry'));
        }
      } catch {
        problems.push(name + ': missing or unreadable');
      }
    }
    const pkgDir = join(modules, cliPackages[cli]);
    const pkg = read(join(pkgDir, 'package.json'));
    const entry = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.[cli];
    if (!entry || !statSync(join(pkgDir, entry)).isFile()) problems.push(cli + ': missing CLI entry');
  } catch {
    problems.push(cli + ': package metadata or CLI entry missing or unreadable');
  }
  const launcher = join(modules, '.bin', cli + (platform === 'win32' ? '.cmd' : ''));
  try {
    if (!statSync(launcher).isFile()) problems.push(cli + ': invalid local launcher');
  } catch {
    problems.push(cli + ': missing local launcher');
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = dependencyProblems(process.cwd(), process.argv[2]);
  if (problems.length) {
    console.error(problems.map(problem => '  ' + problem).join('\n'));
    process.exitCode = 1;
  }
}
