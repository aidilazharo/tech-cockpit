import { reportingAccess } from './br75-reporting-access.js';

/** BR-075: explicit synthetic-only capability. Not a production permission grant. */
export type SyntheticReportingAction = 'read' | 'edit-narrative';
interface ReportingIdentity {
  username: string;
  isExternal: boolean;
  isSystemAdmin: boolean;
  authMethod: string;
}

export function syntheticReportingIdentityAllowed(identity: ReportingIdentity): boolean {
  return identity.username === 'sqlite-dev-admin' && identity.isSystemAdmin &&
    !identity.isExternal && identity.authMethod === 'session';
}

/** Active staff evidence must be obtained by the server. This capability covers only
 * existing synthetic commentary drafts. Production roles and domain access are not inferred.
 */
export function syntheticReportingActionAllowed(identity: ReportingIdentity,
  action: SyntheticReportingAction, activeStaff: boolean): boolean {
  return syntheticReportingIdentityAllowed(identity) && activeStaff &&
    (action === 'read' || action === 'edit-narrative') &&
    reportingAccess(action, 'Draft', true, true, false);
}
