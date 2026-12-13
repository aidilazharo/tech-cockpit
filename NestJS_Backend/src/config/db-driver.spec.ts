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
  it('allows tokenless and passwordless SQLite auto-login on a Unix socket only', () => {
    const auto = { ...sqliteTestEnv, DEV_AUTH_MODE: 'auto-login', SQLITE_DEV_PASSWORD: undefined };
    expect(parseEnv(auto).DEV_AUTH_MODE).toBe('auto-login');
    expect(parseEnv(auto).SQLITE_DEV_PROXY_SOCKET).toBe('/run/techcockpit-proxy/backend.sock');
    for (const override of [
      { SQLITE_DEV_PROXY_SOCKET: 'relative.sock' }, { SQLITE_DEV_PROXY_SOCKET: '' },
      { DB_DRIVER: 'postgresql' },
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
