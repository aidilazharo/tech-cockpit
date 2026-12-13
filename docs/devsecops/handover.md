# Production deployment handover

Status: **candidate for DevSecOps review; not approved for production**.
Scope: Azure App Service Linux, Node.js 24 LTS, existing separately built React and NestJS applications. This handover is based on the repository's current manifests, configuration and requirements; the real Azure and Okta steps have not been executed.

## 1. Release governance

- Review and approve repository visibility with AIA; the current GitHub repository is public. Review commit history, fixtures, documents and previous Pages artifacts for unauthorized disclosure; rotate any exposed credentials. Changing visibility does not remove historical copies.
- Configure protected `main` and `development` branches or equivalent rulesets, pull-request approval and required successful backend/frontend readiness jobs. DevSecOps owns actual release pipelines, credentials and deployment approvals.
- Disable the old repository-wide Pages deployment in repository settings and remove any published copies as appropriate. The candidate branch replaces its workflow with validation; existing settings and main remain unchanged until approved.
- Preserve the Windows dependency bundles for ATGV development. Do not include them in Linux release artifacts. The existing bundle workflow writes directly to main; resolve that exception with DevSecOps before enforcing branch rules.
- Build immutable artifacts from one reviewed commit, retain provenance and checksums, promote the same verified release through SIT/UAT to production. No automatic production deploy from a development push.

## 2. Build and quality gates

On the approved Linux CI runner (Node 24, npm 11), install each application's own locked dependencies. Use a disposable PostgreSQL 15 database for tests with separate restricted application and migration logins, not a production or shared working schema. The integration/e2e harness resets the suffixed test schema.

Backend, from `NestJS_Backend/`:

```sh
npm ci --include=dev
npm run lint
npm run typecheck
npm run build
npm run db -- check
npm run test:cov
npm audit --omit=dev --audit-level=high
node ../.github/skills/security-review-full/scripts/licence-check.mjs .
node ../.github/skills/security-review-full/scripts/osv-check.mjs .
```

Frontend, from `ReactTS_Frontend/`:

```sh
npm ci
npm run lint
npm run typecheck
npm run build
npm run test:cov
npx playwright install --with-deps chromium
npm run test:e2e
npm audit --omit=dev --audit-level=high
node ../.github/skills/security-review-full/scripts/licence-check.mjs .
node ../.github/skills/security-review-full/scripts/osv-check.mjs .
```

Both coverage gates are 99% for statements, branches, functions and lines. Review all security findings and licence exceptions, including dev/build dependencies, perform secret scanning of the working tree and history and approved SAST/DAST, and record results. Run the real Okta Playwright suite in an authorized environment with the ignored `.env.e2e.local` file; mock Playwright tests are not evidence of real SSO or storage readiness.

The readiness workflow is a candidate CI implementation using ephemeral credentials and a PostgreSQL service. It does not access live services or deploy anything. DevSecOps must confirm runner and dependency-registry availability and review the workflow before making its checks mandatory.

## 3. Release artifacts and routing

- Frontend: deploy only `ReactTS_Frontend/dist/` from the verified build. Configure SPA history fallback to `index.html` for browser routes, not for missing assets or API paths.
- Backend: stage `NestJS_Backend/dist/`, `package.json`, and `package-lock.json` from the same commit; verify compiled migrations, Azure icon assets and `dist/main.js` are included. In the clean Linux staging directory run `npm ci --omit=dev`. Startup: `node dist/main.js` (or `npm run start:prod`). Do not ship source checkout, test fixtures, developer `.env`, Windows binaries, POCs, git metadata or documentation as web assets.
- Serve UI and API through one HTTPS public origin. Frontend requests are relative `/api/...` and browser cookies are host-only; use an approved reverse proxy/gateway to route `/api/*` to NestJS, preserving public origin and cookie paths, and everything else to the frontend. Do not replace API 401/403/404/5xx with the SPA shell. Restrict direct access to the backend. Verify the app's existing trust-proxy setting (one hop) against the real gateway topology before going live.
- Use the public gateway origin for both `APP_BASE_URL` and `API_BASE_URL` for this same-origin arrangement. No Vite development server, Vite proxy, mock overlay, Pages deployment or local storage in production.
- Provision TLS, private database connectivity where required, backups, logging/alerts and the App Service health check. Existing rate limiting is in memory per instance; review scaling and distributed throttling with DevSecOps.

## 4. Production configuration

