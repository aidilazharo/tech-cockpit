/** BR-063 / COC-2700, COC-2709. Validate the specified 5% contingency cap and require justification below it; no currency or tax assumptions.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function contingencyReady(percent: number, reason: string){return Number.isFinite(percent)&&percent>=0&&percent<=5&&(percent===5||reason.trim().length>0);}
