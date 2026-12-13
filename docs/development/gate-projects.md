# GATE development project submission (partial)

Open My Projects under GATE / PMO development as the existing synthetic SQLite administrator. Create a Technology New Initiative with a title and overview, submit it and inspect its permanent ID and locked submission. My Projects searches up to 100 newest submitted records. The service records an audit event with the same transaction. The proposed Portfolio Lead is the initiator; the initiator can confirm and assign active synthetic staff to both required roles. The saved assignment advances the stage to Architecture Discovery Workshop; subsequent workshop and draft functionality remain unavailable. No notifications are sent.

This is a synthetic-data-only SQLite feature, not production access. The API checks the authenticated active synthetic administrator and initiator ownership; PostgreSQL routes are unchanged. The existing v1 development schema is upgraded additively to v2. The ID format uses the BRD's TECH, submission year in Malaysia, six-digit sequence, and hyphen separators (proposed formatting). Non-Technology routes and Strategy Plan options are disabled until authorized configuration exists. No approval, real email, or cost eligibility is implied by submitting a request. No Jira item is marked complete.

Related BRs: BR-058 / COC-2658, COC-2660; BR-059 / COC-2666, COC-2669.
Tests: schema and local HTTP tests added; GitHub Actions must verify before use. Full end-to-end role, persistence, migration and acceptance testing remains outstanding.

BR-060: additive SQLite schema v4 adds two nullable role IDs. The existing synthetic administrator is the only authorized actor, and selectable staff must be active, internal and use example.invalid email addresses. Replacement lead routing and notifications are intentionally unavailable. Dropdowns use the current Qi component. No BA sign-off or full staff-directory integration is asserted.
