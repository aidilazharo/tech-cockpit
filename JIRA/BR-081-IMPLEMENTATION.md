# BR-081 — Implementation checklist

**BR-081: Domain submissions, recoverable versions and reporting locks**

- Module: Tech Control Tower
- Branch: `BR-081`
- Epic: [COC-2884](coc-2884.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Require authorized preview, explicit confirmation, reason and recoverable prior version before overwriting; reject locked records.
- Jira references: COC-2884, COC-2894, COC-2895, COC-2899.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br81-overwrite-policy.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br81-overwrite-policy.spec.ts).
- 6 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2889/2891/2895/2900: append-only monthly versions, synthetic publication, locking and reopening with matching revision, explicit confirmation, reason and synthetic approval reference. The existing synthetic administrator simulates approval only; production approval authority is not inferred. Formal verification deferred.

## Overwrite and recovery increment

- COC-2895/2896: existing-version preview, explicit confirmation and mandatory change reason for every replacement of a stored Draft; prior versions are retained. Authorized domain editors may copy an earlier retained version into a new Draft, subject to the same guard. Locked records still require synthetic governance reopening. No approved automatic lock schedule supplied. Formal verification deferred.

## Completion status

| Metric | Count |
| --- | ---: |
| Total Jira items (including epic and stories) | 20 |
| Jira: Open | 20 |
| Verified complete in this tracker | 0 |
| Pending implementation verification | 20 |
| Verified checklist progress | 0% |

Jira statuses are the export snapshot, not verified code delivery. Unchecked items mean completion has not been verified, not necessarily that work has not started. Epic and story checkboxes are roll-ups; do not treat them as additional development effort. Update the checkboxes and progress counts only when the linked acceptance criteria, definition of done and evidence are satisfied. Do not resolve TBD policy by assumption.

## Jira implementation list

- [ ] **[COC-2884](coc-2884.md) — BR-081: Domain submissions, recoverable versions and reporting locks** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-008: Domain submissions, recoverable versions and reporting locks meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2884](coc-2884.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2886](coc-2886.md) — Monthly domain reporting lifecycle** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Domain field/state/permission matrix verified.
      - Submission visibility decision recorded.
      - Version recovery and lock/reopen evidence linked.
      - Reconciliation and audit evidence are genuine and traceable.
    - Acceptance criteria / evidence: see [COC-2886](coc-2886.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2887](coc-2887.md) — Prepare and submit the selected month's domain report** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - All four domain forms mapped and tested.
      - Month selection and submission consistency verified.
      - Required metadata and comment control present.
      - Reconciliation rules and non-published visibility resolved or flagged.
    - Acceptance criteria / evidence: see [COC-2887](coc-2887.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2888](coc-2888.md) — Specify domain fields, states and unresolved decisions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Source-linked field and transition specification available.
        - Reconciliation and audit decision gaps recorded.
        - Mandatory source controls retained in every conditional option.
      - Acceptance criteria / evidence: see [COC-2888](coc-2888.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2889](coc-2889.md) — Implement month-based Draft editing and submission** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Four-domain and month-isolation tests linked.
        - Pop-up field parity verified.
        - Submission metadata and negative state/scope cases tested.
      - Acceptance criteria / evidence: see [COC-2889](coc-2889.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2890](coc-2890.md) — UI/UX Design — Prepare and submit the selected month's domain report** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - UI/UX Design — Prepare and submit the selected month's domain report meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2890](coc-2890.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2891](coc-2891.md) — Development — Prepare and submit the selected month's domain report** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Prepare and submit the selected month's domain report meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2891](coc-2891.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2892](coc-2892.md) — QA Verification — Prepare and submit the selected month's domain report** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Prepare and submit the selected month's domain report meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2892](coc-2892.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2893](coc-2893.md) — User Acceptance Testing — Prepare and submit the selected month's domain report** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Prepare and submit the selected month's domain report meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2893](coc-2893.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2894](coc-2894.md) — Review and confirm a recoverable reporting-period overwrite** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Preview metadata verified against the target version.
      - Cancel/missing-reason paths tested.
      - Previous-version recovery demonstrated without bypassing locks or permissions.
    - Acceptance criteria / evidence: see [COC-2894](coc-2894.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2895](coc-2895.md) — Implement overwrite preview and recoverable versions** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Preview accuracy and no-change negatives tested.
        - Change reason retained with the replacement.
        - Recovery evidence and applicable state checks linked.
      - Acceptance criteria / evidence: see [COC-2895](coc-2895.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2896](coc-2896.md) — Development — Review and confirm a recoverable reporting-period overwrite** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Review and confirm a recoverable reporting-period overwrite meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2896](coc-2896.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2897](coc-2897.md) — QA Verification — Review and confirm a recoverable reporting-period overwrite** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Review and confirm a recoverable reporting-period overwrite meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2897](coc-2897.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2898](coc-2898.md) — User Acceptance Testing — Review and confirm a recoverable reporting-period overwrite** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Review and confirm a recoverable reporting-period overwrite meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2898](coc-2898.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2899](coc-2899.md) — Lock published data and reopen only with authorized approval** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Approved dates, time semantics and authorities configured.
      - Normal status progression and post-lock denial verified.
      - Approved/denied reopening and audit reconstruction evidenced.
    - Acceptance criteria / evidence: see [COC-2899](coc-2899.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2900](coc-2900.md) — Implement state guards, reporting locks and audited reopening** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - State and service guards tested.
        - Lock-date boundary expectations verified from approved configuration.
        - Reopening audit record reconstructs the event.
      - Acceptance criteria / evidence: see [COC-2900](coc-2900.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2901](coc-2901.md) — Verify domain lifecycle, recovery and lock controls** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Four-domain coverage and execution evidence linked.
        - Version recovery and audit evidence inspected.
        - Missing authority, dates or reconciliation configuration reported as readiness failures, not passes.
      - Acceptance criteria / evidence: see [COC-2901](coc-2901.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2902](coc-2902.md) — Development — Lock published data and reopen only with authorized approval** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Lock published data and reopen only with authorized approval meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2902](coc-2902.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2903](coc-2903.md) — QA Verification — Lock published data and reopen only with authorized approval** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Lock published data and reopen only with authorized approval meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2903](coc-2903.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2904](coc-2904.md) — User Acceptance Testing — Lock published data and reopen only with authorized approval** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Lock published data and reopen only with authorized approval meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2904](coc-2904.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
