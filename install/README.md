# Tech Cockpit local development

Requires Git and Node.js 24+ (including npm). Install these separately first.
From the release checkout use the corresponding launcher:

| OS | Command from repository root |
| --- | --- |
| Windows (Command Prompt) | `install\install.bat` |
| Linux (Bash) | `bash install/install.sh` |

Windows also supports double-clicking install.bat. It starts two Command
Prompt windows sequentially: it waits for the backend and SQLite health
check before starting the frontend, avoiding requests to a backend that has
not started yet. Linux starts both processes in the current terminal.
The launcher checks the frontend and backend/SQLite health through the Vite
proxy before automatically opening http://localhost:5173 in the default browser.
Linux without a graphical desktop prints the URL instead. A failed startup check
reports the problem without opening a premature browser page. Component-only
backend/frontend commands do not automatically launch a browser.

Each launcher checks each component's node_modules directory, installs locked
npm dependencies only if that directory is missing, builds the backend, and starts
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
are not terminated; the installer reports their PID and aborts. After the health and reset checks it issues a temporary local
session, verifies the actual sqlite-dev-admin identity and BR catalogue,
and logs the temporary session out. It never prints session cookies.
It then launches Chrome (or Edge if Chrome is not installed) with a fresh
dedicated user-data directory and extensions disabled. Normal browser data,
tabs, certificates and cookies remain untouched. Every launch creates a new
profile beneath the private local-dev/browser-profiles folder. Old profiles
can be removed manually when those browser windows are closed. The new
window uses the same localhost URL and SQLite database. Browser policies may
still affect managed computers; this is not a guarantee against enterprise
browser configuration. The normal profile may continue showing its old preview.

## Reuse installed dependencies

Windows and Linux check the backend and frontend independently. Existing
node_modules directories are reused without running npm ci. A missing directory
is installed normally. Builds, health checks and browser launch are unchanged.
This is an existence check, not a dependency-integrity or lockfile-version check.
If package-lock.json changes, Node.js changes major version, or an installation
is incomplete, stop the application and explicitly run npm ci --include=dev in
the affected NestJS_Backend or ReactTS_Frontend directory (npm.cmd in Windows
Command Prompt). Then rerun the installer. No database files are removed.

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
