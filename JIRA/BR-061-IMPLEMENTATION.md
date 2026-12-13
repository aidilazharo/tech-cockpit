# BR-061 — Implementation checklist

**BR-061: Coordinate Architecture Discovery without duplicating TRM entry**

- Module: GATE / PMO
- Branch: `BR-061`
- Epic: [COC-2684](coc-2684.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Enable parallel preparation after team assignment and restrict architecture field writes to verified authorized TRM synchronization.
- Jira references: COC-2684, COC-2686, COC-2687, COC-2688.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br61-discovery-access.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br61-discovery-access.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Implementation-first draft increment

- Draft Preparation opens alongside Architecture Discovery after team assignment. TRM-owned information remains read-only and explicitly unavailable until verified source integration. Approval draft GET/PUT uses project scope and stage validation.

## Generalized all-phase integration

- Read-only synthetic TRM fixture provides architect/application references and readiness. Draft preparation remains parallel. Architecture snapshot captured in package; no manual architecture mutation or live TRM claim.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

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

- [ ] **[COC-2684](coc-2684.md) — BR-061: Coordinate Architecture Discovery without duplicating TRM entry** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-005: Coordinate Architecture Discovery without duplicating TRM entry meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2684](coc-2684.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2686](coc-2686.md) — Read-only architecture information** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify draft access during discovery and trace both displayed fields back to TRM-owned values.
    - Acceptance criteria / evidence: see [COC-2686](coc-2686.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2687](coc-2687.md) — See architecture findings in Project Details** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Read-only and source-update scenarios are distinguishable; no live integration approval is inferred.
    - Acceptance criteria / evidence: see [COC-2687](coc-2687.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2688](coc-2688.md) — Identify the available TRM synchronization boundary** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - The field contract and unresolved integration dependency, if any, are linked to §§9, 14.3, 38 and 40.3.
      - Acceptance criteria / evidence: see [COC-2688](coc-2688.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2689](coc-2689.md) — Development — See architecture findings in Project Details** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — See architecture findings in Project Details meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2689](coc-2689.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2690](coc-2690.md) — QA Verification — See architecture findings in Project Details** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — See architecture findings in Project Details meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2690](coc-2690.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2691](coc-2691.md) — User Acceptance Testing — See architecture findings in Project Details** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — See architecture findings in Project Details meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2691](coc-2691.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
