import type { EntityManager } from '@mikro-orm/sql';
export async function migrateTctDomainSqlite(em: EntityManager): Promise<void> {
  await em.transactional(async tx => {
    await tx.execute('CREATE TABLE IF NOT EXISTS tct_domain_report (id TEXT NOT NULL PRIMARY KEY, domain TEXT NOT NULL, year TEXT NOT NULL, month TEXT NOT NULL, revision INTEGER NOT NULL, payload TEXT NOT NULL)');
    await tx.execute('CREATE UNIQUE INDEX IF NOT EXISTS tct_domain_report_version ON tct_domain_report(domain,year,month,revision)');
    await tx.execute('PRAGMA user_version = 5');
  });
}
