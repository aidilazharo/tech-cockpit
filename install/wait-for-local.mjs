import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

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
export async function localReady(fetcher = fetch) {
  try {
    const health = await fetcher(BASE + '/api/v1/health', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    if (!health.ok) return false;
    const body = await health.json();
    if (body.status !== 'ok' || body.database !== 'up') return false;
    const page = await fetcher(BASE + '/', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    return page.ok && (page.headers.get('content-type') ?? '').includes('text/html');
  } catch {
    return false;
  }
}

/** A Windows launch must reach the reset handler, not an old preview server. */
export async function windowsReady(fetcher = fetch) {
  if (!await localReady(fetcher)) return false;
  try {
    const reset = await fetcher(BASE + '/__techcockpit_reset?check=1', {
      signal: AbortSignal.timeout(4000), redirect: 'error',
    });
    return reset.ok && reset.headers.get('X-TechCockpit-Local-Reset') === '1' &&
      (reset.headers.get('Clear-Site-Data') ?? '').includes('"cache"') &&
      (reset.headers.get('Clear-Site-Data') ?? '').includes('"storage"');
  } catch {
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
  const backendOnly = process.argv[2] === 'backend';
  process.exitCode = await waitForLocal({
    ready: backendOnly ? backendReady : process.argv[2] === 'windows' ? windowsReady : localReady,
    stage: backendOnly ? 'Backend and SQLite' : 'Frontend and API proxy',
  }) ? 0 : 1;
}
