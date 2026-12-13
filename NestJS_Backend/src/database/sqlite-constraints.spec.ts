import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { SQLITE_APPLICATION_CONSTRAINTS, SQLITE_CONNECTION_PRAGMAS } from './sqlite-constraints.js';

describe('SQLite application database invariants', () => {
  it('blocks mutation, deletion and replace of audit rows and duplicate active approval/SAD versions', () => {
    const db = new DatabaseSync(':memory:');
    try {
      for (const statement of SQLITE_CONNECTION_PRAGMAS) db.exec(statement);
      db.exec(`
        CREATE TABLE audit_log (id TEXT PRIMARY KEY, action TEXT NOT NULL);
        CREATE TABLE approval_instance (workflow_code TEXT, subject_type TEXT, subject_id TEXT, status TEXT);
        CREATE TABLE sad_version (document_id TEXT, status TEXT);
      `);
      for (const statement of SQLITE_APPLICATION_CONSTRAINTS) db.exec(statement);
      db.exec(`
        INSERT INTO audit_log VALUES ('1', 'created');
        INSERT INTO approval_instance VALUES ('gate', 'project', '1', 'in_progress');
        INSERT INTO sad_version VALUES ('1', 'draft');
        INSERT INTO sad_version VALUES ('1', 'current');
      `);
      expect(() => db.exec("UPDATE audit_log SET action = 'edited'")).toThrow(/append-only/);
      expect(() => db.exec('DELETE FROM audit_log')).toThrow(/append-only/);
      expect(() => db.exec("INSERT OR REPLACE INTO audit_log VALUES ('1', 'edited')")).toThrow(/append-only/);
      expect(() => db.exec("INSERT INTO approval_instance VALUES ('gate', 'project', '1', 'returned')")).toThrow(/UNIQUE constraint/);
      expect(() => db.exec("INSERT INTO sad_version VALUES ('1', 'in_approval')")).toThrow(/UNIQUE constraint/);
      expect(() => db.exec("INSERT INTO sad_version VALUES ('1', 'current')")).toThrow(/UNIQUE constraint/);
      db.exec(`
        INSERT INTO approval_instance VALUES ('gate', 'project', '1', 'approved');
        INSERT INTO approval_instance VALUES ('gate', 'project', '2', 'in_progress');
        INSERT INTO sad_version VALUES ('1', 'superseded');
        INSERT INTO sad_version VALUES ('2', 'draft');
        INSERT INTO audit_log VALUES ('2', 'viewed');
      `);
      expect(db.prepare("SELECT action FROM audit_log WHERE id = '1'").get()?.action).toBe('created');
      expect(db.prepare('PRAGMA integrity_check').get()?.integrity_check).toBe('ok');
    } finally {
      db.close();
    }
  });
});
