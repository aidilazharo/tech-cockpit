import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.factory.js';
import { parseEnv } from '../config/env.js';

const local = {
  NODE_ENV: 'test', DB_DRIVER: 'sqlite', SQLITE_DEV_ONLY: 'true',
  DEV_AUTH_MODE: 'local-auto-login', APP_BASE_URL: 'http://localhost:5173',
  API_BASE_URL: 'http://localhost:5173', FRONTEND_ORIGINS: 'http://localhost:5173',
  PORT: '3000', DB_PATH: join(tmpdir(), 'local-test.sqlite'),
  SESSION_JWT_SECRET: 'test-session-secret-test-session-secret',
};

describe('Local SQLite runtime', () => {
  it('only accepts explicit local synthetic configuration', () => {
    expect(parseEnv(local).DEV_AUTH_MODE).toBe('local-auto-login');
    for (const override of [
      { NODE_ENV: 'production' }, { DB_DRIVER: 'postgresql' }, { SQLITE_DEV_ONLY: undefined },
      { APP_BASE_URL: 'http://example.com' }, { API_BASE_URL: 'http://localhost:3000' },
      { FRONTEND_ORIGINS: '*' }, { PORT: '4000' },
    ]) expect(() => parseEnv({ ...local, ...override })).toThrow(/DEV_AUTH_MODE/);
  });

  it('issues a real local session and rejects spoofed Host and cross-origin requests', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'techcockpit-local-'));
    const env = parseEnv({ ...local, DB_PATH: join(dir, 'application.sqlite') });
    const app = await createApp(env);
    try {
      await app.init();
      const server = app.getHttpServer();
      const login = () => request(server).post('/api/v1/auth/dev/auto-login');
      await login().set('Host', 'evil.example').set('Origin', env.APP_BASE_URL).expect(403);
      await login().set('Host', 'localhost:5173').set('Origin', 'http://evil.example').expect(403);
      await login().set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL)
        .set('Sec-Fetch-Site', 'cross-site').expect(403);
      await login().set('Host', 'localhost:5173').expect(403);
      await request(server).get('/api/v1/me').set('Host', '127.0.0.1:3000')
        .expect('X-TechCockpit-Local-Rejection', 'unexpected-host').expect(403);
      await request(server).get('/api/v1/me').set('Host', 'localhost:5173')
        .set('Sec-Fetch-Site', 'same-site')
        .expect('X-TechCockpit-Local-Rejection', 'cross-origin-fetch').expect(403);
      await request(server).get('/api/v1/me').set('Host', 'localhost:5173')
        .set('Origin', 'http://evil.example')
        .expect('X-TechCockpit-Local-Rejection', 'unexpected-origin').expect(403);
      await request(server).get('/api/v1/me').set('Host', 'localhost:5173')
        .set('Sec-Fetch-Site', 'same-origin').expect(401);
      const res = await login().set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL)
        .set('Sec-Fetch-Site', 'same-origin').expect(204);
      const cookies = (res.headers['set-cookie'] as unknown as string[]).map(cookie => cookie.split(';')[0]).join('; ');
      const me = await request(server).get('/api/v1/me').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(me.body.user.username).toBe('sqlite-dev-admin');
      expect(me.body.isSystemAdmin).toBe(true);
      await request(server).get('/api/v1/dev/traceability/BR-055/readiness')
        .set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      for (const [amount, expected] of [['249999.99', 'eligible'], ['250000', 'ineligible'], ['bad', 'unknown']]) {
        const result = await request(server).get('/api/v1/dev/traceability/BR-057/eligibility')
          .query({ totalMyr: amount }).set('Host', 'localhost:5173').set('Cookie', cookies)
          .expect('X-BR-ID', 'BR-057').expect('X-JIRA-IDs', 'COC-2646').expect(200);
        expect(result.body.eligibility).toBe(expected);
      }
      const partialTrace = await request(server).get('/api/v1/dev/traceability/BR-059').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(partialTrace.body.implementationStatus).toBe('partial-business-implementation');
      expect(partialTrace.body.verifiedComplete).toBe(0);
      expect(partialTrace.body.implementationLinks.find((item: { jiraId: string }) => item.jiraId === 'COC-2669')).toMatchObject({ status: 'partial-business-implementation', preview: { uiPath: '/dev/gate/projects' } });
      const tctTrace = await request(server).get('/api/v1/dev/traceability/BR-050').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(tctTrace.body.implementationLinks.find((item: { jiraId: string }) => item.jiraId === 'COC-2580')).toMatchObject({ status: 'partial-business-implementation', preview: { uiPath: '/dev/tct/tech-to-enterprise' } });
      const projectPath = '/api/v1/dev/gate/projects';
      const payload = { title: 'Synthetic request', overview: 'Development data only', portfolio: 'Technology', origin: 'New Initiative' };
      await request(server).get(projectPath).set('Host', 'localhost:5173').expect(401);
      const submit = () => request(server).post(projectPath).set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL).set('Cookie', cookies);
      await submit().send({ ...payload, title: '' }).expect(400);
      await submit().send({ ...payload, portfolio: 'Operations' }).expect(400);
      await submit().send({ ...payload, origin: 'Strategy Plan Y2027' }).expect(400);
      const initiation = projectPath + '/initiation-draft';
      const draftPut = (path: string) => request(server).put(path).set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL).set('Cookie', cookies);
      const draftGet = (path: string) => request(server).get(path).set('Host', 'localhost:5173').set('Cookie', cookies);
      await draftGet(initiation).expect(200, { revision: 0, updatedAt: null, data: null });
      await draftPut(initiation).send({ revision: 0, data: payload }).expect(200);
      await draftPut(initiation).send({ revision: 0, data: payload }).expect(409);
      const first = await submit().send(payload).expect('X-BR-ID', 'BR-059').expect(201);
      expect(first.body).toMatchObject({ title: payload.title, workflowStage: 'portfolioLead', projectStatus: 'Initiation & Planning' });
      expect(first.body.id).toMatch(/^TECH-\d{4}-000001$/);
      await draftGet(initiation).expect(200, { revision: 0, updatedAt: null, data: null });
      const second = await submit().send({ ...payload, title: 'Second request' }).expect(201);
      expect(second.body.id).toMatch(/^TECH-\d{4}-000002$/);
      const list = await request(server).get(projectPath).set('Host', 'localhost:5173').set('Cookie', cookies).expect('X-BR-ID', 'BR-058').expect(200);
      expect(list.body.items.map((item: { id: string }) => item.id)).toEqual([second.body.id, first.body.id]);
      await request(server).get(projectPath + '/' + first.body.id).set('Host', 'localhost:5173').set('Cookie', cookies).expect(200, first.body);
      await request(server).get(projectPath + '/TECH-2000-999999').set('Host', 'localhost:5173').set('Cookie', cookies).expect(404);
      const projectDetail = projectPath + '/' + first.body.id;
      const post = (suffix: string) => request(server).post(projectDetail + suffix).set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL).set('Cookie', cookies);
      await draftGet(projectDetail + '/draft').expect(409);
      const team = { workstreamLeadId: me.body.user.id, productManagerId: me.body.user.id };
      await post('/team').send(team).expect(409);
      const replacements = await request(server).get(projectDetail + '/replacement-candidates').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(replacements.body.items).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: me.body.user.id })]));
      await post('/replace-lead').send({ leadId: me.body.user.id }).expect(400);
      const confirmed = await post('/confirm-lead').expect('X-BR-ID', 'BR-060').expect(201);
      expect(confirmed.body.workflowStage).toBe('projectTeam');
      await post('/confirm-lead').expect(409);
      const staff = await request(server).get(projectDetail + '/staff').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(staff.body.items).toEqual(expect.arrayContaining([expect.objectContaining({ id: me.body.user.id })]));
      await post('/team').send({ ...team, productManagerId: '00000000-0000-4000-8000-000000000001' }).expect(400);
      await post('/team').send({ workstreamLeadId: me.body.user.id }).expect(400);
      const assigned = await post('/team').send(team).expect('X-BR-ID', 'BR-060').expect(201);
      expect(assigned.body).toMatchObject({ workflowStage: 'architectureDiscovery', projectStatus: 'Initiation & Planning', ...team });
      await post('/team').send(team).expect(409);
      await request(server).get(projectDetail).set('Host', 'localhost:5173').set('Cookie', cookies).expect(200, assigned.body);
      const approvalDraft = { overview: payload.overview, programme: '', category: '', sponsor: '', businessOwner: '', businessProductOwner: '', costCentre: '', start: '', end: '', benefitsAnswer: 'No', benefitsJustification: 'Synthetic justification', benefits: [], delivery: [] };
      await draftGet(projectDetail + '/draft').expect(200, { revision: 0, updatedAt: null, data: null });
      await draftPut(projectDetail + '/draft').send({ revision: 0, data: approvalDraft }).expect(200);
      await draftPut(projectDetail + '/draft').send({ revision: 0, data: approvalDraft }).expect(409);
      const loadedDraft = await draftGet(projectDetail + '/draft').expect(200);
      expect(loadedDraft.body).toMatchObject({ revision: 1, data: approvalDraft });
      const tctPath = '/api/v1/dev/tct/commentary';
      const options = await request(server).get(tctPath + '/options').set('Host', 'localhost:5173').set('Cookie', cookies).expect(200);
      expect(options.body.layout.map((group: { cards: unknown[] }) => group.cards.length)).toEqual([4, 5, 4, 4]);
      const context = options.body.baseline;
      const save = () => request(server).put(tctPath).set('Host', 'localhost:5173').set('Origin', env.APP_BASE_URL).set('Cookie', cookies);
      const read = () => request(server).get(tctPath).set('Host', 'localhost:5173').set('Cookie', cookies);
      await request(server).get(tctPath + '/options').set('Host', 'localhost:5173').expect(401);
      await read().query(context).expect(200, { items: [] });
      const input = { ...context, section: '1/5', card: 'investment', text: 'First note', revision: 0 };
      await save().send({ ...input, card: 'unrecognized' }).expect(400);
      await save().send({ ...input, section: '2/5', card: 'expense' }).expect(400);
      await save().send(input).expect('X-BR-ID', 'BR-050').expect(200);
      await save().send({ ...input, text: 'Stale edit' }).expect(409);
      await save().send({ ...input, section: '3/5', card: 'customer', text: 'Independent note' }).expect(200);
      await save().send({ ...input, revision: 1, text: 'Revised note' }).expect(200);
      const saved = await read().query(context).expect(200);
      expect(saved.body.items).toEqual(expect.arrayContaining([expect.objectContaining({ card: 'investment', text: 'Revised note', revision: 2 }), expect.objectContaining({ card: 'customer', text: 'Independent note', revision: 1 })]));
      await read().query({ ...context, function: 'Technology' }).expect(200, { items: [] });
      await read().query({ ...context, month: '13' }).expect(400);
      await request(server).get('/api/v1/me').set('Host', 'evil.example').set('Cookie', cookies).expect(403);
      await request(server).get('/api/v1/health').set('Host', 'localhost:3000').expect(200);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
