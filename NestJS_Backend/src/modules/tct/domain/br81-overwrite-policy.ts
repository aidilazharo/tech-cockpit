/** BR-081 / COC-2884, COC-2894, COC-2895, COC-2899. Require authorized preview, explicit confirmation, reason and recoverable prior version before overwriting; reject locked records.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function overwriteAllowed(authorized: boolean, locked: boolean, previewedVersion: string, currentVersion: string, confirmed: boolean, reason: string, priorRetained: boolean){return authorized&&!locked&&!!currentVersion&&previewedVersion===currentVersion&&confirmed&&reason.trim().length>0&&priorRetained;}
