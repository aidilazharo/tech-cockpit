import type { EntityManager } from '@mikro-orm/sql';

/** Explicit additive synthetic schema v3 -> v4. Fresh schemas already contain the columns. */
export async function migrateGateTeamSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    const columns = await tx.execute<{ name: string }[]>('PRAGMA table_info(gate_project)');
    if (!columns.some(column => column.name === 'workstream_lead_id')) await tx.execute('ALTER TABLE gate_project ADD COLUMN workstream_lead_id TEXT NULL');
    if (!columns.some(column => column.name === 'product_manager_id')) await tx.execute('ALTER TABLE gate_project ADD COLUMN product_manager_id TEXT NULL');
    await tx.execute('PRAGMA user_version = 4');
  });
}
