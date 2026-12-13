import { z } from 'zod';
import type { WorkflowState,ActionName } from './gate-workflow.js';
import { actionsForStep,picActions } from './gate-workflow.js';
export const GovernanceConfig=z.strictObject({eaId:z.uuid(),tbpId:z.uuid(),financeId:z.uuid(),sponsorIds:z.array(z.uuid()).min(1).max(100),viewerIds:z.array(z.uuid()).max(100).default([])}).refine(v=>new Set([v.eaId,v.tbpId,v.financeId,...v.sponsorIds]).size===3+v.sponsorIds.length,{message:'Use distinct synthetic governance actors'});
export type GovernanceConfig=z.infer<typeof GovernanceConfig>;
export type Participants={initiatorId:string;proposedLeadId:string;workstreamLeadId:string|null;productManagerId:string|null};
export function teamMember(p:Participants,id:string){return [p.proposedLeadId,p.workstreamLeadId,p.productManagerId].includes(id);}
export function projectParticipant(p:Participants,id:string){return p.initiatorId===id||teamMember(p,id);}
export function governanceRead(p:Participants,state:WorkflowState|null,id:string,g:GovernanceConfig|null){
 if(projectParticipant(p,id))return true;if(!g||!state?.versions.length)return false;
 const snapshot=state.versions.at(-1)!.snapshot;
 if(id===g.eaId||g.viewerIds.includes(id)||g.sponsorIds.includes(id)&&snapshot.sponsor===id)return true;
 return [g.tbpId,g.financeId].includes(id)&&['TBP','Date Confirmation','Finance','Execution'].includes(state.step);
}
export function actorActions(p:Participants,state:WorkflowState|null,id:string,g:GovernanceConfig|null,simulation:boolean):ActionName[]{
 const step=state?.step??'Draft';if(simulation)return [...actionsForStep(step),...picActions(state)];if(!g)return [];
 const extra=teamMember(p,id)?picActions(state):[];
 const snapshot=state?.versions.at(-1)?.snapshot;
 if(step==='Draft'||step==='Returned'||step==='Date Confirmation')return teamMember(p,id)?[...actionsForStep(step),...extra]:[];
 if(step==='EA'&&id===g.eaId)return actionsForStep(step);
 if(step==='EXCO'&&snapshot?.sponsor===id&&g.sponsorIds.includes(id))return actionsForStep(step);
 if(step==='TBP'&&id===g.tbpId)return actionsForStep(step);
 if(step==='Finance'&&id===g.financeId)return actionsForStep(step);
 return extra;
}
