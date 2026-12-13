/** BR-076 / COC-2829, COC-2831, COC-2832, COC-2833. Block commit for unapproved category template or critical errors; require warning acknowledgement before continuing.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function uploadReady(category: string, templateApproved: boolean, authorized: boolean, criticalCount: number, warningCount: number, warningsAcknowledged: boolean){return authorized&&templateApproved&&['Investment','VONB','OPEX Savings','Claims Savings'].includes(category)&&criticalCount===0&&Number.isInteger(warningCount)&&warningCount>=0&&(warningCount===0||warningsAcknowledged);}
