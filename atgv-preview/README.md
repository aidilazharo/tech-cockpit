# ATGV Custom Stack local mock preview

**MOCK DATA — not the real application backend or database.**

Branch: fix/atgv-custom-stack-f095bf86f9
Source revision: f095bf86f9b95e96e581f36915b4f25b4e12ade0

Use Node.js 24+ to start an isolated API at http://127.0.0.1:3000:

    node atgv-preview/mock-services.mjs

In another terminal, install and start the detected Vite frontend from its own folder:

    npm ci --ignore-scripts
    npm run dev

The provided mock service answers only a small allowlist of read-only demo endpoints;
other endpoints return HTTP 501. The JSON file is synthetic, not PostgreSQL.
Do not use these files for integration, security, authentication or database tests.
No production credentials, environment files or existing application sources were changed.
Review generated changes before pushing; ATGV leaves this branch local.
