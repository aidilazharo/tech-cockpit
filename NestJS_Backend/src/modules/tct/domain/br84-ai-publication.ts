/** BR-084 / COC-2923, COC-2925, COC-2926, COC-2927, COC-2928. Guard publication of machine-generated content using verified source references, authorized review and matching approved version; no generation or publication performed.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function aiPublicationAllowed(enabled: boolean, machineLabel: boolean, sourceRefs: readonly string[], version: string, approvedVersion: string, reviewRef: string, authorized: boolean){return enabled&&machineLabel&&authorized&&sourceRefs.length>0&&sourceRefs.every(ref=>ref.trim().length>0)&&!!version.trim()&&version===approvedVersion&&!!reviewRef.trim();}