Use App Service settings for non-secret configuration and Key Vault references/approved secret management for credentials. Never commit values of secrets, `.env` or real data. The following are names and requirements, not a deployable environment file.

| Setting | Production requirement |
| --- | --- |
| NODE_ENV | production |
| PORT | App Service/reverse proxy agreed listening port |
| FRONTEND_ORIGINS | Explicit comma-separated HTTPS origins, including APP_BASE_URL; no wildcard, path or trailing slash |
| API_BASE_URL, APP_BASE_URL | Bare HTTPS public origins; use the same gateway origin for relative API routing |
| DB_HOST, DB_PORT, DB_NAME, DB_SCHEMA | Approved Azure PostgreSQL connection and production schema |
| DB_SSL | true; certificate verification remains enabled |
| DB_APP_AUTH, DB_APP_USER, DB_APP_PASSWORD, DB_APP_ROLE | Restricted runtime identity; password via Key Vault if password auth, optional restricted role as required |
| DB_MIGRATION_AUTH, DB_MIGRATION_USER, DB_MIGRATION_PASSWORD | Separate migration identity and approved secret injection |
| STORAGE_DRIVER | azure-blob |
| STORAGE_LOCAL_PATH | Development only; not a production storage fallback |
| STORAGE_AZURE_ACCOUNT_URL, STORAGE_AZURE_CONTAINER | Approved HTTPS Blob endpoint and private container; Defender malware scanning required |
| STORAGE_AZURE_CLIENT_ID | Optional user-assigned managed identity ID |
| SAML_IDP_METADATA_URL | Approved HTTPS Okta metadata endpoint |
| SESSION_JWT_SECRET | Random secret, at least 32 characters, stored in Key Vault |
| SESSION_ACCESS_TTL_MINUTES, SESSION_IDLE_TIMEOUT_MINUTES, SESSION_ABSOLUTE_TIMEOUT_MINUTES | Approved session policy; defaults 15 / 30 / 240 |
| API_KEY_MAX_TTL_DAYS | Approved key policy; default 90 |
| RATE_LIMIT_PER_MINUTE | Approved traffic policy; default 300 per IP per instance |
| TRM_APPLICATION_SERVICE_CLASSES | Optional approved ServiceNow class mapping |

Existing Azure CLI database auth is intended for local development. Do not depend on an interactive Azure CLI login in App Service. Existing environment parsing also requires migration login configuration at application startup when password auth is selected; DevSecOps must review separating runtime and migration secrets before production (do not grant the application migration privileges). Confirm actual identity and Key Vault access in SIT.

## 5. Migration and rollout

1. Take and verify a database backup/restore point; review pending migrations and backward compatibility.
2. Use the migration identity in a separately controlled deployment step. From the staged backend root, run `node dist/database/cli/db.js pending` then `node dist/database/cli/db.js migrate`; confirm no pending migrations remain. Never reset a production schema.
3. Run the backend as the restricted application identity. Verify ownership, role grants and RLS with separate identities.
4. Deploy verified artifacts to a staging slot/environment, run smoke and integration checks, then promote with approval. Keep the prior artifact available; do not automatically migrate down when rolling back code. Escalate incompatible migrations to the database owner and use the tested recovery plan.

## 6. Release acceptance checklist

- [ ] Approved visibility, branch rules, security scans, and production deployment permissions.
- [ ] Both builds, lint, type checks, database migration checks and 99% coverage gates pass.
- [ ] Mocked desktop/tablet/phone journeys pass; real Okta sign-in, refusal, session refresh and logout pass in SIT.
- [ ] HTTPS public `GET /api/v1/health` returns 200 with `{"status":"ok","database":"up"}`; unavailable database is not reported healthy.
- [ ] Unauthenticated API and Swagger access is denied as intended; role and field visibility, audit and CSRF checks pass with representative staff/vendor roles.
- [ ] SPA deep links work; invalid API paths return API errors, not HTML.
- [ ] Managed identity Blob upload/download and Defender clean, pending and rejected scan states verified in SIT; review the approved MSAL override.
- [ ] Test migration, backup restore, rollback, monitoring and alert escalation documented.
- [ ] DevSecOps/product owner sign off on exact commit and artifact digests.

## 7. Changes in this candidate

The whole-repository Pages workflow was replaced by validation. Production environment validation now requires DB TLS and explicit trusted HTTPS browser origins including APP_BASE_URL. No business logic, dependency versions, schema changes or new external production endpoints are introduced. The Windows bundles are unchanged.

The release gates above are requirements, not completed checks. No production deployment or live credential access was performed.
