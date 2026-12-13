import type { EntityManager } from '@mikro-orm/sql';

/** Explicit additive SQLite migration. Never resets an existing development database. */
export async function migrateGateSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    await tx.execute(`CREATE TABLE IF NOT EXISTS gate_project (
      id TEXT NOT NULL PRIMARY KEY,
      title TEXT NOT NULL, overview TEXT NOT NULL,
      portfolio TEXT NOT NULL,
      origin TEXT NOT NULL,
      initiator_id TEXT NOT NULL, proposed_lead_id TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      project_status TEXT NOT NULL,
      workflow_stage TEXT NOT NULL
    )`);
    await tx.execute('PRAGMA user_version = 2');
  });
}
