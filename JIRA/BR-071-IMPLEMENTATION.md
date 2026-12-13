# BR-071 — Implementation checklist

**BR-071: Confirm the Responsible Cost Centre and complete Finance charge codes**

- Module: GATE / PMO
- Branch: `BR-071`
- Epic: [COC-2771](coc-2771.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Derive the charge code only after confirmed centre, both codes and resolved execution gate; short CAPEX codes held.
- Jira references: COC-2771, COC-2773, COC-2778.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br71-charge-code.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br71-charge-code.spec.ts).
- 6 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- Explicit active centre confirmation/amendment, required reason, both codes, derived first-ten-character charge code, optional asset note, completion date and controlled Execution transition. Master records synthetic; live Finance integration and disputed PIC gate outstanding.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Execution gate increment

- Finance completion requires all pending delivery activity PICs to be assigned. Assignments are separate from the immutable approval snapshot and recorded in lifecycle history. This is a generalized development convention pending business sign-off.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 12 |
| Jira: Open | 12 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 12 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2771](coc-2771.md) — BR-071: Confirm the Responsible Cost Centre and complete Finance charge codes** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-015: Confirm the Responsible Cost Centre and complete Finance charge codes meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2771](coc-2771.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2773](coc-2773.md) — Explicit Finance confirmation or amendment of the centre** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify unchanged and amended paths, including closed centre, blank reason and attempted completion during revision.
    - Acceptance criteria / evidence: see [COC-2773](coc-2773.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2774](coc-2774.md) — Correct the financial owner without altering submission history** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Compare the approved package, Finance-confirmed value, final display and amendment history.
    - Acceptance criteria / evidence: see [COC-2774](coc-2774.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2775](coc-2775.md) — Development — Correct the financial owner without altering submission history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Correct the financial owner without altering submission history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2775](coc-2775.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2776](coc-2776.md) — QA Verification — Correct the financial owner without altering submission history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Correct the financial owner without altering submission history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2776](coc-2776.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2777](coc-2777.md) — User Acceptance Testing — Correct the financial owner without altering submission history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Correct the financial owner without altering submission history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2777](coc-2777.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2778](coc-2778.md) — Finance completion and final governance record** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify derivation, blocked completions, final record, status, timestamps and team notification.
    - Acceptance criteria / evidence: see [COC-2778](coc-2778.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2779](coc-2779.md) — View the completed codes and the decisions supporting Execution** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - The final page states: The project charge codes have been created. GATE has notified the assigned project team members. Its only actions are View Approved Project Details and View Approval History. No recipients, email tracking, delivery details or resend actions appear; authorized PMO Admin can inspect backend delivery records.
    - Acceptance criteria / evidence: see [COC-2779](coc-2779.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2780](coc-2780.md) — Trace a released Finance request to its final page** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record observed values and results for unchanged, revised and blocked examples; do not infer UAT sign-off.
      - Acceptance criteria / evidence: see [COC-2780](coc-2780.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2781](coc-2781.md) — Development — View the completed codes and the decisions supporting Execution** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — View the completed codes and the decisions supporting Execution meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2781](coc-2781.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2782](coc-2782.md) — QA Verification — View the completed codes and the decisions supporting Execution** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — View the completed codes and the decisions supporting Execution meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2782](coc-2782.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2783](coc-2783.md) — User Acceptance Testing — View the completed codes and the decisions supporting Execution** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — View the completed codes and the decisions supporting Execution meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2783](coc-2783.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
