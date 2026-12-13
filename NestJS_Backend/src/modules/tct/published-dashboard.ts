import type {DomainReport} from './domain-reporting.js';
import type {Context,Snapshot} from './reporting-workflow.js';
import type {Summary} from './synthetic-summary.js';
import {syntheticKpi,type SyntheticKpi} from './synthetic-kpi.js';
export type PublishedDashboard={kpis:{card:string;value:SyntheticKpi}[];summaries:Summary[]};
/** Publish a minimal read-only projection, never entire draft/workflow/domain records. */
export function publishedDashboard(context:Context,reports:readonly DomainReport[],workflow?:Snapshot):PublishedDashboard{
 const kpis:PublishedDashboard['kpis']=[];
 for(const card of ['expense','availability']){const value=syntheticKpi(card,reports,context);if(value)kpis.push({card,value})}
 const summaries=(workflow?.summaries??[]).filter(s=>s.state==='Published'&&s.machine===true&&s.sources.length>0&&s.review?.version===s.version&&s.publication?.version===s.version&&!!s.review.reference&&!!s.publication.reference);
 return {kpis,summaries};
}
