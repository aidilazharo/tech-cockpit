/** BR-073 / COC-2796, COC-2798, COC-2799, COC-2800. Project authorized lifecycle history by permanent ID; exclude notification diagnostics from ordinary views.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function projectHistory(events: readonly {projectId:string;version:string;type:string;diagnostic:boolean}[], projectId: string, authorized: boolean, diagnosticsAuthorized: boolean){if(!authorized||!projectId)return [];return events.filter(e=>e.projectId===projectId&&(!e.diagnostic||diagnosticsAuthorized));}
