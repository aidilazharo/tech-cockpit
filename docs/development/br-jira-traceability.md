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
