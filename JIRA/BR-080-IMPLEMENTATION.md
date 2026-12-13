# BR-080 — Implementation checklist

**BR-080: Accessible and restricted narrative editing**

- Module: Tech Control Tower
- Branch: `BR-080`
- Epic: [COC-2875](coc-2875.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Permit validated narrative saves only for authorized users and the five specified formatting categories; cancel has no write effect.
- Jira references: COC-2875, COC-2877, COC-2878, COC-2879.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br80-narrative-policy.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br80-narrative-policy.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2879/2881: shared restricted block-level narrative editor, safe React rendering, plain-text compatibility and server/browser validation. Selection-level rich text is not implemented. Formal verification deferred.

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

- [ ] **[COC-2875](coc-2875.md) — BR-080: Accessible and restricted narrative editing** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-007: Accessible and restricted narrative editing meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2875](coc-2875.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2877](coc-2877.md) — Qi-compliant narrative edit interaction** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Approved editing pattern identified.
      - Formatting allowlist and validation verified.
      - Keyboard, focus, save and cancel evidence linked.
    - Acceptance criteria / evidence: see [COC-2877](coc-2877.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2878](coc-2878.md) — Edit narrative content using approved controls** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - All five supported formatting options tested.
      - Unsupported pasted/submitted formatting cannot persist.
      - Validation, cancellation and authorization cases verified.
    - Acceptance criteria / evidence: see [COC-2878](coc-2878.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2879](coc-2879.md) — Implement the restricted narrative editor** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Editor behaviour and service validation tests linked.
        - Keyboard and focus checks recorded.
        - Fixed headers/areas remain unchanged.
      - Acceptance criteria / evidence: see [COC-2879](coc-2879.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2880](coc-2880.md) — UI/UX Design — Edit narrative content using approved controls** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - UI/UX Design — Edit narrative content using approved controls meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2880](coc-2880.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2881](coc-2881.md) — Development — Edit narrative content using approved controls** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Edit narrative content using approved controls meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2881](coc-2881.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2882](coc-2882.md) — QA Verification — Edit narrative content using approved controls** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Edit narrative content using approved controls meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2882](coc-2882.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2883](coc-2883.md) — User Acceptance Testing — Edit narrative content using approved controls** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Edit narrative content using approved controls meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2883](coc-2883.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
