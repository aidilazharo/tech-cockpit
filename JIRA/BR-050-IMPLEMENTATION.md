# BR-050 — Implementation checklist

**BR-050: Edit Tech-to-Enterprise commentary without changing fixed layouts**

- Module: Tech Control Tower
- Branch: `BR-050`
- Epic: [COC-2577](coc-2577.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Update only the selected permitted commentary section; preserve fixed layout by keeping commentary separate.
- Jira references: COC-2577, COC-2580, COC-2581.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br50-commentary.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br50-commentary.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; the same cases are committed as Vitest tests, but repository-native Vitest, TypeScript compilation, lint, integration, QA/UAT and the 99% coverage gate were not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes; integration and remaining acceptance criteria are pending. No Jira completion checkbox changed. WIP push explicitly requested; full-suite push gate unsatisfied. No PR.

## Development update — synthetic SQLite reporting slice

- BR-050 / COC-2579, COC-2580, COC-2582: editable plain-text commentary for fixed cards in sections 1/5, 3/5 and 4/5; per-context persisted revision, stale-write rejection and atomic audit.
- Source: uploaded TCT BR Flow pages 1–6; existing AIA Qi components retained. No invented business KPI values. Synthetic administrator only; full production/domain permissions, publication, official configuration, acceptance and QA/UAT remain pending.
- Backend: `NestJS_Backend/src/modules/tct/tct-commentary*.ts`; frontend: `ReactTS_Frontend/src/features/tct/TctReportingPage.tsx`. Hosted verification pending; no completion checkbox changed.

## WIP integration increment

- COC-2581/2582: enforce complete input validation at the service boundary, account-scoped query caching, and prevent concurrent dialog edits. Existing synthetic session-only access and revision checks retained; formal verification deferred.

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

- [ ] **[COC-2577](coc-2577.md) — BR-050: Edit Tech-to-Enterprise commentary without changing fixed layouts** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-bb272b52-9831-4511-8133-db367dab73ca/R-001: Edit Tech-to-Enterprise commentary without changing fixed layouts meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2577](coc-2577.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2579](coc-2579.md) — Section-specific commentary editing** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Before-and-after comparisons cover all three sections and distinguish permitted edits from denied attempts.
    - Acceptance criteria / evidence: see [COC-2579](coc-2579.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2580](coc-2580.md) — Update commentary through the section's Edit icon** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Evidence shows the Edit icon, resulting text, unchanged fixed structure and denied edit outcome for each section.
    - Acceptance criteria / evidence: see [COC-2580](coc-2580.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2581](coc-2581.md) — Implement permission-checked commentary edits** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Section-level tests compare text and layout before and after each permitted and denied change.
      - Acceptance criteria / evidence: see [COC-2581](coc-2581.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2582](coc-2582.md) — Development — Update commentary through the section's Edit icon** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Update commentary through the section's Edit icon meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2582](coc-2582.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2583](coc-2583.md) — QA Verification — Update commentary through the section's Edit icon** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Update commentary through the section's Edit icon meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2583](coc-2583.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2584](coc-2584.md) — User Acceptance Testing — Update commentary through the section's Edit icon** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Update commentary through the section's Edit icon meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2584](coc-2584.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
