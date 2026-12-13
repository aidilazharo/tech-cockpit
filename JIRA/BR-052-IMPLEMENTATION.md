# BR-052 — Implementation checklist

**BR-052: Report Expense Ratio Actual alongside three free-text entries**

- Module: Tech Control Tower
- Branch: `BR-052`
- Epic: [COC-2598](coc-2598.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Keep Actual sourced independently of three commentary values; missing result stays null.
- Jira references: COC-2598, COC-2601, COC-2602.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br52-expense-ratio.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br52-expense-ratio.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; the same cases are committed as Vitest tests, but repository-native Vitest, TypeScript compilation, lint, integration, QA/UAT and the 99% coverage gate were not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes; integration and remaining acceptance criteria are pending. No Jira completion checkbox changed. WIP push explicitly requested; full-suite push gate unsatisfied. No PR.

## Development integration update — 2026-12-13

- All BR branch tips are already ancestors of development; no redundant merges were needed.
- Started COC-2602 / COC-2604 in the separate synthetic browser SQLite edition: three independent text inputs on the fixed Technology Performance cards, with context-specific persistence. Existing Expense Ratio Actual stays unavailable until a verified authoritative source is configured. No mock Actual, live permission grant or production endpoint was added.
- Added browser checks for all five headings, three distinct saved values, reload persistence and unavailable Actual. The earlier test could match the edit dialog rather than the saved card; the updated test requires dialog closure and the saved card before reloading. Root cause of the previous persistence timeout is not yet proven. CI and QA/UAT pending; no Jira item marked complete.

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

- [ ] **[COC-2598](coc-2598.md) — BR-052: Report Expense Ratio Actual alongside three free-text entries** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-bb272b52-9831-4511-8133-db367dab73ca/R-003: Report Expense Ratio Actual alongside three free-text entries meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2598](coc-2598.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2600](coc-2600.md) — Expense Ratio result and commentary in 2/5** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Evidence identifies each input result and displayed Actual, all three text entries and all five fixed headers.
    - Acceptance criteria / evidence: see [COC-2600](coc-2600.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2601](coc-2601.md) — Read Actual and enter commentary in 2/5** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Tests compare the displayed result and three text values independently; the missing-result decision is recorded separately from successful result retrieval.
    - Acceptance criteria / evidence: see [COC-2601](coc-2601.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2602](coc-2602.md) — Bind Actual to Expense Ratio and separate the text inputs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - A section test compares all four values and the five fixed headers before and after a text change.
      - Acceptance criteria / evidence: see [COC-2602](coc-2602.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2603](coc-2603.md) — UI/UX Design — Read Actual and enter commentary in 2/5** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — Read Actual and enter commentary in 2/5 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2603](coc-2603.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2604](coc-2604.md) — Development — Read Actual and enter commentary in 2/5** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Read Actual and enter commentary in 2/5 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2604](coc-2604.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2605](coc-2605.md) — QA Verification — Read Actual and enter commentary in 2/5** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Read Actual and enter commentary in 2/5 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2605](coc-2605.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2606](coc-2606.md) — User Acceptance Testing — Read Actual and enter commentary in 2/5** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Read Actual and enter commentary in 2/5 meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2606](coc-2606.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
