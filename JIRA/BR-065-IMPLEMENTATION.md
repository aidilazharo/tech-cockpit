# BR-065 — Implementation checklist

**BR-065: Declare project benefits or justify their absence**

- Module: GATE / PMO
- Branch: `BR-065`
- Epic: [COC-2721](coc-2721.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Validate benefit declaration and require explicit confirmation before discarding existing summaries.
- Jira references: COC-2721, COC-2723, COC-2724.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br65-benefit-readiness.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br65-benefit-readiness.spec.ts).
- 6 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Implementation-first draft increment

- Benefits declaration, multiple editable/deletable KPI summaries, No justification and explicit discard confirmation implemented with revision-controlled persistence. Supporting documents and final verification remain pending.

## Generalized all-phase integration

- Benefits Yes/No, justification, multiple KPI rows and removal confirmation; stored in revision-controlled drafts and immutable packages. Supporting evidence files and business acceptance remain pending.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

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

- [ ] **[COC-2721](coc-2721.md) — BR-065: Declare project benefits or justify their absence** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-009: Declare project benefits or justify their absence meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2721](coc-2721.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2723](coc-2723.md) — Conditional benefit capture** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify multiple records across all three KPI types, deletion of the last record and optional-document behavior.
    - Acceptance criteria / evidence: see [COC-2723](coc-2723.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2724](coc-2724.md) — Change a benefit declaration without silently losing draft records** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify both declarations against section readiness, the destructive-change warning and the continuation destination.
    - Acceptance criteria / evidence: see [COC-2724](coc-2724.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2725](coc-2725.md) — Development — Change a benefit declaration without silently losing draft records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Change a benefit declaration without silently losing draft records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2725](coc-2725.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2726](coc-2726.md) — QA Verification — Change a benefit declaration without silently losing draft records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Change a benefit declaration without silently losing draft records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2726](coc-2726.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2727](coc-2727.md) — User Acceptance Testing — Change a benefit declaration without silently losing draft records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Change a benefit declaration without silently losing draft records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2727](coc-2727.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
