# BR-053 — Implementation checklist

**BR-053: Choose a reporting period and a function**

- Module: Tech Control Tower
- Branch: `BR-053`
- Epic: [COC-2607](coc-2607.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Validate independent reporting-period and function choices against their respective configured options.
- Jira references: COC-2607, COC-2610, COC-2611.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br53-reporting-choices.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br53-reporting-choices.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; the same cases are committed as Vitest tests, but repository-native Vitest, TypeScript compilation, lint, integration, QA/UAT and the 99% coverage gate were not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes; integration and remaining acceptance criteria are pending. No Jira completion checkbox changed. WIP push explicitly requested; full-suite push gate unsatisfied. No PR.

## Development update — synthetic SQLite reporting slice

- BR-053 / COC-2610: reporting year and function selections supplied by the server. Development-only options, not approved production master data.
- Source: uploaded TCT BR Flow pages 1–6; existing AIA Qi components retained. No invented business KPI values. Synthetic administrator only; full production/domain permissions, publication, official configuration, acceptance and QA/UAT remain pending.
- Backend: `NestJS_Backend/src/modules/tct/tct-commentary*.ts`; frontend: `ReactTS_Frontend/src/features/tct/TctReportingPage.tsx`. Hosted verification pending; no completion checkbox changed.

## WIP integration increment

- COC-2611/2612: account-specific shared reporting context for TCT views, validated against server reference lists. Existing synthetic baseline retained. Formal verification deferred; enterprise function-group mapping remains unapproved.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 7 |
| Jira: Open | 7 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 7 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2607](coc-2607.md) — BR-053: Choose a reporting period and a function** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-bb272b52-9831-4511-8133-db367dab73ca/R-004: Choose a reporting period and a function meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2607](coc-2607.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2609](coc-2609.md) — Reporting-period and function choices in 5/5** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Interaction evidence identifies the option sets used and the selections displayed.
    - Acceptance criteria / evidence: see [COC-2609](coc-2609.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2610](coc-2610.md) — Select the period and function for reporting** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A selection test exercises both controls without treating test options as confirmed business options.
    - Acceptance criteria / evidence: see [COC-2610](coc-2610.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2611](coc-2611.md) — Implement the two reporting choices** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - A repeatable test compares supplied options and displayed selections for both controls.
      - Acceptance criteria / evidence: see [COC-2611](coc-2611.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2612](coc-2612.md) — Development — Select the period and function for reporting** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Select the period and function for reporting meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2612](coc-2612.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2613](coc-2613.md) — QA Verification — Select the period and function for reporting** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Select the period and function for reporting meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2613](coc-2613.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2614](coc-2614.md) — User Acceptance Testing — Select the period and function for reporting** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Select the period and function for reporting meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2614](coc-2614.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
