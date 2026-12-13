/** BR-069 / COC-2757, COC-2759, COC-2804, COC-2805. Require a return reason and preserve target approver and prior version identity; no mutation of locked submission.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function amendmentRoute(authorized: boolean, returningStep: string, reason: string, submittedVersion: string){if(!authorized||!reason.trim()||!submittedVersion.trim()||!['EA','EXCO'].includes(returningStep))return null;return {returnTo:returningStep,priorVersion:submittedVersion,reason:reason.trim()};}
