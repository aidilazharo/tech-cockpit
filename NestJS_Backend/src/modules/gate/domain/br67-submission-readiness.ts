/** BR-067 / COC-2737, COC-2739, COC-2740. Count missing mandatory fields per section and require authorized, complete, initial submission.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function submissionReadiness(missing: Readonly<Record<string, readonly string[]>>, authorized: boolean, alreadySubmitted: boolean){const sections=Object.entries(missing).map(([section,items])=>({section,count:new Set(items).size}));const total=sections.reduce((sum,s)=>sum+s.count,0);return {sections,total,canSubmit:authorized&&!alreadySubmitted&&total===0};}
