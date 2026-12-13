import { describe, expect, it } from 'vitest';
import { runApplicationSqliteProbe } from './sqlite-application-probe.js';
import { ENTITIES } from './entities.js';

describe('SQLite real application metadata compatibility', () => {
  it('creates the application schema and custom constraints on an isolated database', async () => {
    const result = await runApplicationSqliteProbe();
    expect(result.tables).toHaveLength(ENTITIES.length);
    expect(result.tables).toEqual(expect.arrayContaining([
      'app_user', 'role', 'role_assignment', 'auth_session', 'api_key',
      'audit_log', 'approval_instance', 'sad_document', 'sad_version',
      'trm_application', 'trm_initiative',
    ]));
    expect(result.constraints).toEqual([
      'approval_instance_one_active', 'audit_log_no_delete', 'audit_log_no_update',
      'sad_version_one_current', 'sad_version_one_open',
    ]);
    expect(result.integrity).toEqual(['ok']);
  });
});
