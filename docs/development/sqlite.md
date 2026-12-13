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
