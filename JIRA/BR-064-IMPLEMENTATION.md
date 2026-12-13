# BR-064 — Implementation checklist

**BR-064: Compare pre- and post-project costs over five years**

- Module: GATE / PMO
- Branch: `BR-064`
- Epic: [COC-2714](coc-2714.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Compute five rolling twelve-month periods from the month after project end.
- Jira references: COC-2714, COC-2716.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br64-rolling-periods.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br64-rolling-periods.spec.ts).
- 2 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized synthetic projections

- MYR pre/post rows, five rolling periods, compounding, manual overrides and savings. Overrides affect one year only; savings equals pre less post. Tests deferred.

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

- [ ] **[COC-2714](coc-2714.md) — BR-064: Compare pre- and post-project costs over five years** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-008: Compare pre- and post-project costs over five years meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2714](coc-2714.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2716](coc-2716.md) — Rolling periods and compounded projections** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify all five labels and amounts after an end-date change and a draft amount edit.
    - Acceptance criteria / evidence: see [COC-2716](coc-2716.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2717](coc-2717.md) — Review and amend projected annual costs** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Check a no-cost declaration, multiple pre/post rows, compounded values, manual overrides, deletion and incompatible-unit cases. Sign convention and downstream treatment of an overridden year are TBD where not specified.
    - Acceptance criteria / evidence: see [COC-2717](coc-2717.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2718](coc-2718.md) — Development — Review and amend projected annual costs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Review and amend projected annual costs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2718](coc-2718.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2719](coc-2719.md) — QA Verification — Review and amend projected annual costs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Review and amend projected annual costs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2719](coc-2719.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2720](coc-2720.md) — User Acceptance Testing — Review and amend projected annual costs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Review and amend projected annual costs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2720](coc-2720.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
