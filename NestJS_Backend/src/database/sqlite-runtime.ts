import { closeSync, existsSync, lstatSync, openSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { MikroORM, SqliteDriver } from '@mikro-orm/sql';
import { SqliteDialect } from 'kysely';
import type { Env } from '../config/env.js';
import { ENTITIES } from './entities.js';
import { TctCommentary } from '../modules/tct/tct-commentary.entity.js';
import { migrateTctSqlite } from './tct-sqlite-migration.js';
import { TctDomainReport } from '../modules/tct/tct-domain-report.entity.js';
import { migrateTctDomainSqlite } from './tct-domain-sqlite-migration.js';
import { TctUpload } from '../modules/tct/tct-upload.entity.js';
import { migrateTctUploadSqlite } from './tct-upload-sqlite-migration.js';
import { TctWorkflow } from '../modules/tct/tct-workflow.entity.js';
import { migrateTctWorkflowSqlite } from './tct-workflow-sqlite-migration.js';
import { GateProject } from '../modules/gate/gate-project.entity.js';
import { migrateGateTeamSqlite } from './gate-team-sqlite-migration.js';
import { migrateGateSqlite } from './gate-sqlite-migration.js';
import { SQLITE_APPLICATION_CONSTRAINTS, SQLITE_CONNECTION_PRAGMAS } from './sqlite-constraints.js';
import { Role } from '../modules/access/role.entity.js';
import { RoleAssignment } from '../modules/access/role-assignment.entity.js';
import { User } from '../modules/identity/user.entity.js';
import { SadDiagramDefaults } from '../modules/sad/sad.entities.js';

export const SQLITE_DEV_USERNAME = 'sqlite-dev-admin';
const SCHEMA_VERSION = 7;

/** Per-connection setup, including REPLACE protection for audit rows. */
export function buildDevRuntimeSqliteConfig(env: Env) {
  if (env.DB_DRIVER !== 'sqlite' || env.SQLITE_DEV_ONLY !== 'true' ||
      !env.DB_PATH || !['development', 'test'].includes(env.NODE_ENV)) {
    throw new Error('SQLite runtime is restricted to explicit synthetic-data development mode');
  }
  const filename = env.DB_PATH;
  const dialect = new SqliteDialect({
    database: async () => {
      const db = new DatabaseSync(filename);
      try {
        for (const sql of SQLITE_CONNECTION_PRAGMAS) db.exec(sql);
        db.exec('PRAGMA busy_timeout = 5000');
        return {
          prepare(sql: string) {
            const statement = db.prepare(sql);
            return {
              reader: /^\s*(select|pragma|explain|with)/i.test(sql) || /\breturning\b/i.test(sql),
              all: (params: readonly unknown[]) => statement.all(...params as SQLInputValue[]),
              run: (params: readonly unknown[]) => statement.run(...params as SQLInputValue[]),
              iterate: (params: readonly unknown[]) => statement.iterate(...params as SQLInputValue[]),
            };
          },
          close: () => db.close(),
        };
      } catch (error) {
        db.close();
        throw error;
      }
    },
  });
  return { driver: SqliteDriver, dbName: filename, driverOptions: dialect, schema: 'main', entities: [...ENTITIES, GateProject, TctCommentary, TctDomainReport, TctUpload, TctWorkflow] };
}

/** Initialize exactly one synthetic development database. Never alter an existing unknown schema.
 * A failed initialization is left on disk for diagnosis, not silently replaced.
 */
export async function prepareDevRuntimeSqlite(env: Env): Promise<void> {
  const config = buildDevRuntimeSqliteConfig(env);
  const file = config.dbName;
  const fresh = !existsSync(file);
  if (fresh) closeSync(openSync(file, 'wx', 0o600));
  const info = lstatSync(file);
  // NTFS uses Windows ACLs, not POSIX group/other permission bits. The local
  // PowerShell launcher creates a private ACL-protected directory in LOCALAPPDATA.
  const windowsLocal = process.platform === 'win32' && env.DEV_AUTH_MODE === 'local-auto-login';
  if (!info.isFile() || info.isSymbolicLink() || (!windowsLocal && (info.mode & 0o077) !== 0)) {
    throw new Error('SQLite database must be a private regular file (mode 0600)');
  }
  const orm = await MikroORM.init(config);
  try {
    const connection = orm.em.getConnection();
    if (fresh) {
      await orm.schema.create({ schema: 'main', includeWildcardSchema: true });
      for (const statement of SQLITE_APPLICATION_CONSTRAINTS) await connection.execute(statement);
      const em = orm.em.fork();
      const role = em.create(Role, {
        code: 'system-admin', name: 'System administrator', description: 'Synthetic development administrator',
        isSystem: true, isSystemAdmin: true, permissions: [],
        dataAccess: { financial: 'all', contract: 'all', personal: 'all' },
      });
      const user = em.create(User, {
        username: SQLITE_DEV_USERNAME, email: 'sqlite-dev-admin@example.invalid',
        firstName: 'Development', lastName: 'Administrator', isExternal: false,
      });
      em.create(RoleAssignment, { user, role, scopeType: 'global', scopeId: null, validFrom: new Date() });
      em.create(SadDiagramDefaults, {
        subscription: 'DEV01', primaryRegion: 'southeastasia', drRegion: 'eastasia',
        primaryDc: 'DEV-PDC', drDc: 'DEV-SDC', officeNetwork: 'Synthetic network',
      });
      await em.flush();
      await connection.execute('PRAGMA user_version = 1');
    }
    const version = await connection.execute<{ user_version: number }[]>('PRAGMA user_version');
    if (version[0]?.user_version === 1) await migrateGateSqlite(orm.em.fork());
    if (version[0]?.user_version === 1 || version[0]?.user_version === 2) await migrateTctSqlite(orm.em.fork());
    if ([1, 2, 3].includes(version[0]?.user_version)) await migrateGateTeamSqlite(orm.em.fork());
    if ([1, 2, 3, 4].includes(version[0]?.user_version)) await migrateTctDomainSqlite(orm.em.fork());
    if ([1, 2, 3, 4, 5].includes(version[0]?.user_version)) await migrateTctUploadSqlite(orm.em.fork());
    if ([1,2,3,4,5,6].includes(version[0]?.user_version)) await migrateTctWorkflowSqlite(orm.em.fork());
    else if (version[0]?.user_version !== SCHEMA_VERSION) {
      throw new Error('Unrecognized SQLite development database version; no reset');
    }
    const integrity = await connection.execute<{ integrity_check: string }[]>('PRAGMA integrity_check');
    if (integrity[0]?.integrity_check !== 'ok') throw new Error('SQLite database failed integrity check');
    const constraints = await connection.execute<{ count: number }[]>(
      "SELECT count(*) AS count FROM sqlite_master WHERE name IN ('audit_log_no_update','audit_log_no_delete','approval_instance_one_active','sad_version_one_open','sad_version_one_current')",
    );
    if (Number(constraints[0]?.count) !== 5) throw new Error('SQLite database constraints are missing');
  } finally {
    await orm.close(true);
  }
}
