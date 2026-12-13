import { z } from 'zod';
import { malaysiaDate,type WorkflowState } from './gate-workflow.js';
import { recurringTotals } from './gate-finance.js';
export const Notice=z.strictObject({key:z.string(),projectId:z.string(),version:z.number().int(),stage:z.enum(['EA','EXCO']),recipientId:z.uuid(),kind:z.enum(['initial','reminder']),createdAt:z.iso.datetime(),subject:z.string(),body:z.string(),link:z.string(),status:z.literal('simulated-not-sent')});
export type Notice=z.infer<typeof Notice>;
export const NoticeList=z.array(Notice);
export const NoticeEnvelope=z.object({items:NoticeList});
export type NoticeProject={id:string;title:string;portfolio:string;proposedLeadId:string;workstreamLeadId:string|null;productManagerId:string|null};
export function nextNotice(project:NoticeProject,state:WorkflowState|null,recipientId:string|null,prior:readonly Notice[],now:Date):Notice|null{
 if(!state||!recipientId||!(state.step==='EA'||state.step==='EXCO'))return null;
 const stage=state.step,v=state.versions.at(-1);if(!v)return null;
 const matching=prior.filter(n=>n.version===v.number&&n.stage===stage&&n.recipientId===recipientId);
 const last=matching.at(-1),today=malaysiaDate(now),days=last?(Date.parse(today)-Date.parse(malaysiaDate(new Date(last.createdAt))))/86400000:0;
 if(last&&days<2)return null;
 const kind=last?'reminder':'initial';
 const key=[project.id,v.number,stage,recipientId,kind,today].join(':');
 if(prior.some(n=>n.key===key))return null;
 const d=v.snapshot,post=recurringTotals(d).post.reduce((n,x)=>n+x,0);
 const eaDecision=state.history.find(e=>e.role==='EA'&&e.action==='approve'&&e.version===state.eaSource);
 const link='/dev/gate/projects?'+new URLSearchParams({project:project.id,approvalVersion:String(v.number),approvalStep:stage,approvalRevision:String(state.revision)}).toString();
 const subject=(kind==='reminder'?'Reminder | ':'')+(stage==='EA'?'EA Approval Required':'EXCO Sponsor Approval Required')+' | '+project.id+' | '+project.title;
 const body=[
  'SYNTHETIC — NOT SENT', 'Project ID: '+project.id,'Project Title: '+project.title,'Portfolio: '+project.portfolio,
  'Portfolio Lead: '+project.proposedLeadId,'Workstream Lead: '+(project.workstreamLeadId??''),'Product Manager: '+(project.productManagerId??''),
  'EXCO Sponsor: '+d.sponsor,'Business Owner: '+d.businessOwner,'Business Product Owner: '+d.businessProductOwner,
  'Total Implementation Cost (MYR): '+v.totalMyr.toFixed(2),'Post Implementation Cost (five years, MYR): '+post.toFixed(2),
  'Responsible Cost Centre: '+d.costCentre,'Project Overview: '+d.overview,'Project Duration (days): '+Math.round((Date.parse(d.end)-Date.parse(d.start))/86400000),
  'Benefits Summary: '+(d.benefitsAnswer==='No'?d.benefitsJustification:d.benefits.map(b=>b.type+': '+b.summary).join('; ')),
  'Package version: '+v.number+'.0','EA decision: '+(state.eaSource===null?'Pending':'Approved version '+state.eaSource+'.0'+(eaDecision?' at '+eaDecision.at:'')+(state.eaSource!==v.number?' (retained earlier decision, not approval of amended package)':'')),
  'EXCO decision: Pending',stage==='EA'?'Please review the project information above and select your decision below.':'Please review the locked package and select your decision.',
  'Sign in and review: '+link,'No action is performed by opening this link.'
 ].join('\n');
 return {key,projectId:project.id,version:v.number,stage,recipientId,kind,createdAt:now.toISOString(),subject,body,link,status:'simulated-not-sent'};
}
