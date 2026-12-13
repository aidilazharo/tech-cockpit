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

Each launcher installs locked npm dependencies, builds the backend, and starts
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
