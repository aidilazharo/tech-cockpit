import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.factory.js';
import { parseEnv } from '../config/env.js';
const sqliteTestEnv = {
  NODE_ENV: 'test', DB_DRIVER: 'sqlite', SQLITE_DEV_ONLY: 'true',
  SQLITE_DEV_PASSWORD: 'dev-password-dev-password-dev-password',
  APP_BASE_URL: 'https://localhost', API_BASE_URL: 'https://localhost',
  FRONTEND_ORIGINS: 'https://localhost', SESSION_JWT_SECRET: 'test-session-secret-test-session-secret',
};

describe('SQLite development HTTP application', () => {
  it('starts, checks health, refuses anonymous requests and signs in with a real persisted session', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'techcockpit-runtime-'));
    const env = parseEnv({ ...sqliteTestEnv, DB_PATH: join(dir, 'application.sqlite') });
    const app = await createApp(env);
    try {
      await app.init();
      const server = app.getHttpServer();
      await request(server).get('/api/v1/health').expect(200, { status: 'ok', database: 'up' });
      await request(server).get('/api/v1/me').expect(401);
      await request(server).get('/api/v1/auth/dev/login').set('X-Forwarded-Proto', 'https').expect(200);
      await request(server).post('/api/v1/auth/dev/login').set('X-Forwarded-Proto', 'https')
        .set('Origin', 'https://wrong.example').type('form').send({ password: env.SQLITE_DEV_PASSWORD }).expect(403);
      const login = await request(server).post('/api/v1/auth/dev/login').set('X-Forwarded-Proto', 'https')
        .set('Origin', env.APP_BASE_URL).type('form').send({ password: env.SQLITE_DEV_PASSWORD }).expect(303);
      const rawCookies = login.headers['set-cookie'] as unknown as string[];
      const cookies = rawCookies.map(cookie => cookie.split(';')[0]).join('; ');
      const me = await request(server).get('/api/v1/me').set('Cookie', cookies).expect(200);
      expect(me.body.user.username).toBe('sqlite-dev-admin');
      expect(me.body.isSystemAdmin).toBe(true);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
