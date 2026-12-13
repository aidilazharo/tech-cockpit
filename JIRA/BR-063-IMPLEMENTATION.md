# BR-063 — Implementation checklist

**BR-063: Calculate and explain implementation cost**

- Module: GATE / PMO
- Branch: `BR-063`
- Epic: [COC-2700](coc-2700.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Validate the specified 5% contingency cap and require justification below it; no currency or tax assumptions.
- Jira references: COC-2700, COC-2709.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br63-contingency.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br63-contingency.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized synthetic costing

- Four methods, explicit billable days, entered yearly FX, 8% SST except inter-company fees, contingency and continuing-license checks. Line rounding and pre-tax contingency are development conventions. Admin FX master, uploads, annual allocation review and tests outstanding.

## Yearly FX administration increment

- Synthetic PMO administration can maintain unique USD/RMB rates by financial year; default FY2027 fixtures 4.4 and 0.6436. Cost editor selects the master rate; server and browser reject stale or unavailable rates before locking a package. Existing locked packages retain their rates. Changes are revision-controlled and audited. Real rate source and business validation remain pending; tests not run.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 13 |
| Jira: Open | 12 |
| Jira: In Progress | 1 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 13 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2700](coc-2700.md) — BR-063: Calculate and explain implementation cost** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-007: Calculate and explain implementation cost meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2700](coc-2700.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2702](coc-2702.md) — Cost classifications, rates and entry methods** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Reconcile category labels, subcategory handling and configured yearly rates against §15. Unspecified rate-year and rounding decisions remain explicit.
    - Acceptance criteria / evidence: see [COC-2702](coc-2702.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2703](coc-2703.md) — Enter costs using the applicable calculation method** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Exercise each method, omitted mandatory inputs, conversion, annual-term allocation and the continuing-license flag. Do not assume an unstated daily working-day multiplier.
    - Acceptance criteria / evidence: see [COC-2703](coc-2703.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2704](coc-2704.md) — Reconcile method-specific cost examples** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Expected values and any unresolved calculation conventions are documented by method.
      - Acceptance criteria / evidence: see [COC-2704](coc-2704.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2705](coc-2705.md) — Development — Enter costs using the applicable calculation method** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Enter costs using the applicable calculation method meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2705](coc-2705.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2706](coc-2706.md) — QA Verification — Enter costs using the applicable calculation method** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Enter costs using the applicable calculation method meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2706](coc-2706.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2707](coc-2707.md) — User Acceptance Testing — Enter costs using the applicable calculation method** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Enter costs using the applicable calculation method meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2707](coc-2707.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2708](coc-2708.md) — Cost workings, contingency and SST** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A reconciliation shows the effect of adding, clearing an entry, editing and deleting, including tax exclusions.
    - Acceptance criteria / evidence: see [COC-2708](coc-2708.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2709](coc-2709.md) — Apply contingency and tax without concealing exceptions** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Boundary examples below, at and above 5% and a mixed taxable/inter-company example reconcile to the overview.
    - Acceptance criteria / evidence: see [COC-2709](coc-2709.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2710](coc-2710.md) — UI/UX Design — Apply contingency and tax without concealing exceptions** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — Apply contingency and tax without concealing exceptions meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2710](coc-2710.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2711](coc-2711.md) — Development — Apply contingency and tax without concealing exceptions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Apply contingency and tax without concealing exceptions meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2711](coc-2711.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2712](coc-2712.md) — QA Verification — Apply contingency and tax without concealing exceptions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Apply contingency and tax without concealing exceptions meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2712](coc-2712.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2713](coc-2713.md) — User Acceptance Testing — Apply contingency and tax without concealing exceptions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Apply contingency and tax without concealing exceptions meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2713](coc-2713.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
