# BR-051 — Implementation checklist

**BR-051: Upload reporting files and later generate charts from their data**

- Module: Tech Control Tower
- Branch: `BR-051`
- Epic: [COC-2585](coc-2585.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Gate uploads on permission and configured Excel/CSV extensions; never infer chart readiness.
- Jira references: COC-2585, COC-2588, COC-2589.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br51-upload-format.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br51-upload-format.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; the same cases are committed as Vitest tests, but repository-native Vitest, TypeScript compilation, lint, integration, QA/UAT and the 99% coverage gate were not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes; integration and remaining acceptance criteria are pending. No Jira completion checkbox changed. WIP push explicitly requested; full-suite push gate unsatisfied. No PR.

## WIP integration increment

- COC-2588/2589/2590: original-file intake for UTF-8 CSV, XLS and XLSX with a 512 KiB limit, file-signature checks and context-specific SQLite receipts. Intake is not accepted KPI data; decoding/chart mapping to follow. Formal verification deferred.

## WIP XLSX template conversion

- COC-2594/2595: limited browser-side XLSX conversion for one standard worksheet, two columns, static values only; server validates converted rows and persists explicit synthetic provenance. Legacy XLS is retained as original-file receipt only. Cumulative branch includes the corrected reporting-panel markup and all intervening TCT commits. No production chart mapping approved; formal verification deferred.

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

- [ ] **[COC-2585](coc-2585.md) — BR-051: Upload reporting files and later generate charts from their data** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-bb272b52-9831-4511-8133-db367dab73ca/R-002: Upload reporting files and later generate charts from their data meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2585](coc-2585.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2587](coc-2587.md) — File input and file-driven charts in 1/5** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Upload evidence covers both formats. Chart evidence separately compares file values with plotted values using a documented mapping.
    - Acceptance criteria / evidence: see [COC-2587](coc-2587.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2588](coc-2588.md) — Supply an Excel or CSV reporting file** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A test records the input format and upload outcome for one Excel example and one CSV example.
    - Acceptance criteria / evidence: see [COC-2588](coc-2588.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2589](coc-2589.md) — Support both upload formats in 1/5** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Upload checks identify the selected and received file for both examples.
      - Acceptance criteria / evidence: see [COC-2589](coc-2589.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2590](coc-2590.md) — Development — Supply an Excel or CSV reporting file** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Supply an Excel or CSV reporting file meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2590](coc-2590.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2591](coc-2591.md) — QA Verification — Supply an Excel or CSV reporting file** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Supply an Excel or CSV reporting file meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2591](coc-2591.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2592](coc-2592.md) — User Acceptance Testing — Supply an Excel or CSV reporting file** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Supply an Excel or CSV reporting file meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2592](coc-2592.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2593](coc-2593.md) — See uploaded values as a graph or bar chart** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Chart comparisons cover both formats. The story remains pending if the mapping needed to verify the plots is TBD.
    - Acceptance criteria / evidence: see [COC-2593](coc-2593.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2594](coc-2594.md) — Read uploaded data and render the mapped series** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Reproducible examples link each expected plotted series to its source cells or CSV fields.
      - Acceptance criteria / evidence: see [COC-2594](coc-2594.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2595](coc-2595.md) — Development — See uploaded values as a graph or bar chart** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — See uploaded values as a graph or bar chart meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2595](coc-2595.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2596](coc-2596.md) — QA Verification — See uploaded values as a graph or bar chart** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — See uploaded values as a graph or bar chart meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2596](coc-2596.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2597](coc-2597.md) — User Acceptance Testing — See uploaded values as a graph or bar chart** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — See uploaded values as a graph or bar chart meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2597](coc-2597.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
