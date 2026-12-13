/** BR-060 / COC-2672, COC-2676, COC-2680. Require active lead and two active required roles; hold disputed replacement-lead segregation pending BA decision.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function teamAssignmentReady(lead: string, workstream: string, product: string, active: readonly string[], technology: boolean, initiator: string, replacementSharingApproved: boolean){if(!lead||!workstream||!product||![lead,workstream,product].every(id=>active.includes(id)))return false;if(lead!==workstream)return true;if(!technology)return false;return lead===initiator||replacementSharingApproved;}
