/** BR-062 / COC-2692, COC-2695, COC-2696. Search active approved cost-centre master records by code/name without collapsing duplicate names.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function searchCostCentres(rows: readonly {company:string; code:string; name:string; active:boolean}[], query: string){const q=query.trim().toLowerCase();return rows.filter(row=>row.active&&['MY03','MY06','MY10','MY12','MY13','MY15'].includes(row.company)&&[row.code,row.name].some(v=>v.toLowerCase().includes(q)));}
