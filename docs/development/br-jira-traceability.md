# BR/JIRA development traceability

The existing synthetic SQLite administrator sees a BR / JIRA ON/OFF control in
the application header. The panel lists the 35 BR checklists and all 320 Jira
items from the tracker snapshot; none are marked verified complete. Select a
BR to see isolated domain-policy references, all tracker items, and available
application/API destinations. The existing Qi shell remains in place.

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
identifiers, technical references and API console logging, not the colour
annotations. The full inventory never appears above unrelated business pages.
Dedicated module trackers and links to them appear only when ON.
Switching OFF while on a tracker, or visiting a saved tracker URL while OFF,
returns to the corresponding feature page. Feature menus remain visible
without the "(preview)" suffix; feature descriptions still explain the
limited synthetic policy functionality.
The navigation separates GATE / PMO and Tech Control Tower development
sections. Each executable preview has explicit trace IDs shown only when ON. Existing
TRM, Architecture, Approvals, Home and Administration business pages are
not recoloured because no integrated BR UI mapping exists for them.

Future integrated business features must explicitly mark their navigation
entries with brChanged and apply BR_CHANGE_CLASS to verified related titles.
No global heading selector or inferred module association is used. Tracker
routes are restricted to the synthetic SQLite administrator; the server API
also enforces that restriction. No backend or database changes are needed.

## Implementation-first links

BR details return explicit per-task implementationLinks. Only real in-app
previews and same-origin executable APIs are clickable. Policy-only tasks
show Policy only / No integrated UI/API; pending tasks remain Pending.
With tracing ON, source, requirements and checklist paths appear as plain
text (not GitHub links). A BR ID links only when an actual preview exists.
The tracker is an inventory, not a local Markdown document viewer.

BR-055 / COC-2623, COC-2626 and COC-2627 have a synthetic readiness UI at
/dev/br/tct/BR-055/readiness and GET /api/v1/dev/traceability/BR-055/readiness.
The latter invokes the actual canPrepareAiUpdate function on six fixed cases
and returns BR/JIRA headers with synthetic-policy-execution status.
It is development-admin-only, read-only, and neither generates AI content
nor integrates with PMO or writes reporting data. BR-057 / COC-2646 now has a read-only project eligibility calculator at
/dev/gate/project-eligibility and GET /api/v1/dev/traceability/BR-057/eligibility.
It invokes evaluateMvp1aEligibility on a supplied decimal amount, not a
persisted project or live approval. Other 33 BRs have policy references
only. The previews are not completed end-to-end business functionality.
No acceptance or Jira completion status is changed.

## Partial persisted business features

BR-058/059 now link their implemented initiation/list tasks to /dev/gate/projects. BR-050/053/074/077 link their implemented commentary/layout/filter tasks to /dev/tct/tech-to-enterprise. The detail inventory labels these links partial-business-implementation; the original static policy catalogue, completion counts and not-yet-integrated tasks remain unchanged. GET links only read data/options. Writes must use the actual page and authenticated API. No Jira issue is marked complete. The earlier 'other 33 BRs policy only' snapshot above predates these two partial workflows.
