import { mkdtemp, rm, stat } from 'node:fs/promises';
import { request as httpRequest, type IncomingHttpHeaders } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.factory.js';
import { parseEnv } from '../config/env.js';
import { listenDevProxySocket } from './dev-proxy-socket.js';
const sqliteTestEnv = {
  NODE_ENV: 'test', DB_DRIVER: 'sqlite', SQLITE_DEV_ONLY: 'true',
  SQLITE_DEV_PASSWORD: 'dev-password-dev-password-dev-password',
  APP_BASE_URL: 'https://localhost', API_BASE_URL: 'https://localhost',
  FRONTEND_ORIGINS: 'https://localhost', SESSION_JWT_SECRET: 'test-session-secret-test-session-secret',
};

function socketRequest(socketPath: string, method: string, path: string, headers: Record<string, string> = {}) {
  return new Promise<{ status: number | undefined; headers: IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const req = httpRequest({ socketPath, method, path, headers }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk: string) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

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
      await request(server).get('/api/v1/dev/traceability').expect(401);
      await request(server).post('/api/v1/auth/dev/auto-login').set('X-Forwarded-Proto', 'https')
        .set('Origin', env.APP_BASE_URL).expect(404);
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
      const catalogue = await request(server).get('/api/v1/dev/traceability').set('Cookie', cookies).expect(200);
      expect(catalogue.body.items).toHaveLength(35);
      expect(catalogue.headers['x-traceability-status']).toBe('catalogue-only');
      const trace = await request(server).get('/api/v1/dev/traceability/BR-057').set('Cookie', cookies).expect(200);
      expect(trace.headers['x-br-id']).toBe('BR-057');
      expect(trace.headers['x-jira-ids']).toBe('COC-2646, COC-2648, COC-2649, COC-2652');
      expect(trace.body.uiIntegrated).toBe(false);
      const br55 = await request(server).get('/api/v1/dev/traceability/BR-055').set('Cookie', cookies).expect(200);
      expect(br55.body.implementationLinks.find((item: { jiraId: string }) => item.jiraId === 'COC-2627')).toMatchObject({
        status: 'domain-policy-only', preview: { uiPath: '/dev/br/tct/BR-055/readiness' },
      });
      expect(br55.body.implementationLinks.find((item: { jiraId: string }) => item.jiraId === 'COC-2629')).toMatchObject({
        status: 'pending', sourcePath: null, preview: null,
      });
      const readiness = await request(server).get('/api/v1/dev/traceability/BR-055/readiness').set('Cookie', cookies).expect(200);
      expect(readiness.headers['x-br-id']).toBe('BR-055');
      expect(readiness.headers['x-jira-ids']).toBe('COC-2623, COC-2626, COC-2627');
      expect(readiness.headers['x-traceability-status']).toBe('synthetic-policy-execution');
      expect(readiness.body.cases.map((item: { allowed: boolean }) => item.allowed)).toEqual([true, true, false, false, false, false]);
      await request(server).get('/api/v1/dev/traceability/BR-055/readiness').expect(401);
      await request(server).get('/api/v1/dev/traceability/BR-999').set('Cookie', cookies).expect(404);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
  it('rejects TCP auto-login even with forged proxy headers', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'techcockpit-tcp-'));
    const env = parseEnv({ ...sqliteTestEnv, SQLITE_DEV_PASSWORD: undefined, DB_PATH: join(dir, 'application.sqlite'),
      DEV_AUTH_MODE: 'auto-login', SQLITE_DEV_PROXY_SOCKET: join(dir, 'backend.sock') });
    const app = await createApp(env);
    try {
      await app.init();
      await request(app.getHttpServer()).post('/api/v1/auth/dev/auto-login')
        .set('X-Forwarded-For', '192.0.2.5').set('X-Forwarded-Proto', 'https')
        .set('X-TechCockpit-Client-Verify', 'SUCCESS').set('Origin', env.APP_BASE_URL).expect(403);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);

  it('issues a passwordless session over the restricted socket for a verified HTTPS client', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'techcockpit-auto-'));
    const socket = join(dir, 'backend.sock');
    const env = parseEnv({ ...sqliteTestEnv, SQLITE_DEV_PASSWORD: undefined, DB_PATH: join(dir, 'application.sqlite'),
      DEV_AUTH_MODE: 'auto-login', SQLITE_DEV_PROXY_SOCKET: socket });
    const app = await createApp(env);
    try {
      await listenDevProxySocket(app, env);
      expect((await stat(socket)).mode & 0o777).toBe(0o660);
      const client = { 'X-Forwarded-For': '192.0.2.5', 'X-Forwarded-Proto': 'https',
        'X-TechCockpit-Client-Verify': 'SUCCESS', Origin: env.APP_BASE_URL };
      const other = { ...client, 'X-Forwarded-For': '192.0.2.6' };
      const unverified = { ...client, 'X-TechCockpit-Client-Verify': 'NONE' };
      const auto = (headers: Record<string, string>) => socketRequest(socket, 'POST', '/api/v1/auth/dev/auto-login', headers);
      expect((await socketRequest(socket, 'GET', '/api/v1/health')).status).toBe(200);
      expect((await socketRequest(socket, 'GET', '/api/v1/me', client)).status).toBe(401);
      expect((await auto(unverified)).status).toBe(403);
      expect((await auto({ ...client, 'X-TechCockpit-Client-Verify': '' })).status).toBe(403);
      expect((await auto({ ...client, 'X-Forwarded-For': '192.0.2.5, 192.0.2.6' })).status).toBe(403);
      expect((await auto({ ...client, Origin: 'https://wrong.example' })).status).toBe(403);
      expect((await auto({ ...client, 'X-Forwarded-Proto': 'http' })).status).toBe(403);
      const login = await auto(client);
      expect(login.status).toBe(204);
      const Cookie = (login.headers['set-cookie'] ?? []).map(cookie => cookie.split(';')[0]).join('; ');
      const me = await socketRequest(socket, 'GET', '/api/v1/me', { ...client, Cookie });
      expect(me.status).toBe(200);
      expect(JSON.parse(me.body).user.username).toBe('sqlite-dev-admin');
      expect(JSON.parse(me.body).isSystemAdmin).toBe(true);
      expect((await socketRequest(socket, 'GET', '/api/v1/me', { ...other, Cookie })).status).toBe(200);
      expect((await socketRequest(socket, 'GET', '/api/v1/me', { ...client, 'X-Forwarded-For': '2001:db8::5', Cookie })).status).toBe(200);
      expect((await socketRequest(socket, 'GET', '/api/v1/me', { ...unverified, Cookie })).status).toBe(403);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
