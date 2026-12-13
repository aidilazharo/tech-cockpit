/** BR-070 / COC-2760, COC-2762, COC-2763, COC-2767. Gate finance on three recorded approvals and approved or confirmed execution dates; equality takes immediate-release path.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function financeRelease(ea: boolean, exco: boolean, tbp: boolean, start: string, approvalDate: string, validConfirmation: boolean){if(!ea||!exco||!tbp)return 'approval-pending';if(!start||!approvalDate)return 'dates-unverified';return start>=approvalDate||validConfirmation?'finance-ready':'date-confirmation-pending';}
