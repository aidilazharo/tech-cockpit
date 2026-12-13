import { MikroORM, NodeSqliteDialect, SqliteDriver } from '@mikro-orm/sql';
import { assertSqliteDevelopment } from './dev-sqlite.js';
import { ENTITIES } from './entities.js';
import { SQLITE_APPLICATION_CONSTRAINTS, SQLITE_CONNECTION_PRAGMAS } from './sqlite-constraints.js';

/** Exercise the real application metadata on an empty, disposable database.
 * Never connects to PostgreSQL, opens a persistent file, seeds users, or serves HTTP.
 * This is a compatibility probe, not a migration/production bootstrap.
 */
export async function runApplicationSqliteProbe() {
  assertSqliteDevelopment(process.env.NODE_ENV);
  const orm = await MikroORM.init({
    driver: SqliteDriver,
    dbName: ':memory:',
    driverOptions: new NodeSqliteDialect(':memory:'),
    schema: 'main',
    entities: ENTITIES,
  });
  try {
    await orm.schema.create({ schema: 'main', includeWildcardSchema: true });
    const connection = orm.em.getConnection();
    for (const statement of [...SQLITE_CONNECTION_PRAGMAS, ...SQLITE_APPLICATION_CONSTRAINTS]) {
      await connection.execute(statement);
    }
    const tables = await connection.execute<{ name: string }[]>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    );
    const constraints = await connection.execute<{ name: string }[]>(
      "SELECT name FROM sqlite_master WHERE name IN ('audit_log_no_update', 'audit_log_no_delete', 'approval_instance_one_active', 'sad_version_one_open', 'sad_version_one_current') ORDER BY name",
    );
    const integrity = await connection.execute<{ integrity_check: string }[]>('PRAGMA integrity_check');
    return {
      tables: tables.map((row) => row.name),
      constraints: constraints.map((row) => row.name),
      integrity: integrity.map((row) => row.integrity_check),
    };
  } finally {
    await orm.close(true);
  }
}
