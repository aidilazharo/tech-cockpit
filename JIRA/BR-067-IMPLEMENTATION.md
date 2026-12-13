# BR-067 — Implementation checklist

**BR-067: Show submission readiness and lock the initial approval package**

- Module: GATE / PMO
- Branch: `BR-067`
- Epic: [COC-2737](coc-2737.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Count missing mandatory fields per section and require authorized, complete, initial submission.
- Jira references: COC-2737, COC-2739, COC-2740.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br67-submission-readiness.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br67-submission-readiness.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Implementation-first draft increment

- Six-tab workspace, missing item counts, Summary Overview and section resolution actions. Cost tabs explicitly incomplete; submission locked until financial and package controls implemented. No package/version completion claimed.

## Generalized all-phase integration

- Section counts, outstanding items/resolve navigation, validated saved draft submission with version lock, source-ready architecture and MVP1a guard. No live EA email; reference display and version history available.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 6 |
| Jira: Open | 6 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 6 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2737](coc-2737.md) — BR-067: Show submission readiness and lock the initial approval package** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-011: Show submission readiness and lock the initial approval package meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2737](coc-2737.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2739](coc-2739.md) — Summary Overview and submission control** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Reconcile card counts, tab badges, outstanding rows and total after corrections, including all four Delivery Plan defect types.
    - Acceptance criteria / evidence: see [COC-2739](coc-2739.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2740](coc-2740.md) — Submit a complete draft as Version 1.0** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Compare the submitted snapshot with the last eligible draft; verify EA routing and rejected changes to the submitted version.
    - Acceptance criteria / evidence: see [COC-2740](coc-2740.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2741](coc-2741.md) — Development — Submit a complete draft as Version 1.0** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Submit a complete draft as Version 1.0 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2741](coc-2741.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2742](coc-2742.md) — QA Verification — Submit a complete draft as Version 1.0** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Submit a complete draft as Version 1.0 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2742](coc-2742.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2743](coc-2743.md) — User Acceptance Testing — Submit a complete draft as Version 1.0** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Submit a complete draft as Version 1.0 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2743](coc-2743.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
