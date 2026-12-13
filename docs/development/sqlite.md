# SQLite for local development — shared foundation (WIP)

This is a **developer fixture database**, not a port of the full Tech Cockpit HTTP runtime. It is shared across BR-050 through BR-084. No production settings, migrations, role grants, API endpoints, or real data are changed.

| Scope | Database |
| --- | --- |
| New isolated BR fixture/persistence experiments | SQLite, MikroORM 7, built-in Node SQLite dialect |
| Existing Nest HTTP app (including development for now) | PostgreSQL |
| Existing database integration/API E2E tests | PostgreSQL |
| UAT / production | PostgreSQL |

## Local setup

Node 24 LTS remains the repository target (MikroORM 7.2.5 requires at least Node 22.17; Node 22.16 is insufficient for the full stack). From NestJS_Backend:

    npm ci
    npm run db:sqlite -- smoke
    npm run db:sqlite -- prepare

The first command after npm ci creates an in-memory SQLite database, stores a synthetic BR-057 fixture and reads it back through MikroORM. The second creates a new local .dev-sqlite/fixtures.sqlite database without changing an existing file. No PostgreSQL credentials are required for these commands. No production or imported business data may be stored here. The ignored directory is local-only. Set NODE_ENV=development or test (or leave unset); other values are rejected. The ordinary .env and PostgreSQL migration CLI are unchanged except for a fail-closed DB_DRIVER selector. DB_DRIVER=postgresql (or unset) is required for the HTTP runtime; DB_DRIVER=sqlite there is rejected rather than silently connecting to PostgreSQL.

Developers can import openDevSqlite and DevFixture in tests to persist synthetic scenario JSON keyed by BR and scenario. This enables local fixture development for all branches; it does not persist actual GATE or TCT project/report records.

## Remaining full application dual-driver work

- Map existing wildcard-schema entities to a SQLite schema and establish SQLite-specific migration and seed procedures (do not run PostgreSQL migrations on SQLite).
- Inventory all PostgreSQL raw SQL, array/JSON operators, ILIKE, row locks and transaction-local user identity; introduce dialect-aware equivalents.
- Replace RLS-dependent behavior with explicit server-side scope checks for SQLite; preserve PostgreSQL RLS and append-only audit guarantees. Do not disable security or activate SQLite HTTP runtime until negative authorization tests pass.
- Verify exact money values, constraints, optimistic locking, transaction/concurrency semantics, authentication, and actual GATE/TCT persistence; keep real PostgreSQL integration tests.
- Complete the existing UI/API traceability work, full repository suite, QA/UAT and release readiness verification.

## Verification status

The repository dependency lock already includes @mikro-orm/sql 7.2.5; the direct dependency is pinned to that version. The MikroORM API is based on https://mikro-orm.io/docs/usage-with-sqlite. Dependency installation and actual MikroORM/Vitest tests could not be run in the current network-restricted authoring environment. Native SQLite engine availability is not evidence that the ORM or full application works. All Jira completion states are unchanged. Work-in-progress integration only.

## Hosted validation and runtime setup

Use the existing root .nvmrc (Node 24). On a workstation with nvm and registry access, from the repository root:

    nvm install
    nvm use
    cd NestJS_Backend
    npm ci --include=dev
    npm run db:sqlite -- smoke
    npm run db:sqlite -- prepare

The release branch enables the existing Production readiness checks workflow on pushes, with a separate Node 24 SQLite job that installs the locked dependencies, exercises both fixture commands, runs the SQLite and driver-selector tests (including file persistence) and typechecks the backend. The ordinary backend PostgreSQL and frontend jobs retain all existing lint, coverage, security and browser-test gates. It does not deploy or change databases on the droplet. See the Actions run for the exact commit; queued or failed jobs do not establish success. Full HTTP SQLite support remains blocked on the compatibility/security work above.

## Application schema compatibility probe (next increment)

`npm run db:sqlite:probe` exercises the real ENTITIES registry in a new in-memory
SQLite database. It creates no persistent file and starts no HTTP listener. It
attempts to generate all application tables from MikroORM metadata, then installs
SQLite equivalents of the custom append-only audit triggers and the partial
unique indexes for active approvals and open/current SAD versions. The separate
constraint tests verify rejected UPDATE, DELETE, INSERT OR REPLACE and duplicate
active/version writes. The readiness job runs both tests and the CLI probe.

This is a compatibility experiment, not an application migration. Do not use the
generated schema for real data or bypass the HTTP DB_DRIVER guard. SQLite
triggers cannot protect a database from a process with file/DDL privileges.
Still required: versioned SQLite migration and seed history, actual application
queries/locks and monetary round-trips, database authorization replacement,
Nest injection/runtime and negative API tests, security audits, safe persistent
file handling and backup/restore. The PostgreSQL runtime and all its migrations
remain unchanged. The existing fixture SQLite job passed at cfa5f3f; the new
application probe requires a separate hosted run. No full-runtime completion
or deployment approval is claimed.

## Experimental single-administrator development HTTP runtime

The preceding fixture and schema-probe sections describe earlier increments.
The HTTP runtime now has an explicit **synthetic-data-only, single-administrator**
mode. It is not production, UAT, multi-user RBAC certification, or full dialect
parity. PostgreSQL is still the supported multi-user runtime.

Use a new private SQLite file, not the fixture database. Example environment:

    NODE_ENV=development
    DB_DRIVER=sqlite
    SQLITE_DEV_ONLY=true
    DB_PATH=/var/lib/techcockpit/techcockpit.db
    SQLITE_DEV_PASSWORD=<generate a unique random 48-byte hex password>
    SESSION_JWT_SECRET=<different random secret>
    STORAGE_DRIVER=local
    STORAGE_LOCAL_PATH=/var/lib/techcockpit/storage
    PORT=3000
    FRONTEND_ORIGINS=https://tech.aidilazhar.com
    APP_BASE_URL=https://tech.aidilazhar.com
    API_BASE_URL=https://tech.aidilazhar.com

