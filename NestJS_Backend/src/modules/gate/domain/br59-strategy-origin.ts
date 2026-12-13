/** BR-059 / COC-2663, COC-2666, COC-2667. Filter approved Y2027 initiatives by verified portfolio ID; keep distinct project identities.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function eligibleInitiatives(portfolio: string, rows: readonly {id:string; portfolioId:string; year:number; approved:boolean; mappingVerified:boolean}[]){return rows.filter(row=>row.portfolioId===portfolio&&row.year===2027&&row.approved&&row.mappingVerified);}
