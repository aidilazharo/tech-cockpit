/** BR-054 / COC-2615, COC-2618, COC-2619. Require verified PMO readiness and defined exchange before connecting.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function pmoConnectionReady(ready: boolean, trigger: string, outcome: string, interfaceApproved: boolean){return ready&&interfaceApproved&&trigger.trim().length>0&&outcome.trim().length>0;}
