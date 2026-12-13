# BR-084 — Implementation checklist

**BR-084: Future AI summaries with source links and retained review**

- Module: Tech Control Tower
- Branch: `BR-084`
- Epic: [COC-2923](coc-2923.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Deferred — future integration; verify source-defined prerequisites before implementation.


## Development update — 2026-12-13

- Initial domain slice: Guard publication of machine-generated content using verified source references, authorized review and matching approved version; no generation or publication performed.
- Jira references: COC-2923, COC-2925, COC-2926, COC-2927, COC-2928.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br84-ai-publication.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br84-ai-publication.spec.ts).
- 7 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2927/2928/2929: synthetic machine draft source metadata, exact-version review, explicit confirmation and simulated publication with source validation. Existing production permissions and live AI readiness remain disabled. Snapshot history preserves prior drafts; no approved commentary overwritten. Formal verification deferred.

## Publication evidence and retrieval increment

- COC-2928/2929: retain separate immutable review and publication records, exact source-linked summary version, monotonic section version counters across source refresh, and authorized context-scoped retrieval of prior workflow revisions in both SQLite runtimes. No actual enterprise sign-off asserted. Formal verification deferred.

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

- [ ] **[COC-2923](coc-2923.md) — BR-084: Future AI summaries with source links and retained review** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-011: Future AI summaries with source links and retained review meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2923](coc-2923.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2925](coc-2925.md) — Source-linked and review-controlled AI content** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - PMO source linkage and machine-origin identification verified.
      - Review/publication authority resolved.
      - Approved-version retention and missing-evidence negative tests linked.
    - Acceptance criteria / evidence: see [COC-2925](coc-2925.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2926](coc-2926.md) — Review a PMO-based machine-generated summary before publication** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Generation-to-source trace verified.
      - Missing-source and missing-review publication attempts tested.
      - Retained approved version matches the recorded review decision.
    - Acceptance criteria / evidence: see [COC-2926](coc-2926.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2927](coc-2927.md) — Generate PMO-linked summary drafts** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Source-reference and origin metadata tests linked.
        - Unavailable-source behaviour documented.
        - No fabricated review or approval evidence produced.
      - Acceptance criteria / evidence: see [COC-2927](coc-2927.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2928](coc-2928.md) — Enforce AI content publication evidence and version retention** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Authorized and denied publication paths tested.
        - Machine-origin indication and source links retained.
        - Approved-version/review retrieval verified without assuming actual sign-off.
      - Acceptance criteria / evidence: see [COC-2928](coc-2928.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2929](coc-2929.md) — Development — Review a PMO-based machine-generated summary before publication** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Review a PMO-based machine-generated summary before publication meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2929](coc-2929.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2930](coc-2930.md) — QA Verification — Review a PMO-based machine-generated summary before publication** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Review a PMO-based machine-generated summary before publication meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2930](coc-2930.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2931](coc-2931.md) — User Acceptance Testing — Review a PMO-based machine-generated summary before publication** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Review a PMO-based machine-generated summary before publication meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2931](coc-2931.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
