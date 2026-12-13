import type { EntityManager } from '@mikro-orm/sql';
export async function migrateTctUploadSqlite(em:EntityManager):Promise<void>{
 await em.transactional(async tx=>{
  await tx.execute('CREATE TABLE IF NOT EXISTS tct_upload (id TEXT PRIMARY KEY NOT NULL,year TEXT NOT NULL,month TEXT NOT NULL,function TEXT NOT NULL,filename TEXT NOT NULL,size INTEGER NOT NULL,actor TEXT NOT NULL,received_at TEXT NOT NULL,content TEXT NOT NULL)');
  await tx.execute('PRAGMA user_version = 6');
 });
}
