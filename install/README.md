# Tech Cockpit local development

Requires Git and Node.js 24+ (including npm). Install these separately first.
From the release checkout use the corresponding launcher:

| OS | Command from repository root |
| --- | --- |
| Windows (Command Prompt) | `install\install.bat` |
| Linux (Bash) | `bash install/install.sh` |

Windows also supports double-clicking install.bat. It starts two Command
Prompt windows. Linux starts both processes in the current terminal.
Wait for NestJS and Vite to start, then visit http://localhost:5173.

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
