import { z } from 'zod';
import { PORTFOLIOS } from './gate-project.schemas.js';
import type { WorkflowState,ActionName } from './gate-workflow.js';
import { actionsForStep,picActions } from './gate-workflow.js';
export const GovernanceConfig=z.strictObject({eaId:z.uuid(),tbpId:z.uuid(),financeId:z.uuid(),sponsorIds:z.array(z.uuid()).min(1).max(100),viewerIds:z.array(z.uuid()).max(100).default([]),pmoUserIds:z.array(z.uuid()).max(100).default([]),pmoAdminIds:z.array(z.uuid()).max(100).default([]),financeViewerIds:z.array(z.uuid()).max(100).default([]),architectureIds:z.array(z.uuid()).max(100).default([]),portfolioViewers:z.array(z.strictObject({staffId:z.uuid(),portfolio:z.enum(PORTFOLIOS)})).max(200).default([])}).refine(v=>new Set([v.eaId,v.tbpId,v.financeId,...v.sponsorIds]).size===3+v.sponsorIds.length,{message:'Use distinct synthetic governance actors'});
export type GovernanceConfig=z.infer<typeof GovernanceConfig>;
export type Participants={initiatorId:string;proposedLeadId:string;workstreamLeadId:string|null;productManagerId:string|null;portfolio?:string;workflowStage?:string};
export function teamMember(p:Participants,id:string){return [p.proposedLeadId,p.workstreamLeadId,p.productManagerId].includes(id);}
export function projectParticipant(p:Participants,id:string){return p.initiatorId===id||teamMember(p,id);}
export function governanceRead(p:Participants,state:WorkflowState|null,id:string,g:GovernanceConfig|null){
 if(projectParticipant(p,id))return true;if(!g)return false;
 if([...g.viewerIds,...g.pmoUserIds,...g.pmoAdminIds].includes(id)||g.portfolioViewers.some(grant=>grant.staffId===id&&grant.portfolio===p.portfolio))return true;
 if(g.architectureIds.includes(id)&&['architectureDiscovery','projectApproval','financialChargeCode'].includes(p.workflowStage??''))return true;
 if(!state?.versions.length)return false;
 if((g.financeViewerIds.includes(id)||g.financeId===id)&&state.excoDate!==null)return true;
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

export function hasWiderRead(g:GovernanceConfig|null,id:string){return !!g&&[g.eaId,g.tbpId,g.financeId,...g.sponsorIds,...g.viewerIds,...g.pmoUserIds,...g.pmoAdminIds,...g.financeViewerIds,...g.architectureIds,...g.portfolioViewers.map(r=>r.staffId)].includes(id);}
export function isPmoAdmin(g:GovernanceConfig|null,id:string){return g?.pmoAdminIds.includes(id)===true;}
