import type { DomainReport, RagBinding } from './domain-reporting.js';
export type SyntheticKpi={value:number;unit:'%';source:string;formula:string;revision:number;actor:string;updatedAt:string;domain:string;rag:RagBinding|null;owner:string;frequency:string};
/** Provisional development calculations only. A reopened report is not published.
 * Domain records are month-scoped; do not imply function-specific figures.
 */
export function syntheticKpi(card:string,reports:readonly DomainReport[],context:{year:string;month:string;function:string}):SyntheticKpi|null {
 if(context.function!=='All')return null;
 const domain=card==='expense'?'Technology Finance':card==='availability'?'System Availability':null;
 if(!domain)return null;
 const current=reports.filter(row=>row.domain===domain&&row.year===context.year&&row.month===context.month).sort((a,b)=>b.revision-a.revision)[0];
 if(!current||!['Published','Locked'].includes(current.status))return null;
 const {metrics}=current;
 let value:number|null=null,formula='';
 if(card==='expense'){if(typeof metrics.twpi==='number'&&typeof metrics.goeExpense==='number'&&metrics.goeExpense>0){value=metrics.twpi/metrics.goeExpense*100;formula='TWPI / GOE Expense × 100 (provisional)'}}
 else if(typeof metrics.critical==='number'){value=metrics.critical;formula='Current-period critical stability (manual input)'}
 if(value===null||!Number.isFinite(value))return null;
 return {value,unit:'%',source:'Synthetic monthly domain report',formula,revision:current.revision,actor:current.actor,updatedAt:current.updatedAt,domain:current.domain,rag:current.rag??null,owner:current.domain,frequency:'Monthly (synthetic)'};
}
