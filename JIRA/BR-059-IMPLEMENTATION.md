# BR-059 — Implementation checklist

**BR-059: Submit a portfolio-qualified project request**

- Module: GATE / PMO
- Branch: `BR-059`
- Epic: [COC-2663](coc-2663.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Filter approved Y2027 initiatives by verified portfolio ID; keep distinct project identities.
- Jira references: COC-2663, COC-2666, COC-2667.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br59-strategy-origin.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br59-strategy-origin.spec.ts).
- 2 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Development update — functional SQLite initiation slice

- BR-059 / COC-2666, COC-2669: authenticated synthetic development Technology New Initiative submission, permanent yearly project ID, persisted project record, Initiation & Planning status, proposed initiator as Portfolio Lead, and atomic submission audit. BR-058 list/read endpoint is included as a dependency.
- Non-Technology portfolio routing and Strategy Plan Y2027 remain blocked until approved master data and mappings are configured; no notification, full assignment, or production authorization is claimed.
- Explicit additive SQLite schema migration from version 1 to version 2; existing database retained. PostgreSQL runtime and entities unchanged.
- Source and tests: `NestJS_Backend/src/modules/gate/gate-project*.ts`. Hosted tests pending. No completion checkbox changed.

## Implementation-first increment

- COC-2665 / COC-2668 / COC-2669: synthetic initiation autosave scoped to current user and site path; explicit discard confirmation; no project ID allocated until server submission. Browser storage only for this draft; server-side draft sync, non-Technology routing and verified Strategy Plan configuration still pending. Tests prepared, not executed.

## Configuration-driven initiation increment

- COC-2665 / COC-2666 / COC-2669: server validates configured portfolio routes and approved, verified Y2027 initiative identities; UI clears selection on portfolio change and hides unavailable choices. Nullable strategy identity persisted with additive v5 migration.
- Configuration: GATE_SYNTHETIC_MASTER_JSON (routes: portfolio/staffId; initiatives: id/title/portfolioId/year/approved/mappingVerified). Empty config retains the existing Technology-only flow. No internal source rows or actual staff data published. COC-2667 reconciliation and master approval still outstanding. Browser single-session routes remain restricted.
- Existing TECH IDs retained; new non-Technology submissions use PRJ-year-sequence. This is a technical namespace choice pending business review. Tests deferred.

## Implementation-first draft increment

- Initiation draft SQLite save/restore endpoint with revision checks, user scope and audit; local autosave retained. Submission clears saved SQLite draft. Debounced SQLite autosave is enabled after matching or explicitly resolving the local and server draft; revision conflicts stop synchronization. Regression cases prepared, not executed.

## Generalized all-phase integration

- Local and SQLite initiation draft autosave; explicit portfolio options and server validation; browser-only invented Y2027 examples for all nine portfolios. Stable strategy identity, project ID and audit recorded. Real §5.5 row reconciliation/configuration not approved.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Persistent routing and initiative configuration

- Authorized synthetic PMO master changes apply to future project submission; current routing and eligible Strategy Plan identity are checked during submission. Existing projects are not reassigned. Tests deferred.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 8 |
| Jira: Open | 7 |
| Jira: In Progress | 1 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 8 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2663](coc-2663.md) — BR-059: Submit a portfolio-qualified project request** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-003: Submit a portfolio-qualified project request meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2663](coc-2663.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2665](coc-2665.md) — Initiation form and Strategy Plan eligibility** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify starting from an existing context, restoring autosaved edits and submitting each origin, including an invalidated selection.
    - Acceptance criteria / evidence: see [COC-2665](coc-2665.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2666](coc-2666.md) — Choose only an eligible initiative origin** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Trace representative portfolio choices to §5.5 and verify that missing fields, stale selections and cross-portfolio submissions cannot advance.
    - Acceptance criteria / evidence: see [COC-2666](coc-2666.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2667](coc-2667.md) — Reconcile Strategy Plan rows against portfolio identities** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - A reconciliation lists every source row, its verified association or exception, and retains the original evidence.
      - Acceptance criteria / evidence: see [COC-2667](coc-2667.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2668](coc-2668.md) — UI/UX Design — Choose only an eligible initiative origin** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — Choose only an eligible initiative origin meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2668](coc-2668.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2669](coc-2669.md) — Development — Choose only an eligible initiative origin** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Choose only an eligible initiative origin meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2669](coc-2669.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2670](coc-2670.md) — QA Verification — Choose only an eligible initiative origin** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Choose only an eligible initiative origin meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2670](coc-2670.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2671](coc-2671.md) — User Acceptance Testing — Choose only an eligible initiative origin** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Choose only an eligible initiative origin meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2671](coc-2671.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
