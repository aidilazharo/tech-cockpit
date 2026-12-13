import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertSqliteDevelopment, DevFixture, openDevSqlite, runDevSqliteSmoke } from './dev-sqlite.js';

describe('isolated SQLite development database', () => {
  it.each([undefined, 'development', 'test'])('allows local development/test mode %s', (mode) => {
    expect(() => assertSqliteDevelopment(mode)).not.toThrow();
  });

  it.each(['production', 'staging', 'invalid'])('refuses %s mode', (mode) => {
    expect(() => assertSqliteDevelopment(mode)).toThrow(/restricted/);
  });

  it('rejects production before opening any database', async () => {
    await expect(openDevSqlite(':memory:', 'production')).rejects.toThrow(/restricted/);
  });

  it('round-trips an exact decimal string through MikroORM and SQLite', async () => {
    expect(await runDevSqliteSmoke()).toEqual({ totalMyr: '249999.99' });
  });

  it('persists fixtures across close and reopen without PostgreSQL', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'techcockpit-sqlite-'));
    const file = join(dir, 'fixtures.sqlite');
    try {
      const first = await openDevSqlite(file, 'test');
      try {
        await first.schema.create();
        const em = first.em.fork();
        em.create(DevFixture, { br: 'BR-057', scenario: 'boundary', payload: { totalMyr: '249999.99' } });
        await em.flush();
      } finally {
        await first.close(true);
      }
      const reopened = await openDevSqlite(file, 'test');
      try {
        const fixture = await reopened.em.fork().findOneOrFail(DevFixture, { br: 'BR-057', scenario: 'boundary' });
        expect(fixture.payload).toEqual({ totalMyr: '249999.99' });
      } finally {
        await reopened.close(true);
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('isolates separate in-memory databases and enforces unique scenario keys', async () => {
    const first = await openDevSqlite(':memory:', 'test');
    const second = await openDevSqlite(':memory:', 'test');
    try {
      await first.schema.create();
      await second.schema.create();
      const em = first.em.fork();
      em.create(DevFixture, { br: 'BR-050', scenario: 'sample', payload: { text: 'synthetic' } });
      await em.flush();
      expect(await second.em.fork().count(DevFixture, {})).toBe(0);
      const other = first.em.fork();
      other.create(DevFixture, { br: 'BR-050', scenario: 'sample', payload: {} });
      await expect(other.flush()).rejects.toThrow();
    } finally {
      await first.close(true);
      await second.close(true);
    }
  });
});
