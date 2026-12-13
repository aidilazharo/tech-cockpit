import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const BASE = 'http://localhost:5173';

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

export async function waitForLocal({ ready = localReady, timeoutMs = 900000, intervalMs = 2000, report = console.log } = {}) {
  const deadline = Date.now() + timeoutMs;
  let nextReport = 0;
  do {
    if (await ready()) {
      report('Tech Cockpit is ready: ' + BASE);
      return true;
    }
    if (Date.now() >= nextReport) {
      report('Checking local frontend, backend and SQLite health...');
      nextReport = Date.now() + 15000;
    }
    await delay(Math.max(0, Math.min(intervalMs, deadline - Date.now())));
  } while (Date.now() < deadline);
  report('Startup check timed out. Inspect backend and frontend logs.');
  return false;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await waitForLocal() ? 0 : 1;
}
