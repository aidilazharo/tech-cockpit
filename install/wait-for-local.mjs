import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { createConnection } from 'node:net';

const BASE = 'http://localhost:5173';
const BACKEND = 'http://127.0.0.1:3000';

/** The local backend permits a direct health check without a Vite proxy. */
export async function backendReady(fetcher = fetch) {
  try {
    const res = await fetcher(BACKEND + '/api/v1/health', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    if (!res.ok) return false;
    const body = await res.json();
    return body.status === 'ok' && body.database === 'up';
  } catch {
    return false;
  }
}

/** Confirm the API through the frontend proxy, not just an open TCP port. */
export async function localReady(fetcher = fetch, report = () => {}) {
  try {
    const health = await fetcher(BASE + '/api/v1/health', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    if (!health.ok) {
      report('Frontend API health returned HTTP ' + health.status);
      return false;
    }
    const body = await health.json();
    if (body.status !== 'ok' || body.database !== 'up') {
      report('Frontend API reports unhealthy SQLite or an unexpected response');
      return false;
    }
    const page = await fetcher(BASE + '/', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    const ready = page.ok && (page.headers.get('content-type') ?? '').includes('text/html');
    if (!ready) report('Frontend HTML check failed (HTTP ' + page.status + ')');
    return ready;
  } catch (error) {
    report('Frontend/API request failed: ' + (error.cause?.code ?? error.name ?? 'unknown error'));
    return false;
  }
}

/** Check both IPv4 and IPv6 before starting; never silently reuse an older preview server. */
export async function portsFree() {
  const occupied = await Promise.all([3000, 5173].flatMap(port => ['127.0.0.1', '::1'].map(host =>
    new Promise(resolve => {
      const socket = createConnection({ port, host });
      const finish = value => { socket.destroy(); resolve(value); };
      socket.once('connect', () => finish(port));
      socket.once('error', error => finish(error.code === 'ECONNREFUSED' || error.code === 'EAFNOSUPPORT' || error.code === 'EADDRNOTAVAIL' ? null : port));
      socket.setTimeout(1000, () => finish(port));
    })
  )));
  const used = [...new Set(occupied.filter(Boolean))];
  if (used.length) console.error('Local port(s) already occupied: ' + used.join(', '));
  return used.length === 0;
}

/** Confirm a real local session and the BR catalogue, without printing cookies. */
export async function sqliteSessionReady(fetcher = fetch) {
  const opts = { redirect: 'error', signal: AbortSignal.timeout(5000) };
  const headers = { Origin: BASE };
  let cookie;
  try {
    const login = await fetcher(BASE + '/api/v1/auth/dev/auto-login', { ...opts, method: 'POST', headers });
    if (login.status !== 204) return false;
    cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
    if (!cookie) return false;
    const me = await fetcher(BASE + '/api/v1/me', { ...opts, headers: { Cookie: cookie } });
    if (!me.ok) return false;
    const principal = await me.json();
    if (principal.user?.username !== 'sqlite-dev-admin' || principal.isSystemAdmin !== true) return false;
    const catalogue = await fetcher(BASE + '/api/v1/dev/traceability', { ...opts, headers: { Cookie: cookie } });
    if (!catalogue.ok) return false;
    const data = await catalogue.json();
    return Array.isArray(data.items) && data.items.some(item => item.brId === 'BR-055');
  } catch {
    return false;
  } finally {
    if (cookie) {
      try { await fetcher(BASE + '/api/v1/auth/logout', { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000), headers: { ...headers, Cookie: cookie } }); } catch {}
    }
  }
}

/** A Windows launch must reach the reset handler, not an old preview server. */
export async function windowsReady(fetcher = fetch, report = () => {}) {
  if (!await localReady(fetcher, report)) return false;
  try {
    const reset = await fetcher(BASE + '/__techcockpit_reset?check=1', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    const ready = reset.ok && reset.headers.get('X-TechCockpit-Local-Reset') === '1' &&
      (reset.headers.get('Clear-Site-Data') ?? '').includes('"cache"') &&
      (reset.headers.get('Clear-Site-Data') ?? '').includes('"storage"');
    if (!ready) report('Local reset marker missing (HTTP ' + reset.status + '); check that the release frontend is running');
    // Do not create sessions in a readiness loop. The actual browser will
    // authenticate using the existing auto-login endpoint.
    return ready;
  } catch (error) {
    report('Local reset request failed: ' + (error.cause?.code ?? error.name ?? 'unknown error'));
    return false;
  }
}

export async function waitForLocal({ ready = localReady, timeoutMs = 900000, intervalMs = 2000, report = console.log, stage = 'local application' } = {}) {
  const deadline = Date.now() + timeoutMs;
  let nextReport = 0;
  do {
    if (await ready()) {
      report(stage + ' is ready.');
      return true;
    }
    if (Date.now() >= nextReport) {
      report('Checking ' + stage + ' health...');
      nextReport = Date.now() + 15000;
    }
    await delay(Math.max(0, Math.min(intervalMs, deadline - Date.now())));
  } while (Date.now() < deadline);
  report(stage + ' startup check timed out. Inspect the server logs.');
  return false;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.argv[2];
  const backendOnly = mode === 'backend';
  if (mode === 'ports') {
    process.exitCode = await portsFree() ? 0 : 1;
  } else {
    let lastReason = '';
    const reportFailure = reason => {
      if (reason !== lastReason) {
        console.log(reason);
        lastReason = reason;
      }
    };
    const windows = mode === 'windows' || mode === 'browser';
    process.exitCode = await waitForLocal({
      ready: backendOnly ? backendReady : windows ? () => windowsReady(fetch, reportFailure) : () => localReady(fetch, reportFailure),
      timeoutMs: mode === 'browser' ? 10000 : 900000,
      stage: backendOnly ? 'Backend and SQLite' : 'Frontend and API proxy',
    }) ? 0 : 1;
  }
}
