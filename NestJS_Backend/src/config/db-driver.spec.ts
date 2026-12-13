import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { parseEnv } from './env.js';

export const sqliteTestEnv = {
  NODE_ENV: 'test', DB_DRIVER: 'sqlite', DB_PATH: resolve('dev-test.sqlite'),
  SQLITE_DEV_ONLY: 'true', SQLITE_DEV_PASSWORD: 'dev-password-dev-password-dev-password',
  APP_BASE_URL: 'https://localhost', API_BASE_URL: 'https://localhost',
  FRONTEND_ORIGINS: 'https://localhost', SESSION_JWT_SECRET: 'test-session-secret-test-session-secret',
};

describe('database runtime selector', () => {
  it('rejects unknown drivers', () => {
    expect(() => parseEnv({ NODE_ENV: 'development', DB_DRIVER: 'unknown' })).toThrow(/DB_DRIVER/);
  });
  it('allows only explicit synthetic SQLite development mode', () => {
    expect(parseEnv(sqliteTestEnv)).toMatchObject({ DB_DRIVER: 'sqlite', DB_SCHEMA: 'main' });
    expect(() => parseEnv({ ...sqliteTestEnv, SQLITE_DEV_ONLY: undefined })).toThrow(/DB_DRIVER/);
    expect(() => parseEnv({ ...sqliteTestEnv, NODE_ENV: 'production' })).toThrow(/DB_DRIVER/);
    expect(() => parseEnv({ ...sqliteTestEnv, SAML_IDP_METADATA_URL: 'https://example.com/metadata' })).toThrow(/DB_DRIVER/);
  });
});
