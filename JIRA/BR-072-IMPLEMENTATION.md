# BR-072 — Implementation checklist

**BR-072: Enforce project visibility, action authority and field ownership**

- Module: GATE / PMO
- Branch: `BR-072`
- Epic: [COC-2784](coc-2784.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Combine independent verified scoped action grants; deny inactive staff and unmatched action/scope.
- Jira references: COC-2784, COC-2787, COC-2791, COC-2792.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br72-action-grants.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br72-action-grants.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- Active internal synthetic session enforcement, participant scopes, configured distinct governance actors, assigned action permissions, returned field restrictions and separate read-only project history. Explicit development simulator, not production RBAC. Full portfolio/enterprise administrative scopes, delegation and production access matrix remain outstanding.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Extended synthetic read scopes

- Configured PMO users/admins and executive viewers read all projects; explicit portfolio grants read only matching portfolio; architecture read scope follows discovery; Finance read scope includes EXCO-approved projects. Independent decision authority remains unchanged. Approved package snapshots available read-only. PMO administration entry displays authorized configuration and FX administration. Master/role editing and time-limited support delegation still require approved configuration. Tests deferred.

## Persistent synthetic master administration

- Authorized PMO admin may edit validated portfolio routing, Strategy Plan entries and active/closed Cost Centres using a revision-controlled bulk editor. API and browser store changes prospectively, reject inactive routing staff and duplicate identities, and audit updates. Approval actor configuration stays read-only to avoid decision reassignment. Tests deferred.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 11 |
| Jira: Open | 11 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 11 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2784](coc-2784.md) — BR-072: Enforce project visibility, action authority and field ownership** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-016: Enforce project visibility, action authority and field ownership meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2784](coc-2784.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2786](coc-2786.md) — Enterprise, portfolio and project access matrix** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - A role-by-record matrix distinguishes read, edit, decide, download and administer; verify both in-scope and out-of-scope examples.
    - Acceptance criteria / evidence: see [COC-2786](coc-2786.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2787](coc-2787.md) — Limit participants and approvers to their assigned authority** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify assigned, unassigned, outdated, returned and completed records, an Initiator-specific return, and loss of team access with and without a second role.
    - Acceptance criteria / evidence: see [COC-2787](coc-2787.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2788](coc-2788.md) — Development — Limit participants and approvers to their assigned authority** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Limit participants and approvers to their assigned authority meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2788](coc-2788.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2789](coc-2789.md) — QA Verification — Limit participants and approvers to their assigned authority** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Limit participants and approvers to their assigned authority meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2789](coc-2789.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2790](coc-2790.md) — User Acceptance Testing — Limit participants and approvers to their assigned authority** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Limit participants and approvers to their assigned authority meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2790](coc-2790.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2791](coc-2791.md) — Separate Finance, Architecture and technical support access** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Permission scenarios distinguish enterprise Finance visibility, project-specific Architecture visibility and technical-only administration.
    - Acceptance criteria / evidence: see [COC-2791](coc-2791.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2792](coc-2792.md) — Verify field ownership independently of navigation** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record allow/deny evidence by field, stage and record, including inactive accounts, direct URLs, revoked membership and attempted administrative decision overwrite.
      - Acceptance criteria / evidence: see [COC-2792](coc-2792.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2793](coc-2793.md) — Development — Separate Finance, Architecture and technical support access** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Separate Finance, Architecture and technical support access meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2793](coc-2793.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2794](coc-2794.md) — QA Verification — Separate Finance, Architecture and technical support access** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Separate Finance, Architecture and technical support access meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2794](coc-2794.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2795](coc-2795.md) — User Acceptance Testing — Separate Finance, Architecture and technical support access** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Separate Finance, Architecture and technical support access meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2795](coc-2795.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
