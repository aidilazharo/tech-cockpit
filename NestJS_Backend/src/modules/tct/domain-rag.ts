import type {DomainReport,RagBinding} from './domain-reporting.js';
import {syntheticKpi} from './synthetic-kpi.js';
import {syntheticRag,type Threshold} from './reporting-workflow.js';
/** The server (or isolated browser fixture) obtains thresholds from the stored context, not from the approval request. */
export function bindDomainRag(report:DomainReport,thresholds:readonly Threshold[],now:string):RagBinding|null{
 const card=report.domain==='Technology Finance'?'expense':report.domain==='System Availability'?'availability':null;
 if(!card)return null;
 const value=syntheticKpi(card,[{...report,status:'Published'}],{year:report.year,month:report.month,function:'All'});
 if(!value)return null;
 const driver=card==='expense'?'Technology Expense':'Critical-System Availability';
 const rag=syntheticRag(value.value,driver,report.year+'-'+report.month,thresholds);
 return rag?{label:rag.label,driver,version:rag.threshold.version,effective:rag.threshold.effective,reference:rag.threshold.reference,value:value.value,boundAt:now}:null;
}
