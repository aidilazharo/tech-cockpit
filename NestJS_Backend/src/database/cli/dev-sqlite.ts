import { closeSync, existsSync, lstatSync, mkdirSync, openSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertSqliteDevelopment, openDevSqlite, runDevSqliteSmoke } from '../dev-sqlite.js';

assertSqliteDevelopment(process.env.NODE_ENV);
const [command, ...rest] = process.argv.slice(2);
if (rest.length || (command !== 'prepare' && command !== 'smoke')) {
  throw new Error('Usage: npm run db:sqlite -- prepare | smoke');
}
if (command === 'smoke') {
  await runDevSqliteSmoke();
  console.log('SQLite fixture round-trip passed.');
} else {
  const dir = resolve('.dev-sqlite');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (lstatSync(dir).isSymbolicLink() || !lstatSync(dir).isDirectory()) {
    throw new Error('Refusing a non-directory or symlink fixture directory');
  }
  const file = resolve(dir, 'fixtures.sqlite');
  if (existsSync(file)) {
    throw new Error('Fixture database already exists; no schema or data was modified. Use smoke for an isolated check.');
  }
  // Exclusive creation prevents opening/replacing an existing file.
  closeSync(openSync(file, 'wx', 0o600));
  const orm = await openDevSqlite(file);
  try {
    await orm.schema.create();
    console.log('Local SQLite fixture database created: .dev-sqlite/fixtures.sqlite');
  } finally {
    await orm.close(true);
  }
}
