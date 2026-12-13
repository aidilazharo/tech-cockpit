import type { EntityManager } from '@mikro-orm/sql';

export async function migrateGateDraftSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    await tx.execute('CREATE TABLE IF NOT EXISTS gate_draft (id TEXT NOT NULL PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER NOT NULL, updated_at TEXT NOT NULL)');
    await tx.execute('PRAGMA user_version = 6');
  });
}
