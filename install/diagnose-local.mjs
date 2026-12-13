// Readiness and authentication diagnostics: no credentials, cookies or
// session tokens are printed. A single temporary login is revoked afterwards.
const base = 'http://localhost:5173';
let cookie = '';
let failure = false;

async function check(label, url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options, redirect: 'manual', signal: AbortSignal.timeout(10000),
    });
    const id = response.headers.get('x-request-id');
    console.log(label + ': HTTP ' + response.status + (id ? ' (request ID ' + id + ')' : ''));
    const reason = response.headers.get('x-techcockpit-local-rejection');
    if (reason) console.log('  Local request rejected: ' + reason);
    return response;
  } catch (error) {
    console.log(label + ': request failed (' + (error.cause?.code ?? error.name) + ')');
    failure = true;
    return null;
  }
}
const health = async (label, url) => {
  const response = await check(label, url);
  const data = await response?.json().catch(() => null);
  if (!response?.ok || data?.status !== 'ok' || data?.database !== 'up') {
    console.log('  Expected healthy SQLite response; check backend console.');
    failure = true;
  } else console.log('  Database: up');
};
await health('Direct backend', 'http://127.0.0.1:3000/api/v1/health');
await health('Frontend API proxy', base + '/api/v1/health');
const page = await check('Frontend HTML', base + '/');
if (!page?.ok || !(page.headers.get('content-type') ?? '').includes('text/html')) failure = true;
const marker = await check('Release frontend marker', base + '/__techcockpit_reset?check=1');
if (!marker?.ok || marker.headers.get('x-techcockpit-local-reset') !== '1') {
  console.log('  Expected release frontend marker missing.');
  failure = true;
}
if (!failure) {
  const unauthenticated = await check('Browser-style unauthenticated user', base + '/api/v1/me', {
    headers: { 'Sec-Fetch-Site': 'same-origin' },
  });
  if (unauthenticated?.status !== 401) {
    console.log('  Expected HTTP 401 before login. A 403 indicates a request rejection, not missing credentials.');
    failure = true;
  }
}
if (!failure) {
  const headers = { Origin: base, 'Sec-Fetch-Site': 'same-origin' };
  try {
    const login = await check('Automatic login', base + '/api/v1/auth/dev/auto-login', { method: 'POST', headers });
    if (login?.status !== 204) {
      failure = true;
      console.log('  Expected HTTP 204. Check the backend console; 429 indicates a login rate limit.');
    } else {
      const cookies = login.headers.getSetCookie();
      cookie = cookies.map(value => value.split(';')[0]).join('; ');
      console.log('  Access cookie issued: ' + (cookies.some(value => value.startsWith('tc_access=')) ? 'yes' : 'no'));
      if (!cookie) failure = true;
      else {
        const authenticated = { Cookie: cookie, 'Sec-Fetch-Site': 'same-origin' };
        const me = await check('Authenticated user', base + '/api/v1/me', { headers: authenticated });
        const principal = await me?.json().catch(() => null);
        const admin = principal?.user?.username === 'sqlite-dev-admin' && principal?.isSystemAdmin === true;
        console.log('  SQLite development administrator: ' + (admin ? 'yes' : 'no'));
        if (!me?.ok || !admin) failure = true;
        else {
          const catalogue = await check('BR/JIRA catalogue', base + '/api/v1/dev/traceability', { headers: authenticated });
          const body = await catalogue?.json().catch(() => null);
          const present = Array.isArray(body?.items) && body.items.some(item => item.brId === 'BR-055');
          console.log('  BR catalogue present: ' + (present ? 'yes' : 'no'));
          if (!catalogue?.ok || !present) failure = true;
        }
      }
    }
  } finally {
    if (cookie) {
      const logout = await check('Diagnostic session logout', base + '/api/v1/auth/logout', { method: 'POST', headers: { ...headers, Cookie: cookie } });
      if (!logout?.ok) failure = true;
    }
  }
}
console.log(failure ? 'Diagnostic failed. Share the status lines above (not cookie headers).' : 'Backend, proxy, local login and BR/JIRA checks passed. If the browser fails, inspect its Network requests and Console.');
process.exitCode = failure ? 1 : 0;
