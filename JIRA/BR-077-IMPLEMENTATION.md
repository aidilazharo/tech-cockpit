# BR-077 — Implementation checklist

**BR-077: Consistent reporting-period, function and monthly filters**

- Module: Tech Control Tower
- Branch: `BR-077`
- Epic: [COC-2842](coc-2842.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Reject unknown reporting-year, month and function IDs; restore only a verified baseline supplied by configuration.
- Jira references: COC-2842, COC-2844, COC-2845.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br77-filter-context.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br77-filter-context.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Development update — synthetic SQLite reporting slice

- BR-077 / COC-2845: year/month/function context isolates commentary, rejects unknown choices and resets to proposed synthetic Malaysia-time current year/month/All baseline. Official baseline and source mappings remain pending.
- Source: uploaded TCT BR Flow pages 1–6; existing AIA Qi components retained. No invented business KPI values. Synthetic administrator only; full production/domain permissions, publication, official configuration, acceptance and QA/UAT remain pending.
- Backend: `NestJS_Backend/src/modules/tct/tct-commentary*.ts`; frontend: `ReactTS_Frontend/src/features/tct/TctReportingPage.tsx`. Hosted verification pending; no completion checkbox changed.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 8 |
| Jira: Open | 8 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 8 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2842](coc-2842.md) — BR-077: Consistent reporting-period, function and monthly filters** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-004: Consistent reporting-period, function and monthly filters meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2842](coc-2842.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2844](coc-2844.md) — Controlled dashboard filtering** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Reference lists and reset baseline verified.
      - Four function groups confirmed.
      - Combined-filter, reset and invalid-reference checks linked.
    - Acceptance criteria / evidence: see [COC-2844](coc-2844.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2845](coc-2845.md) — Select and reset the reporting context** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Filtered outputs reconciled to selected records.
      - Cross-view consistency and reset verified.
      - Missing reference configuration reported separately from successful verification.
    - Acceptance criteria / evidence: see [COC-2845](coc-2845.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2846](coc-2846.md) — Implement shared filter references and reset behaviour** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Reference consistency tests linked.
        - Combined selections and reset tested.
        - No invented option names or defaults introduced.
      - Acceptance criteria / evidence: see [COC-2846](coc-2846.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2847](coc-2847.md) — UI/UX Design — Select and reset the reporting context** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - UI/UX Design — Select and reset the reporting context meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2847](coc-2847.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2848](coc-2848.md) — Development — Select and reset the reporting context** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Select and reset the reporting context meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2848](coc-2848.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2849](coc-2849.md) — QA Verification — Select and reset the reporting context** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Select and reset the reporting context meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2849](coc-2849.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2850](coc-2850.md) — User Acceptance Testing — Select and reset the reporting context** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Select and reset the reporting context meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2850](coc-2850.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
