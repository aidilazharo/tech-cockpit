# BR-076 — Implementation checklist

**BR-076: Validated category uploads and traceable manual reporting**

- Module: Tech Control Tower
- Branch: `BR-076`
- Epic: [COC-2829](coc-2829.md)
- Source: Jira (1).csv; issue descriptions and criteria are preserved in the linked Markdown files.
- Initial tracker snapshot: 2026-12-13
- Delivery readiness: Unverified — review source requirements and dependencies before implementation.


## Development update — 2026-12-13

- Initial domain slice: Block commit for unapproved category template or critical errors; require warning acknowledgement before continuing.
- Jira references: COC-2829, COC-2831, COC-2832, COC-2833.
- [Policy](../NestJS_Backend/src/modules/tct/domain/br76-upload-validation.ts) · [Unit test cases](../NestJS_Backend/src/modules/tct/domain/br76-upload-validation.spec.ts).
- 7 isolated JavaScript policy checks passed in the authoring runtime; committed Vitest tests, TypeScript compilation, lint, integration, QA/UAT and repository-wide coverage not run (dependencies unavailable).
- No live endpoint, database, UI or permission changes. Remaining acceptance criteria and integration pending; all Jira completion boxes remain unchecked. WIP push explicitly requested; full-suite gate unsatisfied. No PR.

## WIP integration increment

- COC-2834/2839/2840: provisional label,value CSV template, row/field/value/reason validation, atomic category updates, manual-input provenance and chart output. No production template approval asserted. SQLite snapshot history retained; formal verification deferred.

## Original-file lineage increment

- COC-2834/2835/2839: accepted file rows are bound to the immutable receipt, actor, context, original filename and template row. Installed backend independently decodes the stored CSV or limited XLSX; browser SQLite decodes the stored original before the atomic write. Pasted/edited CSV is identified separately. Structured validation errors include row, field, value and reason. Legacy XLS remains receipt-only; generalized static XLSX/CSV is the supported reporting template. Formal verification deferred.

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

- [ ] **[COC-2829](coc-2829.md) — BR-076: Validated category uploads and traceable manual reporting** (Epic; Jira: Open)
  - Completion evidence (source DoD):
    - BR-DRAFT-e697bdb1-77ef-47be-9ef4-bd85384bed5b/R-003: Validated category uploads and traceable manual reporting meets its documented acceptance criteria.
    - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
    - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
    - Deliverable, documentation and traceability to the parent BR are complete.
  - Acceptance criteria / evidence: see [COC-2829](coc-2829.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2831](coc-2831.md) — Controlled file and manual inputs** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Approved templates and chart mappings referenced.
      - Full-upload rejection and error-download evidence linked.
      - Manual-input provenance verified.
    - Acceptance criteria / evidence: see [COC-2831](coc-2831.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2832](coc-2832.md) — Upload a reporting category and generate its graphs** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Excel and CSV cases cover all four categories.
      - Unapproved-template and late-row critical failures tested.
      - Output values reconciled to accepted input using the approved mapping.
    - Acceptance criteria / evidence: see [COC-2832](coc-2832.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2833](coc-2833.md) — Specify approved input and validation mappings** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Input/validation catalog prepared.
        - Template approval references verified where available.
        - Missing configuration recorded as readiness gaps.
      - Acceptance criteria / evidence: see [COC-2833](coc-2833.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2834](coc-2834.md) — Implement validated all-or-nothing category uploads** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Atomic-rejection tests linked.
        - Error report contains all four required details.
        - Accepted-file outputs checked against approved mappings.
      - Acceptance criteria / evidence: see [COC-2834](coc-2834.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2835](coc-2835.md) — Development — Upload a reporting category and generate its graphs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Upload a reporting category and generate its graphs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2835](coc-2835.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2836](coc-2836.md) — QA Verification — Upload a reporting category and generate its graphs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Upload a reporting category and generate its graphs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2836](coc-2836.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2837](coc-2837.md) — User Acceptance Testing — Upload a reporting category and generate its graphs** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - User Acceptance Testing — Upload a reporting category and generate its graphs meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2837](coc-2837.md); PR, test or sign-off reference: _pending_.
  - [ ] **[COC-2838](coc-2838.md) — Maintain manual reporting with visible provenance** (Story; Jira: Open)
    - Completion evidence (source DoD):
      - Manual-field definitions verified.
      - Required provenance displayed for representative records.
      - Authorized and denied update cases evidenced.
    - Acceptance criteria / evidence: see [COC-2838](coc-2838.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2839](coc-2839.md) — Implement manual-entry fields and provenance display** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Save/display consistency tested.
        - Missing metadata configuration flagged.
        - Permission enforcement verified.
      - Acceptance criteria / evidence: see [COC-2839](coc-2839.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2840](coc-2840.md) — Development — Maintain manual reporting with visible provenance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - Development — Maintain manual reporting with visible provenance meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2840](coc-2840.md); PR, test or sign-off reference: _pending_.
    - [ ] **[COC-2841](coc-2841.md) — QA Verification — Maintain manual reporting with visible provenance** (Sub-task; Jira: Open)
      - Completion evidence (source DoD):
        - QA Verification — Maintain manual reporting with visible provenance meets its documented acceptance criteria.
        - Relevant positive, negative and exception cases are verified and evidence linked to the Jira item.
        - Required dependencies, review and authorization are recorded; unresolved policy/configuration is explicitly identified and affected execution remains blocked.
        - Deliverable, documentation and traceability to the parent BR are complete.
      - Acceptance criteria / evidence: see [COC-2841](coc-2841.md); PR, test or sign-off reference: _pending_.

## Branch delivery gates (engineering checklist)

- [ ] Reconcile overlapping requirements with current repository specifications; record approved decisions and dependency readiness.
- [ ] Map the required design, API contracts, database migrations, RBAC and UI changes where applicable; reuse existing modules.
- [ ] Implement in test-first micro commits; include positive, negative and exception tests for each applicable Jira criterion.
- [ ] Run applicable backend and frontend lint, type checks, builds, database checks, API contract checks, coverage (99% repository gate) and end-to-end tests; record results and limitations.
- [ ] Complete security/code review and relevant QA/UAT sign-off; attach evidence to each issue.
- [ ] Review all Jira checkboxes and roll-ups; update this status summary and open a pull request to development only when repository push/review rules allow it.

These delivery gates are proposed engineering controls based on the repository rules, not extra Jira requirements. No code or tests were executed to initialize this checklist.
