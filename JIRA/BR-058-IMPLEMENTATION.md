# BR-058 — Implementation checklist

**BR-058: Navigate permitted projects and actionable work**

- Module: GATE / PMO
- Branch: `BR-058`
- Epic: [COC-2655](coc-2655.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Select up to three recent authorized project IDs, without duplicates; input ordered most recent first.
- Jira references: COC-2655, COC-2657, COC-2658.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br58-recent-projects.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br58-recent-projects.spec.ts).
- 3 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Development update — functional SQLite project navigation

- BR-058 / COC-2658, COC-2660: My Projects lists persisted synthetic projects, searches title/ID within the latest 100, and opens actual submitted read-only data via authenticated APIs. Existing AIA Qi shell/components retained; trace labels and API headers enabled.
- BR-059 submission form and server storage are included. Recent-access/favorites, full sidebar tree, production role matrix, assignments, Strategy Plan master data, draft autosave and complete QA/UAT remain pending.
- Local runtime HTTP tests and validation cases added; hosted results pending. All completion boxes remain unchanged.

## Implementation-first increment

- COC-2657 / COC-2658 / COC-2660: per-device synthetic navigation preferences, up to three recent permitted projects, favorites, collapse, search, and a queue for currently implemented lead/team assignments. Counts limited to existing 100-project list. Full role matrix and future workflow task types remain pending. No QA/UAT claimed.

## Generalized all-phase integration

- Search, recent projects, favorites, collapse, assigned-work queue and synthetic staff navigation. Governance actions appear in the available work queue; future change/closure work, complete enterprise sidebar and resource library remain outside this integrated slice.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Navigation increment

- Dedicated favorites filter and authorized PMO Administration entry; current project and historical stage references remain accessible. Administration renders synthetic routing, strategy, centres and role configuration with FX management. Tests deferred.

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

- [ ] **[COC-2655](coc-2655.md) — BR-058: Navigate permitted projects and actionable work** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-002: Navigate permitted projects and actionable work meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2655](coc-2655.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2657](coc-2657.md) — Role-aware sidebar, search and work queue** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Role fixtures demonstrate combined menus, permitted search results, queue counts and keyboard access.
    - Acceptance criteria / evidence: see [COC-2657](coc-2657.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2658](coc-2658.md) — Find a project and keep its context visible** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify expansion, collapse, selection, search and retained sidebar state during navigation where technically feasible.
    - Acceptance criteria / evidence: see [COC-2658](coc-2658.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2659](coc-2659.md) — Verify collapsed, keyboard and reduced-width navigation** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record keyboard and viewport results, including the selected project and page after navigation.
      - Acceptance criteria / evidence: see [COC-2659](coc-2659.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2660](coc-2660.md) — Development — Find a project and keep its context visible** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Find a project and keep its context visible meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2660](coc-2660.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2661](coc-2661.md) — QA Verification — Find a project and keep its context visible** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Find a project and keep its context visible meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2661](coc-2661.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2662](coc-2662.md) — User Acceptance Testing — Find a project and keep its context visible** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Find a project and keep its context visible meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2662](coc-2662.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
