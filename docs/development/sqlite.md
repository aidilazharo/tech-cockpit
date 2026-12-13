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

Only for the synthetic SQLite sandbox, enable DEV_AUTH_MODE=auto-login and
SQLITE_DEV_PROXY_TOKEN=<random 64-character lowercase hex token>. Remove the
old SQLITE_DEV_AUTO_LOGIN_IP setting. Retain the other SQLite settings and
strong session secret/password. Build the frontend with
VITE_SQLITE_DEV_AUTO_LOGIN=true npm run build.

The backend binds to loopback. All auto-login API requests require HTTPS via
the local Nginx proxy, a verified client certificate, and the server-only
proxy token. Any IPv4 or IPv6 client address is accepted after verification.

Provision a dedicated private client CA and client certificates for authorized
developers; do not use a public CA trust bundle. Store the CA private key
offline, issue individual certificates with clientAuth EKU, and install the
client certificate and private key securely in the developer's browser/OS.
Configure the HTTPS server block:

    ssl_client_certificate /etc/nginx/techcockpit-dev/client-ca.crt;
    ssl_verify_client on;
    ssl_verify_depth 2;

In the API proxy location use:

    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-TechCockpit-Client-Verify $ssl_client_verify;
    include /etc/nginx/techcockpit-dev/proxy-secret.conf;

The root-only proxy-secret.conf must contain:
    proxy_set_header X-TechCockpit-Dev-Proxy-Token "<same random token>";

Generate the token with openssl rand -hex 32. Never commit this token or send
it to the frontend. The proxy must overwrite both verification headers and
must not offer another path to the backend. Keep port 3000 private. Remove
the old IP allowlist only AFTER client certificate enforcement is working.
Unauthenticated clients must not obtain any application data. Use a separate
private CA exclusively for these authorized synthetic administrators; revoke
or replace certificates when access is withdrawn. The initial browser may
prompt to select a certificate, but no Tech Cockpit/Okta password is needed.

The normal password mode and production SSO remain unchanged. To revert,
set DEV_AUTH_MODE=password and rebuild with VITE_SQLITE_DEV_AUTO_LOGIN=false;
remove the proxy verification configuration only once the password mode is
working. Never use auto-login with real data or production.
