# BR-078 — Implementation checklist

**BR-078: Authoritative KPI data and accessible RAG presentation**

- Module: Tech Control Tower
- Branch: `BR-078`
- Epic: [COC-2851](coc-2851.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Validate explicit KPI provenance and preserve a non-colour RAG label; do not substitute an unknown source.
- Jira references: COC-2851, COC-2853, COC-2854, COC-2855.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br78-kpi-provenance.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br78-kpi-provenance.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2855/2856/2857: synthetic published-domain metric previews, explicit formula and source revision, period/function scope and missing-source handling. Authoritative enterprise values, definitions and RAG approvals remain unavailable. Verification deferred.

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

- [ ] **[COC-2851](coc-2851.md) — BR-078: Authoritative KPI data and accessible RAG presentation** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-005: Authoritative KPI data and accessible RAG presentation meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2851](coc-2851.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2853](coc-2853.md) — Traceable KPI values and status** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - KPI source register established.
      - Expense Ratio source verified.
      - Manual indicators and non-colour RAG cues tested.
      - Missing dependencies retained as readiness failures.
    - Acceptance criteria / evidence: see [COC-2853](coc-2853.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2854](coc-2854.md) — Understand the source and status of each KPI** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Expected values and RAG outcomes checked against approved rules.
      - Threshold traceability verified.
      - Missing-source and missing-threshold cases cannot be mistaken for verified reporting.
    - Acceptance criteria / evidence: see [COC-2854](coc-2854.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2855](coc-2855.md) — Map KPI sources and calculation definitions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Source mappings and representative reconciliations linked.
        - Expense Ratio binding verified.
        - Unknown owners, frequencies and rules remain explicit.
      - Acceptance criteria / evidence: see [COC-2855](coc-2855.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2856](coc-2856.md) — Render manual indicators and version-traceable RAG** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - RAG and manual-indicator tests linked.
        - Non-colour interpretation checked.
        - Threshold version/effective-date lookup verified.
      - Acceptance criteria / evidence: see [COC-2856](coc-2856.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2857](coc-2857.md) — Development — Understand the source and status of each KPI** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Understand the source and status of each KPI meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2857](coc-2857.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2858](coc-2858.md) — QA Verification — Understand the source and status of each KPI** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Understand the source and status of each KPI meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2858](coc-2858.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2859](coc-2859.md) — User Acceptance Testing — Understand the source and status of each KPI** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Understand the source and status of each KPI meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2859](coc-2859.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
