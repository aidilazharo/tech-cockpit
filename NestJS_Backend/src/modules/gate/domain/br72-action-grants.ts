/** BR-072 / COC-2784, COC-2787, COC-2791, COC-2792. Combine independent verified scoped action grants; deny inactive staff and unmatched action/scope.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function hasGateGrant(activeStaff: boolean, requestedAction: string, projectId: string, portfolioId: string, grants: readonly {action:string;scope:string;id:string}[]){return activeStaff&&!!projectId&&grants.some(g=>g.action===requestedAction&&(g.scope==='enterprise'||(g.scope==='project'&&g.id===projectId)||(g.scope==='portfolio'&&!!portfolioId&&g.id===portfolioId)));}
