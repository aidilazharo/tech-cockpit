# BR-079 — Implementation checklist

**BR-079: Controlled Technology Driver RAG thresholds and restatements**

- Module: Tech Control Tower
- Branch: `BR-079`
- Epic: [COC-2860](coc-2860.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Keep original threshold version for published reporting unless a separately authorized, unlocked restatement has approval evidence.
- Jira references: COC-2860, COC-2869, COC-2870, COC-2871.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br79-threshold-version.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br79-threshold-version.spec.ts).
- 6 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2864/2865/2866/2870/2872: provisional configurable synthetic threshold boundaries, effective-month selection, immutable versions, non-colour RAG labels and reference evidence. Configuration is scoped to the selected reporting context, not a production threshold master. Verification deferred.

## Historical RAG binding increment

- COC-2870/2872: bind synthetic KPI RAG and exact threshold reference at domain publication, persist the binding with the immutable report version, keep it unchanged on lock or threshold maintenance, and require explicit synthetic governance restatement on a Published (not Locked) report. Earlier bindings remain in history; old/unbound reports display Not bound. Formal verification and production threshold master remain outstanding.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 14 |
| Jira: Open | 14 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 14 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2860](coc-2860.md) — BR-079: Controlled Technology Driver RAG thresholds and restatements** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-006: Controlled Technology Driver RAG thresholds and restatements meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2860](coc-2860.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2862](coc-2862.md) — Versioned threshold configuration and historical protection** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Threshold schema and boundary semantics verified.
      - Unauthorized, incomplete and invalid configurations tested.
      - Historical reporting and approved-restatement paths evidenced.
    - Acceptance criteria / evidence: see [COC-2862](coc-2862.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2863](coc-2863.md) — Maintain complete and valid Technology Driver thresholds** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Required-field and permission checks verified.
      - Approved exact-boundary expectations documented.
      - Different driver configurations tested without cross-application.
    - Acceptance criteria / evidence: see [COC-2863](coc-2863.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2864](coc-2864.md) — Specify threshold boundaries and approval evidence** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Decision table and source references available.
        - Unresolved policy recorded for authorized decision.
        - No missing control removed to obtain validation.
      - Acceptance criteria / evidence: see [COC-2864](coc-2864.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2865](coc-2865.md) — Implement authorized threshold version maintenance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Field, range and authorization tests linked.
        - Driver/version isolation verified.
        - Prior versions remain traceable.
      - Acceptance criteria / evidence: see [COC-2865](coc-2865.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2866](coc-2866.md) — Development — Maintain complete and valid Technology Driver thresholds** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Maintain complete and valid Technology Driver thresholds meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2866](coc-2866.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2867](coc-2867.md) — QA Verification — Maintain complete and valid Technology Driver thresholds** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Maintain complete and valid Technology Driver thresholds meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2867](coc-2867.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2868](coc-2868.md) — User Acceptance Testing — Maintain complete and valid Technology Driver thresholds** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Maintain complete and valid Technology Driver thresholds meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2868](coc-2868.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2869](coc-2869.md) — Preserve published RAG unless restatement is authorized** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Historical-version comparison evidenced.
      - Missing/unauthorized restatement approval tested.
      - Approved restatement and applicable lock controls verified.
    - Acceptance criteria / evidence: see [COC-2869](coc-2869.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2870](coc-2870.md) — Bind published reporting to its threshold version** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Historical retrieval tests linked.
        - Restatement approval/version references retained.
        - Domain-lock bypass is not introduced.
      - Acceptance criteria / evidence: see [COC-2870](coc-2870.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2871](coc-2871.md) — Verify threshold boundaries and historical protection** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Boundary and negative-case evidence linked.
        - Historical and restatement comparisons recorded.
        - Unavailable approved values or authorities reported as readiness failures.
      - Acceptance criteria / evidence: see [COC-2871](coc-2871.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2872](coc-2872.md) — Development — Preserve published RAG unless restatement is authorized** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Preserve published RAG unless restatement is authorized meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2872](coc-2872.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2873](coc-2873.md) — QA Verification — Preserve published RAG unless restatement is authorized** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Preserve published RAG unless restatement is authorized meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2873](coc-2873.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2874](coc-2874.md) — User Acceptance Testing — Preserve published RAG unless restatement is authorized** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Preserve published RAG unless restatement is authorized meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2874](coc-2874.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
