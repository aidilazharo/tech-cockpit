/** BR-056 / COC-2631, COC-2634, COC-2635, COC-2641. Restrict domain reads and writes to the verified assigned area.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function canAccessDomain(assigned: string | null, requested: string, authorized: boolean){return authorized&&assigned!==null&&assigned===requested&&['Technology Finance','Portfolio Management Office','System Availability','Innovation'].includes(requested);}
