# BR-070 — Implementation checklist

**BR-070: Gate Finance release on recorded TBP approval and execution dates**

- Module: GATE / PMO
- Branch: `BR-070`
- Epic: [COC-2760](coc-2760.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Gate finance on three recorded approvals and approved or confirmed execution dates; equality takes immediate-release path.
- Jira references: COC-2760, COC-2762, COC-2763, COC-2767.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br70-finance-release.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br70-finance-release.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- Separate synthetic TBP evidence, approval/date comparisons, retain/revise branch, reason and actual-start attestation, elapsed-duration end proposal and confirmed execution baseline. No live TBP source or Finance email.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 10 |
| Jira: Open | 10 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 10 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2760](coc-2760.md) — BR-070: Gate Finance release on recorded TBP approval and execution dates** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-014: Gate Finance release on recorded TBP approval and execution dates meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2760](coc-2760.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2762](coc-2762.md) — Release decision and date confirmation** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A decision table covers missing EA, EXCO or TBP, and start before, equal to or after final approval. Verify email, stage and page together for each branch.
    - Acceptance criteria / evidence: see [COC-2762](coc-2762.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2763](coc-2763.md) — Retain genuinely started work or revise execution dates** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify required reasons, date boundary, source example, editable proposed end and preservation of original dates. Confirm the day-count convention against the example before accepting other duration cases.
    - Acceptance criteria / evidence: see [COC-2763](coc-2763.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2764](coc-2764.md) — Development — Retain genuinely started work or revise execution dates** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Retain genuinely started work or revise execution dates meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2764](coc-2764.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2765](coc-2765.md) — QA Verification — Retain genuinely started work or revise execution dates** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Retain genuinely started work or revise execution dates meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2765](coc-2765.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2766](coc-2766.md) — User Acceptance Testing — Retain genuinely started work or revise execution dates** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Retain genuinely started work or revise execution dates meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2766](coc-2766.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2767](coc-2767.md) — Send the confirmed baseline to Finance** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Compare approved snapshot, date audit, execution baseline, Finance email and Finance page for retain, revise and no-confirmation paths.
    - Acceptance criteria / evidence: see [COC-2767](coc-2767.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2768](coc-2768.md) — Development — Send the confirmed baseline to Finance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Send the confirmed baseline to Finance meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2768](coc-2768.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2769](coc-2769.md) — QA Verification — Send the confirmed baseline to Finance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Send the confirmed baseline to Finance meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2769](coc-2769.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2770](coc-2770.md) — User Acceptance Testing — Send the confirmed baseline to Finance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Send the confirmed baseline to Finance meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2770](coc-2770.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
