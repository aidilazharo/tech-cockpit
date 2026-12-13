import {pmoConnectionReady} from './domain/br54-pmo-readiness.js';
import {parseSyntheticProjects,type SyntheticProject} from './synthetic-pmo.js';
type Context={year:string;month:string;function:string};
type SourceFields={id:string;title:string;portfolio:string;submittedAt:string;projectStatus:string;workflowStage:string};
export type LocalPmoSource=SourceFields&{version:string};
export function localPmoSource(rows:readonly SourceFields[],context:Context):LocalPmoSource[]{
 const result:LocalPmoSource[]=[];
 for(const row of rows){
  if(!row||!['id','title','portfolio','submittedAt','projectStatus','workflowStage'].every(k=>typeof row[k as keyof SourceFields]==='string')||!Number.isFinite(Date.parse(row.submittedAt)))continue;
  const parts=new Intl.DateTimeFormat('en',{year:'numeric',month:'2-digit',timeZone:'Asia/Kuala_Lumpur'}).formatToParts(new Date(row.submittedAt));
  if(parts.find(p=>p.type==='year')?.value!==context.year||parts.find(p=>p.type==='month')?.value!==context.month)continue;
  const {id,title,portfolio,submittedAt,projectStatus,workflowStage}=row;
  result.push({id,title,portfolio,submittedAt,projectStatus,workflowStage,version:JSON.stringify([id,title,portfolio,submittedAt,projectStatus,workflowStage])});
 }
 return result.sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt)||a.id.localeCompare(b.id)).slice(0,500);
}
export function mapLocalPmoSelection(source:readonly LocalPmoSource[],selection:unknown,context:Context,reference:unknown):SyntheticProject[]|null{
 if(typeof reference!=='string'||!reference.startsWith('SYNTH-')||!pmoConnectionReady(true,'explicit selected synthetic import','retained source-linked snapshot',true)||!Array.isArray(selection)||!selection.length||selection.length>500)return null;
 const mapped:unknown[]=[];
 for(const item of selection){
  if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).sort().join(',')!=='function,id,period,version')return null;
  const match=source.find(p=>p.id===item.id&&p.version===item.version);if(!match)return null;
  mapped.push({id:match.id,title:match.title,function:item.function,period:item.period,sourceRef:'SYNTH-GATE-'+match.id,enterpriseFact:'Stored PMO project status: '+match.projectStatus+'; portfolio: '+match.portfolio+'. Business outcome not supplied.',technologyFact:'Stored PMO workflow stage: '+match.workflowStage+'. Capability outcome not supplied.',benefit:null});
 }
 return parseSyntheticProjects(mapped,context);
}
