# BR-069 — Implementation checklist

**BR-069: Return packages for controlled amendment and resubmission**

- Module: GATE / PMO
- Branch: `BR-069`
- Epic: [COC-2757](coc-2757.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Require a return reason and preserve target approver and prior version identity; no mutation of locked submission.
- Jira references: COC-2757, COC-2759, COC-2804, COC-2805.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br69-return-amendment.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br69-return-amendment.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- Return reason and selected returned sections, backend/UI edit restriction, revised locked versions, original EXCO sponsor retained and EA source version displayed. Proposed retained-EA convention is not business-approved.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 7 |
| Jira: Open | 7 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 7 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2757](coc-2757.md) — BR-069: Return packages for controlled amendment and resubmission** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-013: Return packages for controlled amendment and resubmission meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2757](coc-2757.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2759](coc-2759.md) — Returned sections and targeted re-review** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Exercise a return by EA and by EXCO; compare recipients, editable scope, old/new versions and subsequent approver.
    - Acceptance criteria / evidence: see [COC-2759](coc-2759.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2804](coc-2804.md) — Resubmit corrections with accurate approval history** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify the version chain and previous/revised values. Subsequent version numbering is TBD. Resolve how retained approval is presented alongside the same-version rule before accepting the amended EXCO email.
    - Acceptance criteria / evidence: see [COC-2804](coc-2804.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2805](coc-2805.md) — Specify retained approval on an amended sponsor package** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record disposition against §§20, 25 and 28 and link the accepted wording to the version scenario.
      - Acceptance criteria / evidence: see [COC-2805](coc-2805.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2806](coc-2806.md) — Development — Resubmit corrections with accurate approval history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Resubmit corrections with accurate approval history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2806](coc-2806.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2807](coc-2807.md) — QA Verification — Resubmit corrections with accurate approval history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Resubmit corrections with accurate approval history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2807](coc-2807.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2808](coc-2808.md) — User Acceptance Testing — Resubmit corrections with accurate approval history** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Resubmit corrections with accurate approval history meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2808](coc-2808.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
