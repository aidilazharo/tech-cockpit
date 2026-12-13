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
  it('requires one exact IPv4 and refuses passwordless PostgreSQL or production', () => {
    const auto = { ...sqliteTestEnv, DEV_AUTH_MODE: 'auto-login', SQLITE_DEV_AUTO_LOGIN_IP: '192.0.2.5' };
    expect(parseEnv(auto).DEV_AUTH_MODE).toBe('auto-login');
    for (const override of [
      { SQLITE_DEV_AUTO_LOGIN_IP: undefined }, { SQLITE_DEV_AUTO_LOGIN_IP: '0.0.0.0' },
      { SQLITE_DEV_AUTO_LOGIN_IP: '192.0.2.0/24' }, { DB_DRIVER: 'postgresql' },
      { NODE_ENV: 'production' }, { SQLITE_DEV_ONLY: undefined },
    ]) expect(() => parseEnv({ ...auto, ...override })).toThrow(/DEV_AUTH_MODE/);
  });
  it('allows only explicit synthetic SQLite development mode', () => {
    expect(parseEnv(sqliteTestEnv)).toMatchObject({ DB_DRIVER: 'sqlite', DB_SCHEMA: 'main' });
    expect(() => parseEnv({ ...sqliteTestEnv, SQLITE_DEV_ONLY: undefined })).toThrow(/DB_DRIVER/);
    expect(() => parseEnv({ ...sqliteTestEnv, NODE_ENV: 'production' })).toThrow(/DB_DRIVER/);
    expect(() => parseEnv({ ...sqliteTestEnv, SAML_IDP_METADATA_URL: 'https://example.com/metadata' })).toThrow(/DB_DRIVER/);
  });
});
