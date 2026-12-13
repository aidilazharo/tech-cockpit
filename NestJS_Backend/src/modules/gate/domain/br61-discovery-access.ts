/** BR-061 / COC-2684, COC-2686, COC-2687, COC-2688. Enable parallel preparation after team assignment and restrict architecture field writes to verified authorized TRM synchronization.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function discoveryAccess(teamSubmitted: boolean, readAuthorized: boolean, integrationAuthorized: boolean, sourceVerified: boolean){return {workshopAvailable:teamSubmitted&&readAuthorized,draftPreparationAvailable:teamSubmitted&&readAuthorized,architectureWriteAllowed:integrationAuthorized&&sourceVerified};}