Omit SAML_IDP_METADATA_URL and PostgreSQL credentials in this mode. The backend
binds to 127.0.0.1; use the existing HTTPS reverse proxy, preserve its IP
allowlist, and never expose port 3000. Start a single process as the dedicated
service user. First start creates the 49-table schema, constraints, a synthetic
administrator and diagram defaults. The sign-in button redirects to a dev-only
password form, which issues normal session cookies. The only principal admitted
is sqlite-dev-admin with its system-admin assignment. No real data or accounts.

This version intentionally refuses unknown existing database schema versions;
no automatic schema upgrades/reset. Back up the database before later updates.
Do not run the PostgreSQL migration or bootstrap-admin commands here. Remaining
work: seed parity, PostgreSQL-specific queries and locks, money precision,
multi-user authorization parity, GATE/TCT feature persistence, security audit
remediation. Individual unported routes may fail. The hosted HTTP smoke test
must pass before treating this runtime as verified.

## Optional passwordless development access (any client IP)

For the synthetic SQLite sandbox only, enable:

    DEV_AUTH_MODE=auto-login
    SQLITE_DEV_PROXY_SOCKET=/run/techcockpit-proxy/backend.sock

The socket path is the default. Remove SQLITE_DEV_AUTO_LOGIN_IP,
SQLITE_DEV_PROXY_TOKEN and SQLITE_DEV_PASSWORD. Retain the existing internal
session signing secret (not a user credential). Build the frontend with
VITE_SQLITE_DEV_AUTO_LOGIN=true npm run build.

The backend listens only on the Unix socket in this mode, not on TCP 3000.
Configure systemd via a service drop-in:

    [Service]
    Group=www-data
    RuntimeDirectory=techcockpit-proxy
    RuntimeDirectoryMode=0750
    ReadWritePaths=/run/techcockpit-proxy
    UMask=0077

Keep the dedicated service user. Use the actual Nginx worker group if
different from www-data. The directory must be owned by that service user
and inaccessible to other local users; never set mode 0777. The socket is
created with mode 0660. systemd removes the runtime directory when stopped.
Ensure other local users cannot run processes in the Nginx worker group.
If a stale socket exists, stop the service before diagnosing it.

Provision a dedicated private client CA and client certificates for authorized
developers. The CA private key stays offline. Install the client certificate
and private key securely in the developer's browser/OS. Configure Nginx's
HTTPS server block:

    ssl_client_certificate /etc/nginx/techcockpit-dev/client-ca.crt;
    ssl_verify_client on;
    ssl_verify_depth 2;

In the API proxy location replace the TCP upstream with:

    proxy_pass http://unix:/run/techcockpit-proxy/backend.sock:;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-TechCockpit-Client-Verify $ssl_client_verify;

No proxy token or password is required. Nginx MUST verify certificates and
overwrite these headers; do not expose another path to the socket.
Remove the old IP allowlist only AFTER certificate enforcement works.
The browser may prompt to select its certificate once, but no application
password, proxy token, or Okta sign-in is needed. Any IPv4 or IPv6 address is
allowed for verified devices. Unverified clients must not receive app data.
Revoke or replace certificates when withdrawing access.

Check local health with:

    curl --unix-socket /run/techcockpit-proxy/backend.sock http://localhost/api/v1/health

Normal password mode and production SSO are unchanged. To revert, restore
a strong SQLITE_DEV_PASSWORD, set DEV_AUTH_MODE=password, revert Nginx's
upstream to 127.0.0.1:3000, and rebuild with VITE_SQLITE_DEV_AUTO_LOGIN=false.
Keep certificate protection until password authentication is verified.
Never use auto-login with real data or production.

## Native Windows (no WSL)

For one trusted laptop, use the separate localhost-only synthetic SQLite
mode. The launcher creates a private NTFS ACL-protected folder under
%LOCALAPPDATA%\TechCockpit\local-dev and a persistent internal signing secret.
It does not load the server .env or copy server data. Windows uses ACLs
instead of POSIX mode bits; the launcher restricts the new directory to
the current user, SYSTEM and administrators. Do not move the database to
a shared directory or use real data.

Install Node.js 24 and Git for Windows. From the development checkout in
PowerShell run in two terminals:

    powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\start-windows-dev.ps1 -Component backend
    powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\start-windows-dev.ps1 -Component frontend

Visit http://localhost:5173 (not the laptop's LAN address). The backend
binds 127.0.0.1:3000 and Vite uses localhost:5173 with a same-origin API proxy.
The backend requires the exact localhost Host and allowed Origin, rejects
cross-site browser requests and does not trust forwarded headers. Local
processes and other users on the same computer are within the trust boundary;
do not use on a shared or untrusted computer, forward either port, or expose
Vite to the network. Chrome accepts Secure session cookies on localhost.
No application password, proxy token or browser certificate is needed.

This is separate from Linux auto-login, whose Unix socket and verified
client certificate requirements remain unchanged. Production SSO and
PostgreSQL settings remain unchanged. The Windows CI job verifies the local
HTTP runtime; the full business feature readiness gates remain separate.

## Local installers

Use [install/README.md](../../install/README.md) for the native launchers.
Run `install\install.bat` in Windows Command Prompt or
`bash install/install.sh` on Linux. The Windows launcher does not invoke
PowerShell. These are local-development installers, not server deployment
scripts; both use the isolated localhost-only SQLite mode.
