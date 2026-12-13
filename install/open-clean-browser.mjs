import { existsSync, mkdtempSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

if (process.platform !== 'win32' || !process.env.LOCALAPPDATA) {
  console.error('This browser launcher is for native Windows.');
  process.exit(1);
}
const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean);
function registeredBrowser(name) {
  for (const key of ['HKCU', 'HKLM']) {
    try {
      const output = execFileSync('reg.exe', ['query', key + '\\Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\' + name, '/ve'], { encoding: 'utf8', windowsHide: true, timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] });
      const path = output.match(/REG_SZ\s+(.+\.exe)\s*$/im)?.[1]?.trim();
      if (path && existsSync(path)) return path;
    } catch {}
  }
  return undefined;
}
const browser = [
  ...roots.map(root => join(root, 'Google', 'Chrome', 'Application', 'chrome.exe')),
  registeredBrowser('chrome.exe'),
  ...roots.map(root => join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
  registeredBrowser('msedge.exe'),
].find(path => path && existsSync(path));
if (!browser) {
  console.error('Chrome or Edge was not found. Open http://localhost:5173 in a new private browser window.');
  process.exit(1);
}
// A unique profile cannot inherit the normal browser's old service workers,
// cache, extensions, local storage or cookies. Never delete the user's profile.
const parent = join(process.env.LOCALAPPDATA, 'TechCockpit', 'local-dev', 'browser-profiles');
mkdirSync(parent, { recursive: true });
const profile = mkdtempSync(join(parent, 'run-'));
const child = spawn(browser, [
  '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--new-window', 'http://localhost:5173/',
], { detached: true, stdio: 'ignore', windowsHide: false });
child.once('error', error => { console.error('Could not launch clean browser:', error.message); process.exitCode = 1; });
child.once('spawn', () => {
  console.log('Opened Tech Cockpit with a fresh browser profile: ' + profile);
  child.unref();
});
