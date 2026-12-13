# BR-066 — Implementation checklist

**BR-066: Maintain a Delivery Plan and track missing PIC assignments**

- Module: GATE / PMO
- Branch: `BR-066`
- Epic: [COC-2728](coc-2728.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Identify missing activity/dates and reversed dates; keep missing PIC separate from draft readiness.
- Jira references: COC-2728, COC-2730, COC-2731.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br66-delivery-validation.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br66-delivery-validation.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Implementation-first draft increment

- Editable activity/PIC/date/remarks rows with draft date validation and autosave. PIC remains optional in draft; disputed post-approval Execution gate not resolved.

## Generalized all-phase integration

- Editable activities, date checks, optional searchable active PIC and pending-PIC count. Synthetic convention: missing PIC does not block Finance completion; unresolved Execution policy and dedicated postapproval assignment queue remain open.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Post-approval PIC increment

- Missing PIC remains optional during draft submission; assigned team can complete pending activity ownership after EXCO approval. Server and browser validate active staff, record the assignment against the locked package and block Finance completion while owners are missing. Development convention resolves the contradictory PIC requirement without modifying the approved snapshot. Tests not executed.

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

- [ ] **[COC-2728](coc-2728.md) — BR-066: Maintain a Delivery Plan and track missing PIC assignments** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-010: Maintain a Delivery Plan and track missing PIC assignments meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2728](coc-2728.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2730](coc-2730.md) — Activity validation and post-approval PIC follow-up** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify each defect independently, autosave, add/delete, post-approval PIC maintenance and preservation of the approved snapshot.
    - Acceptance criteria / evidence: see [COC-2730](coc-2730.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2731](coc-2731.md) — Complete PIC names without editing the approved package** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Follow-up behavior is tested independently of the disputed Execution gate; acceptance of that gate requires a documented decision.
    - Acceptance criteria / evidence: see [COC-2731](coc-2731.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2732](coc-2732.md) — Settle the PIC gate before Finance completion** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Retain the contradiction, rationale and authorized decision with the applicable rule revision; no unconditional execution test is accepted while unresolved.
      - Acceptance criteria / evidence: see [COC-2732](coc-2732.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2733](coc-2733.md) — UI/UX Design — Complete PIC names without editing the approved package** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — Complete PIC names without editing the approved package meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2733](coc-2733.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2734](coc-2734.md) — Development — Complete PIC names without editing the approved package** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Complete PIC names without editing the approved package meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2734](coc-2734.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2735](coc-2735.md) — QA Verification — Complete PIC names without editing the approved package** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Complete PIC names without editing the approved package meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2735](coc-2735.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2736](coc-2736.md) — User Acceptance Testing — Complete PIC names without editing the approved package** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Complete PIC names without editing the approved package meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2736](coc-2736.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
