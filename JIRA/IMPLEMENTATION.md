# BR-057 — Implementation checklist

**BR-057: Control MVP1a eligibility and lifecycle progression**

- Module: GATE / PMO
- Branch: `BR-057`
- Epic: [COC-2646](coc-2646.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.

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
