# BR-082 — Implementation checklist

**BR-082: Personal and accessible domain-card ordering**

- Module: Tech Control Tower
- Branch: `BR-082`
- Epic: [COC-2905](coc-2905.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Return a new personal card ordering with a keyboard-friendly move operation and the specified reset baseline; do not mutate enterprise data.
- Jira references: COC-2905, COC-2907, COC-2908, COC-2909.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br82-card-order.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br82-card-order.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2909/2911: personal keyboard-operable earlier/later controls and reset, browser-local account-scoped preference. Does not mutate shared data. Verification deferred; no completion checkbox changed.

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

- [ ] **[COC-2905](coc-2905.md) — BR-082: Personal and accessible domain-card ordering** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-009: Personal and accessible domain-card ordering meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2905](coc-2905.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2907](coc-2907.md) — User-scoped card-order preference** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Preference scope and reset baseline verified.
      - Two-user isolation tested.
      - Keyboard-operated alternative checked using the approved Qi interaction.
    - Acceptance criteria / evidence: see [COC-2907](coc-2907.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2908](coc-2908.md) — Reorder and reset personal domain cards** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Keyboard reorder and reset verified.
      - Personal-only effect demonstrated with separate accounts.
      - Persistence behaviour documented without assuming a duration.
    - Acceptance criteria / evidence: see [COC-2908](coc-2908.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2909](coc-2909.md) — Implement isolated card ordering with keyboard support** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Keyboard and reset tests linked.
        - Cross-user and enterprise-data isolation verified.
        - Approved reset baseline referenced.
      - Acceptance criteria / evidence: see [COC-2909](coc-2909.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2910](coc-2910.md) — UI/UX Design — Reorder and reset personal domain cards** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - UI/UX Design — Reorder and reset personal domain cards meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2910](coc-2910.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2911](coc-2911.md) — Development — Reorder and reset personal domain cards** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Reorder and reset personal domain cards meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2911](coc-2911.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2912](coc-2912.md) — QA Verification — Reorder and reset personal domain cards** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Reorder and reset personal domain cards meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2912](coc-2912.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2913](coc-2913.md) — User Acceptance Testing — Reorder and reset personal domain cards** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Reorder and reset personal domain cards meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2913](coc-2913.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
