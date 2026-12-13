import type { EntityManager } from '@mikro-orm/sql';

/** Explicit additive v2 -> v3 migration, synthetic SQLite only. */
export async function migrateTctSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    await tx.execute(`CREATE TABLE IF NOT EXISTS tct_commentary (
      id TEXT NOT NULL PRIMARY KEY, year TEXT NOT NULL, month TEXT NOT NULL,
      "function" TEXT NOT NULL, section TEXT NOT NULL, card TEXT NOT NULL,
      text TEXT NOT NULL, revision INTEGER NOT NULL, updated_at TEXT NOT NULL
    )`);
    await tx.execute('PRAGMA user_version = 3');
  });
}
