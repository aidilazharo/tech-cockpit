# BR-060 — Implementation checklist

**BR-060: Route portfolio leadership and complete project-team assignment**

- Module: GATE / PMO
- Branch: `BR-060`
- Epic: [COC-2672](coc-2672.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Require active lead and two active required roles; hold disputed replacement-lead segregation pending BA decision.
- Jira references: COC-2672, COC-2676, COC-2680.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br60-team-assignment.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br60-team-assignment.spec.ts).
- 5 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Development update — persisted self-lead and team assignment

- Synthetic SQLite: confirm the proposed Technology initiator, assign both required active synthetic staff roles using the existing BR-060 policy, and record both changes atomically with audit entries. Stage progression is conditional and duplicate actions rejected. UI and API trace links added for COC-2675, COC-2677, COC-2680 and COC-2681.
- Replacement lead, real staff mapping, nine portfolio routes and notifications remain blocked. No approval or completion checkbox changed. Hosted integration verification pending for this commit.

## Implementation-first increment — replacement leadership

- COC-2675 / COC-2677: synthetic server-side replacement candidate search and transactional assignment with audit record. Only the current initiator can replace the pending Technology lead; after handoff only the assigned lead may assign the team. Existing active-staff and disputed segregation policy retained.
- Synthetic participant list/read scope and session checks; real staff, live notifications, non-Technology routing and production RBAC remain pending. The browser edition returns no replacement candidates because it has no second authenticated session.
- Local UI supports selection and explicit notification limitation; separate staff session provisioning and end-to-end verification remain outstanding. Regression cases prepared, not executed; no Jira checkbox changed.

## Configured routing increment

- COC-2674: route by explicit active synthetic staff ID, display configured lead on submission, allow the assigned lead to confirm and assign team. No real staff directory or delivery provider activated. Unconfigured routes fail closed. COC-2676 remains unresolved.
- Browser edition retains single-session limitations; production access policy remains BR-072 work.

## Generalized all-phase integration

- Configured active synthetic routes and Technology exception, project-specific lead handoff, team assignment and segregation. Browser simulates assigned roles using one account. Real staff provisioning, approved portfolio mappings and email delivery remain dependencies.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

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

- [ ] **[COC-2672](coc-2672.md) — BR-060: Route portfolio leadership and complete project-team assignment** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-004: Route portfolio leadership and complete project-team assignment meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2672](coc-2672.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2674](coc-2674.md) — Configured routing and the Technology exception** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify the nine portfolio routes against §6.1, project-scoped delegation and the team-notification record.
    - Acceptance criteria / evidence: see [COC-2674](coc-2674.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2675](coc-2675.md) — Confirm or replace the proposed Technology lead** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Both leadership branches are demonstrated without granting portfolio-wide Technology access.
    - Acceptance criteria / evidence: see [COC-2675](coc-2675.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2676](coc-2676.md) — Resolve replacement-lead segregation** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Record both conflicting examples and the authorized disposition before accepting the disputed case.
      - Acceptance criteria / evidence: see [COC-2676](coc-2676.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2677](coc-2677.md) — Development — Confirm or replace the proposed Technology lead** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Confirm or replace the proposed Technology lead meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2677](coc-2677.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2678](coc-2678.md) — QA Verification — Confirm or replace the proposed Technology lead** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Confirm or replace the proposed Technology lead meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2678](coc-2678.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2679](coc-2679.md) — User Acceptance Testing — Confirm or replace the proposed Technology lead** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Confirm or replace the proposed Technology lead meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2679](coc-2679.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2680](coc-2680.md) — Submit and notify the assigned team** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Evidence covers inactive staff, a missing role, prohibited same-person assignment and notification of all three assigned roles.
    - Acceptance criteria / evidence: see [COC-2680](coc-2680.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2681](coc-2681.md) — Development — Submit and notify the assigned team** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Submit and notify the assigned team meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2681](coc-2681.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2682](coc-2682.md) — QA Verification — Submit and notify the assigned team** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Submit and notify the assigned team meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2682](coc-2682.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2683](coc-2683.md) — User Acceptance Testing — Submit and notify the assigned team** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Submit and notify the assigned team meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2683](coc-2683.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
