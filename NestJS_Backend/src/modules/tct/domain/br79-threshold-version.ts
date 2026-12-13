/** BR-079 / COC-2860, COC-2869, COC-2870, COC-2871. Keep original threshold version for published reporting unless a separately authorized, unlocked restatement has approval evidence.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function thresholdVersion(published: boolean, original: string, proposed: string, authorized: boolean, approvalReference: string, locked: boolean){if(!proposed.trim())return original;if(!published)return proposed;if(locked||!authorized||!approvalReference.trim()||!original.trim())return original;return proposed;}
