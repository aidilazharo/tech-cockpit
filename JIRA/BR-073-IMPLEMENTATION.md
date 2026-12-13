# BR-073 — Implementation checklist

**BR-073: Preserve lifecycle history and permanent project linkage**

- Module: GATE / PMO
- Branch: `BR-073`
- Epic: [COC-2796](coc-2796.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Project authorized lifecycle history by permanent ID; exclude notification diagnostics from ordinary views.
- Jira references: COC-2796, COC-2798, COC-2799, COC-2800.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br73-history-projection.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br73-history-projection.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- Permanent project-linked lifecycle events, versioned locked snapshots, decision/return history, original/confirmed dates, centre amendments and Finance completion. Server ordinary history excludes recipients, session/IP and delivery diagnostics; actual notification audit and full access-failure validation pending.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Restricted notification diagnostics increment

- Ordinary lifecycle history includes sanitized notification event names, timestamps and version/stage audit data; separate authorized PMO diagnostics display synthetic preview, recipient ID, timestamp and status. No actual email, credentials or delivery success claimed. Tests deferred.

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

- [ ] **[COC-2796](coc-2796.md) — BR-073: Preserve lifecycle history and permanent project linkage** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-017: Preserve lifecycle history and permanent project linkage meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2796](coc-2796.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2798](coc-2798.md) — Version-linked audit and restricted delivery diagnostics** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A trace from initial submission to final page accounts for each transition and links it to the relevant actor, version and permanent ID.
    - Acceptance criteria / evidence: see [COC-2798](coc-2798.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2799](coc-2799.md) — Reconstruct a returned, revised and completed project** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify the history against source records and the final governance display; confirm that a read-only project viewer cannot obtain restricted delivery diagnostics or change a decision.
    - Acceptance criteria / evidence: see [COC-2799](coc-2799.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2800](coc-2800.md) — Reconcile lifecycle evidence across versions and roles** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Retain the trace, discrepancies and observed access outcomes. Repository file names and generated artifact inventories are not evidence of a passing test, approval or Jira publication.
      - Acceptance criteria / evidence: see [COC-2800](coc-2800.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2801](coc-2801.md) — Development — Reconstruct a returned, revised and completed project** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Reconstruct a returned, revised and completed project meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2801](coc-2801.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2802](coc-2802.md) — QA Verification — Reconstruct a returned, revised and completed project** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Reconstruct a returned, revised and completed project meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2802](coc-2802.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2803](coc-2803.md) — User Acceptance Testing — Reconstruct a returned, revised and completed project** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Reconstruct a returned, revised and completed project meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2803](coc-2803.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
