// ATGV-generated local preview server. MOCK DATA ONLY; never use for production.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const HOST = '127.0.0.1';
const PORT = Number(process.env.ATGV_MOCK_PORT || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw Error('Invalid local mock port');
const demo = JSON.parse(await readFile(new URL('./mock-database.json', import.meta.url), 'utf8'));
const me = {
  user: { id: '00000000-0000-4000-8000-000000000001',
    username: 'atgv.mock', email: 'mock@preview.invalid', firstName: 'Mock',
    lastName: 'Preview', isExternal: false },
  roles: ['mock-preview'], permissions: [], isSystemAdmin: false, authMethod: 'session',
  session: { accessExpiresAt: new Date(Date.now() + 900000).toISOString(),
    expiresAt: new Date(Date.now() + 14400000).toISOString() }
};
http.createServer((req, res) => {
  const route = new URL(req.url || '/', 'http://127.0.0.1').pathname;
  const key = (req.method || 'GET') + ' ' + route;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-ATGV-Mock-Data', 'true');
  res.setHeader('Content-Type', 'application/json');
  let status=200, data;
  if(key==='GET /api/v1/me') data=me;
  else if(key==='POST /api/v1/auth/refresh') data={accessExpiresAt:new Date(Date.now()+900000).toISOString()};
  else if(key==='POST /api/v1/auth/logout'){status=204;}
  else if(key==='GET /api/v1/me/notifications/unread-count') data={unread:0};
  else if(key==='GET /api/v1/me/notifications') data={items:[],page:1,pageSize:20,total:0};
  else if(key==='GET /api/v1/health') data={status:'mock',database:'simulated',warning:'NOT A REAL HEALTH CHECK'};
  else if(key==='GET /api/v1/trm/applications') data={items:demo.applications,page:1,pageSize:25,total:demo.applications.length};
  else {status=501;data={title:'Unimplemented mock endpoint',status:501,detail:'Mock API has no contract-verified fixture for this route. No real service was contacted.'};}
  res.writeHead(status);res.end(status===204?'':JSON.stringify(data));
}).listen(PORT,HOST,()=>console.log('ATGV MOCK DATA ONLY listening on http://'+HOST+':'+PORT));
