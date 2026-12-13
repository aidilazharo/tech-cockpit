import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { request } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { portsFree } from './wait-for-local.mjs';

const PORTS = new Set([3000, 5173]);
const run = (command, args) => execFileSync(command, args, {
  encoding: 'utf8', windowsHide: true, timeout: 10000,
});

function endpoint(value) {
  const match = value.match(/^(.*):(\d+)$/);
  if (!match || !PORTS.has(Number(match[2]))) return null;
  const address = match[1].replace(/^\[|\]$/g, '');
  return { port: Number(match[2]), address };
}

export function parseNetstat(output) {
  return output.split(/\r?\n/).flatMap(line => {
    const parts = line.trim().split(/\s+/);
    // Listening TCP rows have a zero foreign port. This also works on
    // localized Windows installations without relying on the state label.
    if (parts[0] !== 'TCP' || parts.length !== 5 || !/^(?:0\.0\.0\.0|\[::\]):0$/.test(parts[2])) return [];
    const target = endpoint(parts[1]);
    const pid = Number(parts[4]);
    return target && Number.isSafeInteger(pid) && pid > 0 ? [{ ...target, pid }] : [];
  });
}

export function parseSs(output) {
  return output.split(/\r?\n/).flatMap(line => {
    const parts = line.trim().split(/\s+/);
    if (parts[0] !== 'LISTEN') return [];
    const target = endpoint(parts[3] ?? '');
    if (!target) return [];
    const pids = [...new Set([...line.matchAll(/\bpid=(\d+)/g)].map(m => Number(m[1])))];
    return (pids.length ? pids : [null]).map(pid => ({ ...target, pid }));
  });
}

function listeners() {
  if (process.platform === 'win32') return parseNetstat(run('netstat.exe', ['-ano']));
  if (process.platform === 'linux') return parseSs(run('ss', ['-H', '-ltnp']));
  throw Error('Automatic restart is supported on Windows and Linux only.');
}

function isNode(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 4 || pid === process.pid) return false;
  try {
    if (process.platform === 'win32') {
      const result = run('tasklist.exe', ['/FI', 'PID eq ' + pid, '/FO', 'CSV', '/NH']);
      return result.split(/\r?\n/).some(line => new RegExp('^"node\\.exe","' + pid + '",', 'i').test(line.trim()));
    }
    const status = readFileSync('/proc/' + pid + '/status', 'utf8');
    const uid = status.match(/^Uid:\s+(\d+)/m);
    return !!uid && Number(uid[1]) === process.getuid() &&
      /^node(?:js)?$/i.test(readFileSync('/proc/' + pid + '/comm', 'utf8').trim());
  } catch {
    return false;
  }
}

function probe(address, port, path, host) {
  return new Promise(resolve => {
    const req = request({ hostname: address, port, path, method: 'GET', headers: { Host: host }, timeout: 2000 }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => {
        body += chunk;
        if (body.length > 131072) req.destroy();
      });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
      res.on('error', () => resolve(null));
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(null));
    req.end();
  });
}

export async function identifyTechCockpit(listener, get = probe) {
  const { address, port } = listener;
  const host = address === '0.0.0.0' || address === '*' ? '127.0.0.1' :
    address === '::' ? '::1' : address;
  // Never send shutdown probes to a non-loopback address.
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(host)) return false;
  if (port === 5173) {
    const reset = await get(host, port, '/__techcockpit_reset?check=1', 'localhost:5173');
    if (reset?.status === 200 && reset.headers['x-techcockpit-local-reset'] === '1') return true;
    const page = await get(host, port, '/', 'localhost:5173');
    // Legacy Tech Cockpit mock preview has the same distinctive app title.
    return page?.status === 200 && /<title>\s*AIA TechCockpit\s*<\/title>/i.test(page.body);
  }
  if (port === 3000) {
    const health = await get(host, port, '/api/v1/health', 'localhost:3000');
    try {
      const body = JSON.parse(health?.body ?? '');
      if (health.status !== 200 || body.status !== 'ok' || body.database !== 'up') return false;
    } catch { return false; }
    // Read-only development login redirect differentiates from generic health APIs.
    const login = await get(host, port, '/api/v1/auth/dev/login', 'localhost:5173');
    return login?.status === 303 && /^http:\/\/localhost:5173\/?$/.test(login.headers.location ?? '');
  }
  return false;
}

export async function stopLocalServers() {
  if (await portsFree()) {
    console.log('Local ports 3000 and 5173 are available.');
    return true;
  }
  const occupied = listeners();
  if (!occupied.length) {
    console.error('Could not identify the occupied listeners.');
    return false;
  }
  // Verify every candidate before stopping any of them.
  for (const entry of occupied) {
    if (!isNode(entry.pid) || !await identifyTechCockpit(entry)) {
      console.error('Not stopping unidentified listener on port ' + entry.port + ' (PID ' + (entry.pid ?? 'unknown') + ').');
      return false;
    }
  }
  const targets = [...new Set(occupied.map(entry => entry.pid))];
  for (const pid of targets) {
    const current = listeners().filter(entry => entry.pid === pid);
    if (!current.length) continue;
    // Reconfirm the PID still owns only expected listeners before acting.
    for (const entry of current) {
      if (!occupied.some(old => old.pid === pid && old.port === entry.port && old.address === entry.address) ||
          !isNode(pid) || !await identifyTechCockpit(entry)) {
        console.error('Listener changed during restart; aborting.');
        return false;
      }
    }
    console.log('Stopping previous Tech Cockpit process PID ' + pid + '...');
    if (process.platform === 'win32') {
      // Windows console Node processes cannot reliably receive SIGTERM.
      run('taskkill.exe', ['/PID', String(pid), '/F']);
    } else {
      process.kill(pid, 'SIGTERM');
    }
  }
  for (let attempt = 0; attempt < 20; attempt++) {
    if (await portsFree()) {
      console.log('Previous Tech Cockpit servers stopped; local ports released.');
      return true;
    }
    await delay(500);
  }
  console.error('Local ports are still occupied. Stop the remaining listener manually.');
  return false;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = await stopLocalServers() ? 0 : 1;
  } catch (error) {
    console.error('Unable to stop previous local servers:', error.message);
    process.exitCode = 1;
  }
}
