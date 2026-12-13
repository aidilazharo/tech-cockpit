import type { EntityManager } from '@mikro-orm/sql';

/** Additive synthetic schema v4 -> v5; preserve permanent project IDs and existing records. */
export async function migrateGateInitiationSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    const columns = await tx.execute<{ name: string }[]>('PRAGMA table_info(gate_project)');
    if (!columns.some(column => column.name === 'strategy_project_id')) await tx.execute('ALTER TABLE gate_project ADD COLUMN strategy_project_id TEXT NULL');
    await tx.execute('PRAGMA user_version = 5');
  });
}
