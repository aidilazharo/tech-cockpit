import type { SqlEntityManager } from '@mikro-orm/sql';

/** Explicit additive SQLite migration. Never resets an existing development database. */
export async function migrateGateSqlite(em: SqlEntityManager): Promise<void> {
  await em.transactional(async tx => {
    await tx.execute(`CREATE TABLE IF NOT EXISTS gate_project (
      id TEXT NOT NULL PRIMARY KEY,
      title TEXT NOT NULL, overview TEXT NOT NULL,
      portfolio TEXT NOT NULL CHECK (portfolio = 'Technology'),
      origin TEXT NOT NULL CHECK (origin = 'New Initiative'),
      initiator_id TEXT NOT NULL, proposed_lead_id TEXT NOT NULL,
      submitted_at TEXT NOT NULL,
      project_status TEXT NOT NULL CHECK (project_status = 'Initiation & Planning'),
      workflow_stage TEXT NOT NULL CHECK (workflow_stage = 'portfolioLead')
    )`);
    await tx.execute('PRAGMA user_version = 2');
  });
}
