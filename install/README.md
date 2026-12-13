# Tech Cockpit local development

Requires Git and Node.js 24+ (including npm). Install these separately first.
The native launchers target the `development` branch. For a new Git checkout:

```sh
git clone --branch development --single-branch https://github.com/aidilazharo/tech-cockpit.git
cd tech-cockpit
```

For an existing checkout, stop running servers and preserve any local changes first:

```sh
git fetch origin development
git switch development
git pull --ff-only origin development
```

If the local branch does not yet exist, use `git switch -c development --track origin/development` instead of `git switch development`. For offline installation without Git metadata, extract the [development branch ZIP](https://github.com/aidilazharo/tech-cockpit/archive/refs/heads/development.zip) on an authorized machine; archive provenance cannot be verified by the launcher.

The launchers check the current Git branch before starting either component and refuse other branches or detached HEADs. They do not switch branches, fetch, or pull automatically. Archives without Git metadata are allowed with a warning. The prepare, browser and diagnose commands remain available without a branch check because they do not start application code.

From the development checkout use the corresponding launcher:

| OS | Command from repository root |
| --- | --- |
| Windows (Command Prompt) | `install\install.bat` |
| Linux (Bash) | `bash install/install.sh` |

Windows also supports double-clicking install.bat. It starts two Command
Prompt windows sequentially: it waits for the backend and SQLite health
check before starting the frontend, avoiding requests to a backend that has
not started yet. Linux starts both processes in the current terminal.
The launcher checks the frontend and backend/SQLite health through the Vite
proxy before automatically opening http://localhost:5173 in a clean Chrome
or Edge profile on Windows, or the default browser on Linux.
Linux without a graphical desktop prints the URL instead. A failed startup check
reports the problem without opening a premature browser page. Component-only
backend/frontend commands do not automatically launch a browser.

Each launcher checks each component's direct locked dependencies and local CLI,
installs locked npm dependencies only when that check fails, builds the backend, and starts
the frontend with Vite. It creates a separate synthetic SQLite database on first
backend startup; no PostgreSQL, WSL, Docker, PowerShell, Nginx, user password or
client certificate is required. An internal session signing secret is created
and retained automatically. No OS-level software installation or Git pull is
performed implicitly.

Data is retained in:
- Windows: `%LOCALAPPDATA%\TechCockpit\local-dev`
- Linux: `$HOME/.local/share/techcockpit/local-dev`

Stop both processes (Ctrl+C in their terminals) before pulling updates or running
the launcher again. Optional backend and frontend arguments start just one
component; prepare configures the local data directory without installing or
starting the app.

Localhost-only synthetic development for a trusted single-user computer.
Do not expose the ports, use real data, or use this installer to replace
the existing DigitalOcean systemd/Nginx HTTPS deployment. See
[SQLite development guide](../docs/development/sqlite.md).

## Windows browser cache reset

The Windows launcher starts Vite with --force, verifies the localhost-only
reset handler and opens it with a unique URL. The handler requests clearing
cache and origin storage via Clear-Site-Data, unregisters service workers
and clears Cache Storage and local/session storage as a fallback, then opens
the application. Browser preferences stored for localhost:5173 may reset.
Cookies, SQLite files, other origins and the deployed server are not cleared.
If an old service worker intercepts even the reset navigation, close existing
localhost tabs, manually unregister it in Chrome DevTools > Application >
Service Workers, clear site data for localhost and rerun the installer.

## Persistent mock preview protection (Windows)

Before starting, the installer checks ports 3000 and 5173 (both IPv4 and
IPv6), identifies previous Tech Cockpit Node listeners by their local HTTP
responses, and automatically stops verified processes. Unknown listeners
are not terminated; the installer reports their PID and aborts. After the
health, HTML and local reset marker checks it launches the browser directly.
The browser performs the normal auto-login; the readiness loop does not
consume login attempts or block on session or BR catalogue errors.
It then launches Chrome (or Edge if Chrome is not installed) with a fresh
dedicated user-data directory and extensions disabled. Normal browser data,
tabs, certificates and cookies remain untouched. Every launch creates a new
profile beneath the private local-dev/browser-profiles folder. Old profiles
can be removed manually when those browser windows are closed. The new
window uses the same localhost URL and SQLite database. Browser policies may
still affect managed computers; this is not a guarantee against enterprise
browser configuration. The normal profile may continue showing its old preview.

## Reuse installed dependencies

Windows and Linux check the backend and frontend independently. The installer
reuses node_modules when direct dependencies match the lockfile and the local
Nest or Vite CLI entry and platform-specific launcher exist. If a check fails,
npm ci --include=dev --bin-links=true repairs that component and the check runs
again. This does not fully audit transitive dependencies or native binary
integrity; after a Node major-version change or a subsequent build error, a
manual npm ci may still be needed. No database files are removed.

## Automatic local restart

The full Windows and Linux installers stop confirmed previous Tech Cockpit
backend/frontend listeners before starting new ones. On Windows a targeted
PID taskkill /F is used; Linux sends SIGTERM (requires the ss command from
iproute2 if a port is occupied). No blanket node.exe kill is performed.
A legacy preview with the Tech Cockpit HTML title is recognized as well.
A failed or unidentifiable service, a non-Node process, or an inaccessible
listener requires manual shutdown. Stop any in-progress builds manually;
only listening servers on ports 3000/5173 are considered. SQLite files and
node_modules are preserved. Existing port ownership is rechecked before
termination and both loopback ports must be available before startup.

## Reopen browser without restarting servers

If both local servers are running, use `install\\install.bat browser` from the
repository root. This checks the live frontend and proxy and opens a fresh
browser profile without stopping servers, reinstalling packages or rebuilding.
The installer prints specific HTTP failures or reset-marker errors while
waiting. Chrome/Edge detection includes Windows App Paths registry entries.
A browser authentication error remains visible in the application and is
not silently treated as a successful login. Managed browser policies may
still prevent an isolated browser window from opening.

## Diagnose local authentication (Windows)

With both servers running, execute `install\\install.bat diagnose`. It checks
backend/SQLite health, the Vite proxy, frontend HTML and release marker, then
performs one temporary auto-login, verifies the SQLite administrator and
BR catalogue, and attempts to revoke the diagnostic session. It prints HTTP
statuses and request IDs, not cookie contents or session tokens. Do not run
it repeatedly because auto-login is rate-limited. If the CLI checks pass but
the browser fails, open DevTools Network and Console. Local frontend auth
failures report their HTTP status and request ID in the console.

Local Vite explicitly preserves the browser-facing Host header when proxying
to the loopback backend. The backend still rejects non-loopback peers,
unexpected Host/Origin and cross-origin Fetch Metadata. Local HTTP 403
responses include a non-sensitive X-TechCockpit-Local-Rejection reason;
the diagnostic command prints it and verifies the pre-login /me returns 401.

## Restricted networks and offline npm installation

The local installers reuse verified node_modules without accessing a registry.
If dependency installation is needed, npm ci uses --prefer-offline, skips
audit/funding requests and limits registry retries. Missing packages still
require a reachable configured registry unless offline mode is selected.

Windows, with no registry requests from npm itself:
```bat
install\install.bat offline
```

Linux: `bash install/install.sh offline`. Offline mode requires all necessary
package tarballs and metadata in the npm cache. Package lifecycle scripts
are not a network sandbox and may have their own network requirements.

For a new Windows workstation, an authorized connected machine running the
same development revision, Windows architecture and Node.js version can prepare a portable
cache (use an empty/new cache folder):
```bat
set "NPM_CONFIG_CACHE=C:\TechCockpit-npm-cache"
cd NestJS_Backend
npm.cmd ci --include=dev --bin-links=true --no-audit --no-fund
cd ..\ReactTS_Frontend
npm.cmd ci --include=dev --bin-links=true --no-audit --no-fund
cd ..
```
Run those commands from the repository root with servers stopped. Check each
npm command succeeds. Validate completeness by repeating both npm ci commands
with --offline before distributing the cache. Use an approved transfer
channel, and transfer only the package cache (the _cacache directory), not
npm configuration, credentials or logs. On the recipient's machine copy the
cache to C:\TechCockpit-npm-cache\_cacache and run from the repository root:
```bat
set "NPM_CONFIG_CACHE=C:\TechCockpit-npm-cache"
install\install.bat offline
```
Refresh the cache when either package-lock.json changes. Optional packages
and native binaries may differ across OS and CPU architectures. This is a
cache preparation workflow, not a prebuilt installer or bundled cache.

Alternatively, use the approved corporate npm registry and proxy/CA settings
provided by IT. The installer respects npm configuration and environment
variables (including NPM_CONFIG_REGISTRY, NPM_CONFIG_CACHE, HTTPS_PROXY and
NPM_CONFIG_CAFILE). Check the configured registry with npm config get registry
and test it with npm ping when online access is allowed. Do not disable TLS
certificate verification, use arbitrary public mirrors or commit npm tokens.
No global npm configuration is modified by the installer. The registry
must supply the locked packages; lockfile URLs and package lifecycle scripts
can affect whether all downloads work through a corporate mirror.

## Windows automatic offline-first repair

Running install\\install.bat without arguments checks existing dependencies first.
If repair is needed, the installer tries npm ci --offline. Only an ENOTCACHED
failure (without permission/lock or authorization errors) triggers a retry with
the configured registry and --prefer-offline. Explicit offline mode never
retries online. Other npm configuration, including a configured offline setting,
is respected. The installer detects install/npm-cache/_cacache if supplied and
no NPM_CONFIG_CACHE environment override is set. This folder is not bundled by
Git; prepare it on an authorized connected machine using the procedure above.
A missing or incomplete cache cannot supply unavailable packages. Offline mode
still performs npm ci when repairs are required and cannot resolve a locked
folder automatically. No permissions, TLS settings or database files are changed.
