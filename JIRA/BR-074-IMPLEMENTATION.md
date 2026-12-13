# BR-074 — Implementation checklist

**BR-074: AIA Qi-compliant TCT interfaces and fixed layouts**

- Module: Tech Control Tower
- Branch: `BR-074`
- Epic: [COC-2809](coc-2809.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Validate fixed section structures without introducing new designs or guessing header labels.
- Jira references: COC-2809, COC-2811, COC-2812, COC-2813.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br74-fixed-layout.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br74-fixed-layout.spec.ts).
- 6 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Development update — synthetic SQLite reporting slice

- BR-074 / COC-2809: fixed four/five/four/four card headings/areas implemented from the supplied PDF. Full visual review, KPI chart rendering and Domains View remain outstanding.
- Source: uploaded TCT BR Flow pages 1–6; existing AIA Qi components retained. No invented business KPI values. Synthetic administrator only; full production/domain permissions, publication, official configuration, acceptance and QA/UAT remain pending.
- Backend: `NestJS_Backend/src/modules/tct/tct-commentary*.ts`; frontend: `ReactTS_Frontend/src/features/tct/TctReportingPage.tsx`. Hosted verification pending; no completion checkbox changed.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 9 |
| Jira: Open | 7 |
| Jira: In Progress | 2 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 9 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2809](coc-2809.md) — BR-074: AIA Qi-compliant TCT interfaces and fixed layouts** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-001: AIA Qi-compliant TCT interfaces and fixed layouts meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2809](coc-2809.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2811](coc-2811.md) — Qi-governed layouts and interactions** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Component/state/token mapping recorded.
      - Fixed-layout labels resolved from canonical evidence.
      - Deviation records complete where applicable.
      - Accessibility, responsive behaviour and implementation-review evidence linked.
    - Acceptance criteria / evidence: see [COC-2811](coc-2811.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2812](coc-2812.md) — View consistent TCT screens without changing fixed structures** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Screen comparisons cover the four specified structures and Domains interfaces.
      - Relevant interaction and accessibility states verified.
      - Unresolved design decisions remain explicit readiness gaps.
    - Acceptance criteria / evidence: see [COC-2812](coc-2812.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2813](coc-2813.md) — Map TCT layouts and interaction states to Qi** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - Traceable design hand-off available.
        - Fixed labels and unresolved decisions recorded.
        - Required deviation evidence verified rather than assumed.
      - Acceptance criteria / evidence: see [COC-2813](coc-2813.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2814](coc-2814.md) — Implement and review Qi-aligned fixed layouts** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Layout and interaction checks linked.
        - Implementation reviewed against the approved design before release.
        - Applicable Qi usage documented for testing and operation.
      - Acceptance criteria / evidence: see [COC-2814](coc-2814.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2815](coc-2815.md) — UI/UX Design — View consistent TCT screens without changing fixed structures** (Sub-task; Jira: In Progress)
      - Completion evidence (source DoD):
        - UI/UX Design — View consistent TCT screens without changing fixed structures meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2815](coc-2815.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2816](coc-2816.md) — Development — View consistent TCT screens without changing fixed structures** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — View consistent TCT screens without changing fixed structures meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2816](coc-2816.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2817](coc-2817.md) — QA Verification — View consistent TCT screens without changing fixed structures** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — View consistent TCT screens without changing fixed structures meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2817](coc-2817.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2818](coc-2818.md) — User Acceptance Testing — View consistent TCT screens without changing fixed structures** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — View consistent TCT screens without changing fixed structures meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2818](coc-2818.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
