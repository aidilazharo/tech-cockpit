# BR-057 — Implementation checklist

**BR-057: Control MVP1a eligibility and lifecycle progression**

- Module: GATE / PMO
- Branch: `BR-057`
- Epic: [COC-2646](coc-2646.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: In progress — isolated backend policy tested; integration and full verification outstanding.

## Development update — 2026-12-13

Status: **In progress — backend domain policy implemented and tested in isolation; integration and delivery verification pending.**

### Implemented slice

- COC-2646: exact decimal MYR eligibility (strictly below RM250,000); unknown/invalid amounts fail closed.
- COC-2648: ordered stage prerequisites; architecture discovery and draft preparation run in parallel after team assignment; mandatory omissions disable progression.
- COC-2649 / COC-2652: completed stages are reference-only; read and action authorization are independent; locked package submission, sequential EA/EXCO approval, TBP and conditional date confirmation gate Finance; Execution requires authorized Finance completion and charge-code evidence. Closure/Completed transitions remain undefined.
- Implementation: [lifecycle.ts](../NestJS_Backend/src/modules/gate/domain/lifecycle.ts).
- Automated test cases: [lifecycle.spec.ts](../NestJS_Backend/src/modules/gate/domain/lifecycle.spec.ts).

### Proposed mapping and pending decisions (COC-2650)

The Jira source proposes representing Pending Review, Pending Approval, Pending Date Confirmation and Pending Finance Action as workflow/assignment state rather than Project Status, to reconcile §30 with §35A. This is **not approved**. The domain code keeps decision and prerequisite facts separate from the four controlled project statuses; the exact pending labels, authorization, and final disposition await BA confirmation. Finance/PIC policy remains fail-closed until resolved. No alternative route or closure/completed transition has been assumed.

### Evidence and limitations

- Node.js 22.16.0: strict TypeScript compilation of the standalone domain module succeeded.
- The ten lifecycle test cases passed using Node's built-in test runner (the same test bodies with the Vitest runner import replaced locally); isolated compiled module line, branch and function coverage: 100%.
- The repository-native Vitest suite, NestJS/React builds, lint, database integration, security verification, QA/UAT and the repository-wide 99% coverage gate have **not** been verified; network access prevented cloning/installing dependencies.
- No endpoint, persistence, UI, permission grant or production workflow was activated by this isolated slice. The existing application design remains unchanged.
- Work-in-progress branch delivery only; no PR or merge. The user requested a direct BR branch push. The normal full-suite push gate has not been satisfied.
- All eight Jira completion checkboxes remain unchecked until their full acceptance criteria and evidence are satisfied; original exported Jira statuses are unchanged.

## Implementation-first increment

- COC-2649 / COC-2652: selectable completed stage references and disabled future-stage navigation in the existing synthetic PMO page. Approval and Finance remain locked. Regression cases prepared, not executed. No completion checkbox changed.

## Generalized all-phase integration

- Connected initiation, parallel preparation, locked package, sequential decisions, separate TBP/date gates, Finance and Execution status. Completed-stage actions disabled; pending labels separate from Project Status. Closure/Completed triggers remain unspecified.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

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

- [ ] **[COC-2646](coc-2646.md) — BR-057: Control MVP1a eligibility and lifecycle progression** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-001: Control MVP1a eligibility and lifecycle progression meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2646](coc-2646.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2648](coc-2648.md) — Stage navigation and lifecycle state** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A transition table and boundary tests cover eligibility, mandatory predecessors, the parallel activities, completed pages and Finance completion.
    - Acceptance criteria / evidence: see [COC-2648](coc-2648.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2649](coc-2649.md) — Review completed work without reopening it** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Navigation, persisted project status and workflow status are checked separately at each transition.
    - Acceptance criteria / evidence: see [COC-2649](coc-2649.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2650](coc-2650.md) — Reconcile pending labels with the controlled status list** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record the source clauses, proposed mapping and actual disposition; do not mark the mapping approved without evidence.
      - Acceptance criteria / evidence: see [COC-2650](coc-2650.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2651](coc-2651.md) — UI/UX Design — Review completed work without reopening it** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — Review completed work without reopening it meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2651](coc-2651.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2652](coc-2652.md) — Development — Review completed work without reopening it** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Review completed work without reopening it meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2652](coc-2652.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2653](coc-2653.md) — QA Verification — Review completed work without reopening it** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Review completed work without reopening it meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2653](coc-2653.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2654](coc-2654.md) — User Acceptance Testing — Review completed work without reopening it** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Review completed work without reopening it meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2654](coc-2654.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
