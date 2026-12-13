# PMO Tools — generalized implementation record

Scope: BR-057 through BR-073, 146 Jira entries including roll-ups, analysis, development, QA and UAT. Only PMO source and its shared navigation entry are changed. This record reports implementation work, not verified Jira completion.

## Development environments

- Browser SQLite: single synthetic session and invented portfolio/Strategy Plan/staff/centre/TRM fixtures. All governance actions are synthetic; no actual email or official approval.
- Local NestJS SQLite: configure the existing synthetic runtime. `GATE_SYNTHETIC_MASTER_JSON` accepts explicit route and approved initiative associations; no enterprise data is embedded. `GATE_SYNTHETIC_CENTRES_JSON` optionally supplies synthetic company/code/name/active records. Empty centre configuration uses synthetic fixtures. `GATE_SYNTHETIC_GOVERNANCE_JSON` accepts distinct active staff UUIDs (eaId, tbpId, financeId, sponsorIds, optional viewerIds). The sponsor is selected from configured actors; separate staff sessions must be provisioned independently.
- Alternatively set `GATE_SYNTHETIC_WORKFLOW=true` for explicit single-account simulation by the synthetic initiating administrator when assigned to the project team. It is NOT an enterprise approval permission. Production PostgreSQL GATE deployment is not enabled by this implementation.

## Generalized implementation matrix

| Phase | BR | Jira count | Development functionality |
|---|---|---:|---|
| 1 | BR-057 | 8 | Stage gating, MVP1a, Execution after Finance |
| 1 | BR-058 | 7 | Search, recents, favorites, available work queue, navigation |
| 1 | BR-059 | 8 | Draft autosave, portfolio/origin, project ID, validation |
| 1 | BR-060 | 11 | Synthetic routing, lead selection and team assignment |
| 2 | BR-061 | 7 | Read-only synthetic architecture source and parallel drafts |
| 2 | BR-062 | 7 | Details, staff/centre lookup, dates and duration |
| 2 | BR-063 | 13 | Cost rows, MYR conversion, SST and contingency |
| 2 | BR-064 | 6 | Pre/post cost projections, overrides, annual impact |
| 2 | BR-065 | 6 | Benefit declaration and KPI summaries |
| 2 | BR-066 | 8 | Activities, date checks, optional PIC |
| 2 | BR-067 | 6 | Outstanding items, approval package locking |
| 3 | BR-068 | 12 | Sequential EA/EXCO decisions and locked versions |
| 3 | BR-069 | 7 | Returned sections, prior version and targeted resubmission |
| 4 | BR-070 | 10 | TBP evidence, date comparison and execution baseline |
| 4 | BR-071 | 12 | Centre, both charge codes, asset note, Execution |
| 5 | BR-072 | 11 | Synthetic scoped participants, actor permissions |
| 5 | BR-073 | 7 | Lifecycle history, locked snapshots and decision audit |
| | Total | 146 | Core synthetic workflow across all phases |

The linked BR implementation checklists retain the source DoD and all original Jira statuses. No issue has been marked QA passed, UAT accepted or Done. The totals above describe scope, not completed issues.

## Subsequent BR branch increments

- Added PMO/executive/portfolio/architecture/Finance read grants, administration navigation and persisted master editing; approval actor configuration remains separately controlled.
- Added synthetic EA/EXCO notification previews, version/stage/revision links, two-calendar-day reminder reconciliation and restricted diagnostics. Server scheduler requires GATE_SYNTHETIC_REMINDERS=true; browser runs while open. No real mail transport.


- Post-approval PIC assignment is now a separate audited record; all missing activity owners must be assigned before Execution (generalized convention, not BA-approved).
- Yearly USD/RMB rate master administration is implemented in the synthetic costing workspace. FY2027 rates are fixture defaults; other years require explicit entries. Submitted package validation checks the current master and preserves locked rates.

## Generalizations and limitations

- Explicit billable days; monthly inclusive month count; fixed amount assigned year; annual terms multiply rate and quantity. Financial calculations round each line to cents; contingency applies to pre-tax base. 8% SST excludes inter-company fees. Year-specific FX entered by preparer; full PMO FX master administration and detailed allocation/rounding policy need review.
- Post-project recurring MYR-only amounts compound independently from Year 1. Manual overrides affect only the selected year. Savings = pre minus post. Cost evidence is a reference, not an uploaded file.
- Elapsed-day duration and revised end proposal. Pending labels are workflow states, not Project Status. Closure and Completed transition triggers remain unspecified.
- Retained EA approval on a revised EXCO package explicitly refers to the original version, not revised text; returning sponsor unchanged. Returned sections restrict edits. Missing PIC is optional during drafting; later Execution gate/assignment queue needs approved policy.
- Source-owned architecture is a synthetic fixture and cannot be manually overwritten. Staff, centre and Strategy Plan fixtures are invented or explicitly configured. No real §5.5, §14.4 master reconciliation, TRM synchronization, corporate staff integration, email delivery, secure email links, scheduled reminders, production PostgreSQL GATE migration, full enterprise RBAC, or BA approval is claimed.
- Browser simulation is not a multi-user security boundary. Server role checks remain synthetic, opt-in and scoped. Production authorization, technical-admin support delegation and notification diagnostics require separate verified configuration.
- Comprehensive tests, lint, types, build, database verification, 99% coverage, security review, QA, UAT and GitHub Pages rebuild have not been run. Regression source: `NestJS_Backend/src/modules/gate/gate-generalized-workflow.spec.ts`, alongside the existing domain, HTTP and UI cases. The branch reference must remain unchanged until the repository's required push gate passes or an authorized decision explicitly changes that policy.

## Implementation navigation

- Project APIs and storage: `NestJS_Backend/src/modules/gate/gate-projects.{service,controller}.ts`, `gate-draft.*`, `gate-workflow.ts`, `gate-finance.ts`, `gate-governance.ts`, `gate-reference.ts`.
- Draft, cost, approval, references and history UI: `ReactTS_Frontend/src/features/gate/`.
- Browser persistence and fixture API: `ReactTS_Frontend/src/offline/database.ts`.
- SQLite additive migrations: `NestJS_Backend/src/database/gate-initiation-sqlite-migration.ts`, `gate-draft-sqlite-migration.ts`.
