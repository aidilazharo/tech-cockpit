# BR-068 — Implementation checklist

**BR-068: Obtain sequential EA and EXCO Sponsor decisions**

- Module: GATE / PMO
- Branch: `BR-068`
- Epic: [COC-2744](coc-2744.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Guard active assigned approver actions against mismatched project/version, invalid step, and duplicate decisions.
- Jira references: COC-2744, COC-2746, COC-2747, COC-2752, COC-2753.
- [Policy](../NestJS_Backend/src/modules/gate/domain/br68-approval-action.ts) · [Unit test cases](../NestJS_Backend/src/modules/gate/domain/br68-approval-action.spec.ts).
- 4 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## Generalized all-phase integration

- EA then EXCO decisions with current-version/revision guards, role-scoped synthetic actors, locked baseline and separate TBP gate. Browser simulation explicitly marked. Real secure email actions, scheduled reminders and notification delivery remain pending.
- Implementation source: `NestJS_Backend/src/modules/gate/`, `ReactTS_Frontend/src/features/gate/`, browser SQLite dispatch in `ReactTS_Frontend/src/offline/database.ts`. See [all-phase implementation record](PMO-GENERALIZED-IMPLEMENTATION.md).
- Comprehensive tests and acceptance sign-off are deferred; Jira checkboxes remain unchanged. Do not infer verified completion from this implementation note.

## Synthetic notification and reminder increment

- Render version-linked EA/EXCO subjects and high-level package preview, including retained EA decision attribution. Store initial and two-calendar-day reminder events with no actual email sending. Current-stage checks stop reminders after decisions; browser reconciles while open, optional server interval via GATE_SYNTHETIC_REMINDERS=true. Authenticated review route carries current version/stage/revision and stale UI links are disabled; backend action revision and actor checks remain authoritative. Test cases authored, not run. Real email transport and deployed scheduler reliability remain pending.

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

- [ ] **[COC-2744](coc-2744.md) — BR-068: Obtain sequential EA and EXCO Sponsor decisions** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-16c4a8ae-5e0d-4a59-bfdf-0fcf5592ee7a/R-012: Obtain sequential EA and EXCO Sponsor decisions meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
    - Must follow the AIA QI Design standard
  - Acceptance criteria / evidence: see [COC-2744](coc-2744.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2746](coc-2746.md) — Decision cards and approved baseline** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify both stages before and after the EA decision and match the package identity in the cards and messages.
    - Acceptance criteria / evidence: see [COC-2746](coc-2746.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2747](coc-2747.md) — Confirm sponsor approval with its actual downstream effects** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify sponsor decision, baseline identity and blocked Finance state with TBP absent.
    - Acceptance criteria / evidence: see [COC-2747](coc-2747.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2748](coc-2748.md) — Development — Confirm sponsor approval with its actual downstream effects** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Confirm sponsor approval with its actual downstream effects meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2748](coc-2748.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2749](coc-2749.md) — QA Verification — Confirm sponsor approval with its actual downstream effects** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Confirm sponsor approval with its actual downstream effects meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2749](coc-2749.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2750](coc-2750.md) — User Acceptance Testing — Confirm sponsor approval with its actual downstream effects** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Confirm sponsor approval with its actual downstream effects meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2750](coc-2750.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2751](coc-2751.md) — Approval emails, secure actions and reminders** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Verify rendered subjects, body fields, instructions, links, recipient and version against the approval record.
    - Acceptance criteria / evidence: see [COC-2751](coc-2751.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2752](coc-2752.md) — Act on the current approval and stop reminders after decision** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Decision and reminder evidence covers a two-calendar-day interval, both decision types, stale links and the EA-to-EXCO handoff.
    - Acceptance criteria / evidence: see [COC-2752](coc-2752.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2753](coc-2753.md) — Check decision identity and reminder cutoffs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Retain stage-specific timeline and negative-case results without recording reusable action credentials.
      - Acceptance criteria / evidence: see [COC-2753](coc-2753.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2754](coc-2754.md) — Development — Act on the current approval and stop reminders after decision** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Act on the current approval and stop reminders after decision meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2754](coc-2754.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2755](coc-2755.md) — QA Verification — Act on the current approval and stop reminders after decision** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Act on the current approval and stop reminders after decision meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2755](coc-2755.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2756](coc-2756.md) — User Acceptance Testing — Act on the current approval and stop reminders after decision** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Act on the current approval and stop reminders after decision meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2756](coc-2756.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
