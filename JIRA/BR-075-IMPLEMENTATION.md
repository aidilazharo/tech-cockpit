# BR-075 — Implementation checklist

**BR-075: Role-restricted controls and domain-scoped access**

- Module: Tech Control Tower
- Branch: `BR-075`
- Epic: [COC-2819](coc-2819.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Guard reporting actions using verified permission and scope; ExCo Viewer is read-only and cannot read drafts.
- Jira references: COC-2819, COC-2821, COC-2822.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br75-reporting-access.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br75-reporting-access.spec.ts).
- 7 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Dashboard role and published-only projection increment

- COC-2823/2824/2825/2826: server-derived synthetic dashboard editor and ExCo roles, separate draft and published projections, role-restricted upload/manual/narrative and administrator-only governance actions. ExCo never receives draft commentary, raw uploads or workflow history. Browser fixture remains admin-only. No production permissions granted; formal verification deferred.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 9 |
| Jira: Open | 9 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 9 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2819](coc-2819.md) — BR-075: Role-restricted controls and domain-scoped access** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-002: Role-restricted controls and domain-scoped access meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2819](coc-2819.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2821](coc-2821.md) — Interface and service authorization** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Source-linked permission matrix established.
      - Positive and negative role/domain cases evidenced.
      - ExCo read-only and direct-service denial verified.
    - Acceptance criteria / evidence: see [COC-2821](coc-2821.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2822](coc-2822.md) — Access only permitted reporting functions and domain records** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Role/action/domain test matrix covered.
      - Denied requests leave stored data unchanged.
      - Missing permission mappings are not interpreted as authorization.
    - Acceptance criteria / evidence: see [COC-2822](coc-2822.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2823](coc-2823.md) — Specify the source-linked permission matrix** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Source references and permission gaps recorded.
        - Verified ownership preserved.
        - Unresolved mappings identified as implementation-readiness gaps.
      - Acceptance criteria / evidence: see [COC-2823](coc-2823.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2824](coc-2824.md) — Enforce permissions in controls and services** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Authorized and denied service tests linked.
        - ExCo control-visibility checks linked.
        - Domain isolation verified independently of interface hiding.
      - Acceptance criteria / evidence: see [COC-2824](coc-2824.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2825](coc-2825.md) — UI/UX Design — Access only permitted reporting functions and domain records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - UI/UX Design — Access only permitted reporting functions and domain records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2825](coc-2825.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2826](coc-2826.md) — Development — Access only permitted reporting functions and domain records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Access only permitted reporting functions and domain records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2826](coc-2826.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2827](coc-2827.md) — QA Verification — Access only permitted reporting functions and domain records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Access only permitted reporting functions and domain records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2827](coc-2827.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2828](coc-2828.md) — User Acceptance Testing — Access only permitted reporting functions and domain records** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Access only permitted reporting functions and domain records meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2828](coc-2828.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
