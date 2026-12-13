# BR/JIRA development traceability

The existing synthetic SQLite administrator sees a BR / JIRA ON/OFF control in
the application header. The panel lists the 35 BR checklists and all 320 Jira
items from the tracker snapshot; none are marked verified complete. Select a
BR to see isolated domain-policy references, all tracker items, and source
links. The existing Qi shell remains in place.

The SQLite-only, authenticated administrator API exposes GET
/api/v1/dev/traceability and GET /api/v1/dev/traceability/BR-057 (or another BR).
The detail response headers X-BR-ID, X-JIRA-IDs and X-Traceability-Status refer to
the documented policy source, not execution of that policy. No business
endpoint is falsely attributed to a BR. In Chrome F12 Network inspect these
headers; the Console displays [TechCockpit BR/JIRA] metadata on API calls
while the switch is on, including unmapped for routes with no metadata. No
request payloads, query strings, cookies or response bodies are logged.

Business feature UI and API integration, field-level labels, persistence,
and acceptance verification remain pending. The inventory is a source
snapshot; tests compare it with the Jira checklists and policy source files.
No Jira completion statuses were changed. Production authentication and
PostgreSQL routes are unchanged.

## BR-related menu and title colouring

The synthetic development administrator now has two read-only BR tracker
menus: GATE / PMO and Tech Control Tower. They filter the existing catalogue,
rather than claim that the business modules are delivered. Their navigation
labels, module tracker page titles, panel headings, selected BR names and
Jira reference labels use a shared dark blue (#153e75). Dark mode uses a
lighter accessible blue (#93c5fd). The BR/JIRA diagnostic toggle controls
the overlay and API console logging, not the colour annotations. Existing
TRM, Architecture, Approvals, Home and Administration business pages are
not recoloured because no integrated BR UI mapping exists for them.

Future integrated business features must explicitly mark their navigation
entries with brChanged and apply BR_CHANGE_CLASS to verified related titles.
No global heading selector or inferred module association is used. Tracker
routes are restricted to the synthetic SQLite administrator; the server API
also enforces that restriction. No backend or database changes are needed.

## Implementation-first links

BR details now return explicit per-task implementationLinks. A referenced
policy task links to its actual source, or to a mapped executable preview
when available. Pending tasks display Pending, with a separately labelled
requirements link. A BR ID links to its implementation destination.

BR-055 / COC-2623, COC-2626 and COC-2627 have a synthetic readiness UI at
/dev/br/tct/BR-055/readiness and GET /api/v1/dev/traceability/BR-055/readiness.
The latter invokes the actual canPrepareAiUpdate function on six fixed cases
and returns BR/JIRA headers with synthetic-policy-execution status.
It is development-admin-only, read-only, and neither generates AI content
nor integrates with PMO or writes reporting data. The other 34 BRs have
source links only until their real business UIs/APIs are developed.
No acceptance or Jira completion status is changed.
