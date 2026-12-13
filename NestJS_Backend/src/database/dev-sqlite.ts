import { randomUUID } from 'node:crypto';
import { defineEntity, p } from '@mikro-orm/core';
import { MikroORM, NodeSqliteDialect, SqliteDriver } from '@mikro-orm/sql';

/**
 * Isolated developer fixture storage for GATE and Tech Control Tower.
 * Deliberately not registered in ENTITIES or the Nest HTTP application.
 * This is not an authorization boundary; only synthetic local data belongs here.
 */
const DevFixtureSchema = defineEntity({
  name: 'DevFixture',
  tableName: 'dev_fixture',
  properties: {
    id: p.uuid().primary().onCreate(() => randomUUID()),
    br: p.string().length(6),
    scenario: p.string().length(200),
    payload: p.json<Record<string, unknown>>(),
  },
  uniques: [{ properties: ['br', 'scenario'] }],
});
export class DevFixture extends DevFixtureSchema.class {}
DevFixtureSchema.setClass(DevFixture);

/** No production fallback or connection to PostgreSQL. */
export function assertSqliteDevelopment(nodeEnv: string | undefined): void {
  if (nodeEnv !== undefined && nodeEnv !== 'development' && nodeEnv !== 'test') {
    throw new Error('SQLite fixture storage is restricted to development and test');
  }
}

/**
 * Opens the explicitly supplied SQLite scratch database. Use :memory: for tests.
 * Callers must only pass a new or previously initialized local fixture file.
 */
export async function openDevSqlite(database = ':memory:', nodeEnv = process.env.NODE_ENV) {
  assertSqliteDevelopment(nodeEnv);
  const orm = await MikroORM.init({
    driver: SqliteDriver,
    dbName: database,
    driverOptions: new NodeSqliteDialect(database),
    entities: [DevFixture],
  });
  try {
    await orm.em.getConnection().execute('pragma foreign_keys = on');
    return orm;
  } catch (error) {
    await orm.close(true);
    throw error;
  }
}

/** Schema creation is explicit; never update/drop an existing local database automatically. */
export async function runDevSqliteSmoke() {
  const orm = await openDevSqlite();
  try {
    await orm.schema.create();
    const em = orm.em.fork();
    const fixture = em.create(DevFixture, {
      br: 'BR-057',
      scenario: 'synthetic eligibility boundary',
      payload: { totalMyr: '249999.99' },
    });
    await em.flush();
    const saved = await orm.em.fork().findOneOrFail(DevFixture, fixture.id);
    if (saved.br !== 'BR-057' || saved.payload.totalMyr !== '249999.99') {
      throw new Error('SQLite fixture round-trip did not preserve the input');
    }
    return saved.payload;
  } finally {
    await orm.close(true);
  }
}
