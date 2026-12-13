import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

describe('database runtime selector', () => {
  it.each(['sqlite', 'unknown'])('fails closed instead of connecting to PostgreSQL for %s', (driver) => {
    expect(() => parseEnv({ NODE_ENV: 'development', DB_DRIVER: driver })).toThrow(/DB_DRIVER: HTTP runtime requires postgresql/);
  });

  it('rejects SQLite in production', () => {
    expect(() => parseEnv({ NODE_ENV: 'production', DB_DRIVER: 'sqlite' })).toThrow(/DB_DRIVER/);
  });
});
