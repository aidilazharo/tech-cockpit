# BR-062 — Implementation checklist

**BR-062: Prepare Project Details and select an active Responsible Cost Centre**

- Module: GATE / PMO
- Branch: `BR-062`
- Epic: [COC-2692](coc-2692.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Search active approved cost-centre master records by code/name without collapsing duplicate names.
- Jira references: COC-2692, COC-2695, COC-2696.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br62-cost-centre-search.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br62-cost-centre-search.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Implementation-first draft increment

- Initial editable Project Details fields, inherited title/portfolio and duration calculation are connected to persisted drafts. Staff and Cost Centre values are draft references only; authorized searchable master-data selection and validation remain pending.

## Generalized all-phase integration

- Six tabs, inherited project identity and team, active synthetic staff/centre search, closed-centre rejection at submission, date/duration calculations. Synthetic centre master covers six companies; actual source-master reconciliation remains open.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Persistent synthetic Cost Centre master

- Authorized admin can maintain company/code/name/active records; unique codes and allowed companies validated. Closed records remain in master but are excluded from new selection; approval and Finance revalidate against current master. Tests deferred.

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

- [ ] **[COC-2692](coc-2692.md) — BR-062: Prepare Project Details and select an active Responsible Cost Centre** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-006: Prepare Project Details and select an active Responsible Cost Centre meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2692](coc-2692.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2694](coc-2694.md) — Project Details layout and lookup** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify tab and row order, field origins, required-field validation, duration calculation and draft restoration.
    - Acceptance criteria / evidence: see [COC-2694](coc-2694.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2695](coc-2695.md) — Find a Cost Centre by code or partial name** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify mouse and keyboard interaction, exact help text, active MY035502 selection and exclusion of closed MY030102.
    - Acceptance criteria / evidence: see [COC-2695](coc-2695.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2696](coc-2696.md) — Reconcile active and closed centre records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - A source-to-master comparison and selector fixtures cover all supplied company codes and both statuses.
      - Acceptance criteria / evidence: see [COC-2696](coc-2696.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2697](coc-2697.md) — Development — Find a Cost Centre by code or partial name** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Find a Cost Centre by code or partial name meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2697](coc-2697.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2698](coc-2698.md) — QA Verification — Find a Cost Centre by code or partial name** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Find a Cost Centre by code or partial name meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2698](coc-2698.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2699](coc-2699.md) — User Acceptance Testing — Find a Cost Centre by code or partial name** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Find a Cost Centre by code or partial name meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2699](coc-2699.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
