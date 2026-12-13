/** BR-066 / COC-2728, COC-2730, COC-2731. Identify missing activity/dates and reversed dates; keep missing PIC separate from draft readiness.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function deliveryIssues(activity: string, start: string, end: string, pic: string){const issues=[];if(!activity.trim())issues.push('activity-required');if(!start)issues.push('start-required');if(!end)issues.push('end-required');if(start&&end&&end<start)issues.push('end-before-start');return {issues,picPending:!pic.trim()};}
