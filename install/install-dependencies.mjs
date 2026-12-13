import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const flags = ['ci', '--include=dev', '--bin-links=true', '--no-audit', '--no-fund',
  '--fetch-retries=1', '--fetch-timeout=30000'];

/** Only fall back for missing cache entries, not locked directories or permission errors. */
export function allowRegistryFallback(result, strictOffline) {
  return !strictOffline && result.code !== 0 &&
    /\bENOTCACHED\b/i.test(result.output) &&
    !/\b(?:EPERM|EACCES|EBUSY|E403|E401)\b/i.test(result.output);
}

export async function installDependencies({ run, strictOffline = false, report = console.log }) {
  report('Trying offline npm cache...');
  const offline = await run([...flags, '--offline']);
  if (offline.code === 0) return 0;
  if (allowRegistryFallback(offline, strictOffline)) {
    report('Offline cache incomplete. Trying the configured npm registry...');
    const online = await run([...flags, '--prefer-offline']);
    if (online.code === 0) return 0;
    report('Registry installation failed. Use an approved registry or a complete offline cache.');
    return online.code || 1;
  }
  if (/\b(?:EPERM|EACCES|EBUSY)\b/i.test(offline.output)) {
    report('Windows file access error. Close processes using node_modules and retry. No automatic permission changes.');
  } else {
    report('Offline installation failed. See install/README.md for preparing a complete cache.');
  }
  return offline.code || 1;
}

function runNpm(args, env) {
  // The shell is needed for npm.cmd. Arguments are fixed internal flags;
  // no user-provided paths or registry credentials are interpolated into it.
  return new Promise(resolve => {
    const child = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {
      shell: process.platform === 'win32', env, stdio: ['inherit', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let output = '';
    const collect = (chunk, stream) => {
      stream.write(chunk);
      output = (output + chunk.toString()).slice(-131072);
    };
    child.stdout.on('data', chunk => collect(chunk, process.stdout));
    child.stderr.on('data', chunk => collect(chunk, process.stderr));
    child.on('error', error => resolve({ code: 1, output: error.code ?? 'spawn failed' }));
    child.on('close', code => resolve({ code: code ?? 1, output }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const env = { ...process.env };
  const portableCache = fileURLToPath(new URL('./npm-cache/', import.meta.url));
  if (!Object.keys(env).some(key => key.toLowerCase() === 'npm_config_cache' && env[key]) &&
      existsSync(join(portableCache, '_cacache'))) {
    env.NPM_CONFIG_CACHE = portableCache;
    console.log('Using supplied install/npm-cache package cache.');
  }
  const strictOffline = Object.entries(env).some(([key, value]) =>
    key.toLowerCase() === 'npm_config_offline' && /^(true|1)$/i.test(value));
  process.exitCode = await installDependencies({ run: args => runNpm(args, env), strictOffline });
}
