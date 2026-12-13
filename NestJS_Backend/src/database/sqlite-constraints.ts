/** SQLite equivalents of the custom constraints in the PostgreSQL migrations.
 * These protect ordinary DML, not against a process that can alter the database
 * schema or file. Row-level authorization remains a separate release blocker.
 * Every SQLite connection must enable foreign_keys and recursive_triggers.
 */
export const SQLITE_CONNECTION_PRAGMAS = [
  'PRAGMA foreign_keys = ON',
  'PRAGMA recursive_triggers = ON',
] as const;

export const SQLITE_APPLICATION_CONSTRAINTS = [
  "CREATE TRIGGER audit_log_no_update BEFORE UPDATE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END",
  "CREATE TRIGGER audit_log_no_delete BEFORE DELETE ON audit_log BEGIN SELECT RAISE(ABORT, 'audit_log is append-only'); END",
  "CREATE UNIQUE INDEX approval_instance_one_active ON approval_instance(workflow_code, subject_type, subject_id) WHERE status IN ('in_progress', 'returned', 'awaiting_info')",
  "CREATE UNIQUE INDEX sad_version_one_open ON sad_version(document_id) WHERE status IN ('draft', 'in_approval')",
  "CREATE UNIQUE INDEX sad_version_one_current ON sad_version(document_id) WHERE status = 'current'",
] as const;
