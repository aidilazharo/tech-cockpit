import { z } from 'zod';
import { Architecture } from './gate-reference.js';
import { ApprovalData } from './gate-draft.schemas.js';
import { financialIssues,implementationTotals } from './gate-finance.js';
const date=z.iso.date();
export const RETURN_SECTIONS=['Project Details','Implementation Cost','Pre and Post Project Cost','Benefit','Delivery Plan'] as const;
export const ReturnSection=z.enum(RETURN_SECTIONS);
export type ReturnSection=z.infer<typeof ReturnSection>;
const sectionFields:Record<ReturnSection,readonly (keyof z.infer<typeof ApprovalData>)[]>={
 'Project Details':['overview','programme','category','sponsor','businessOwner','businessProductOwner','costCentre','start','end'],
 'Implementation Cost':['implementationCosts','contingencyPercent','contingencyReason'],
 'Pre and Post Project Cost':['recurringAnswer','recurringCosts'],
 'Benefit':['benefitsAnswer','benefitsJustification','benefits'],
 'Delivery Plan':['delivery'],
};
export const WorkflowAction=z.strictObject({revision:z.number().int().nonnegative(),action:z.enum(['submit','approve','return','tbp','retain-dates','revise-dates','confirm-centre','revise-centre','finance-complete','assign-pic']),activityId:z.uuid().optional(),pic:z.uuid().optional(),draftRevision:z.number().int().nonnegative().optional(),architectureConfirmed:z.boolean().optional(),reason:z.string().max(2000).optional(),start:date.optional(),end:date.optional(),centre:z.string().max(100).optional(),capex:z.string().max(100).optional(),opex:z.string().max(100).optional(),assetNote:z.string().max(2000).optional(),started:z.boolean().optional(),sections:z.array(ReturnSection).min(1).max(5).optional()});
export type WorkflowAction=z.infer<typeof WorkflowAction>;
const Version=z.strictObject({number:z.number().int().positive(),draftRevision:z.number().int().positive(),submittedAt:z.string(),snapshot:ApprovalData,architecture:Architecture.optional(),totalMyr:z.number(),returnTo:z.enum(['EA','EXCO']),eaSource:z.number().int().positive().nullable()});
const Event=z.strictObject({sequence:z.number().int().positive(),version:z.number().int().nonnegative(),role:z.string(),action:z.string(),actor:z.string(),at:z.string(),comment:z.string(),notification:z.literal('simulated-not-sent')});
export const WorkflowState=z.strictObject({revision:z.number().int().nonnegative(),step:z.enum(['Draft','EA','EXCO','Returned','TBP','Date Confirmation','Finance','Execution']),versions:z.array(Version),history:z.array(Event),returnedBy:z.enum(['EA','EXCO']).nullable(),returnedSections:z.array(ReturnSection).default([]),picAssignments:z.record(z.string(),z.uuid()).default({}),eaSource:z.number().int().positive().nullable(),excoDate:date.nullable(),tbpAt:z.string().nullable(),executionStart:date.nullable(),executionEnd:date.nullable(),dateTreatment:z.string().nullable(),centre:z.string().nullable(),centreReason:z.string().nullable(),capex:z.string().nullable(),opex:z.string().nullable(),chargeCode:z.string().nullable(),assetNote:z.string().nullable(),financeAt:z.string().nullable()});
export type WorkflowState=z.infer<typeof WorkflowState>;
export const ActionName=WorkflowAction.shape.action;
export type ActionName=z.infer<typeof ActionName>;
export function pendingPic(s:WorkflowState|null){return s?.versions.at(-1)?.snapshot.delivery.filter(row=>!row.pic&&!s.picAssignments[row.id])??[];}
export function picActions(s:WorkflowState|null):ActionName[]{return s&&['TBP','Date Confirmation','Finance'].includes(s.step)&&pendingPic(s).length?['assign-pic']:[];}
export function actionsForStep(step:WorkflowState['step']):ActionName[]{
 switch(step){case 'Draft':case 'Returned':return ['submit'];case 'EA':case 'EXCO':return ['approve','return'];case 'TBP':return ['tbp'];case 'Date Confirmation':return ['retain-dates','revise-dates'];case 'Finance':return ['confirm-centre','revise-centre','finance-complete'];default:return [];}
}
export const WorkflowEnvelope=z.strictObject({state:WorkflowState.nullable(),canSimulate:z.boolean(),allowedActions:z.array(ActionName).default([])});
export class WorkflowError extends Error {}
const requireFact=(ok:unknown,msg:string)=>{if(!ok)throw new WorkflowError(msg);};
export function initialWorkflow():WorkflowState{return {revision:0,step:'Draft',versions:[],history:[],returnedBy:null,returnedSections:[],picAssignments:{},eaSource:null,excoDate:null,tbpAt:null,executionStart:null,executionEnd:null,dateTreatment:null,centre:null,centreReason:null,capex:null,opex:null,chargeCode:null,assetNote:null,financeAt:null};}
export function permittedReturnedSections(state:WorkflowState|null):readonly ReturnSection[]{return state?.step==='Returned'?(state.returnedSections.length?state.returnedSections:RETURN_SECTIONS):RETURN_SECTIONS;}
export function returnedChangesAllowed(state:WorkflowState|null,data:z.infer<typeof ApprovalData>):boolean{
 if(state?.step!=='Returned')return true;
 const previous=state.versions.at(-1)?.snapshot;if(!previous)return false;
 if(state.returnedBy==='EXCO'&&previous.sponsor!==data.sponsor)return false;
 return RETURN_SECTIONS.filter(section=>!permittedReturnedSections(state).includes(section)).every(section=>sectionFields[section].every(field=>JSON.stringify(previous[field])===JSON.stringify(data[field])));
}
export function draftMissing(d: z.infer<typeof ApprovalData>){
 const missing:string[]=[];
 for(const [label,v] of Object.entries({overview:d.overview,programme:d.programme,category:d.category,sponsor:d.sponsor,businessOwner:d.businessOwner,businessProductOwner:d.businessProductOwner,costCentre:d.costCentre,start:d.start,end:d.end}))if(!v.trim())missing.push(label);
 if(d.start&&d.end&&d.end<d.start)missing.push('End before start');
 if(!d.benefitsAnswer||(d.benefitsAnswer==='No'&&!d.benefitsJustification.trim())||(d.benefitsAnswer==='Yes'&&(!d.benefits.length||d.benefits.some(b=>!b.summary.trim()))))missing.push('Benefit declaration');
 if(d.delivery.some(r=>!r.activity.trim()||!r.start||!r.end||r.end<r.start))missing.push('Delivery plan dates or activities');
 const financial=financialIssues(d);missing.push(...financial.implementation,...financial.recurring);
 const total=implementationTotals(d).total;if(!Number.isFinite(total)||total>=250000)missing.push('MVP1a threshold');
 return missing;
}
export function stageFor(s:WorkflowState){return s.step==='Draft'||s.step==='Returned'?'architectureDiscovery':s.step==='Finance'||s.step==='Execution'?'financialChargeCode':'projectApproval';}
export function transition(current:WorkflowState|null,input:WorkflowAction,draft:{revision:number;data:unknown}|null,actor:string,now:string,today:string,architecture?:z.infer<typeof Architecture>):WorkflowState{
 const s=structuredClone(current??initialWorkflow());requireFact(input.revision===s.revision,'Workflow revision changed; reload');
 const last=()=>s.versions[s.versions.length-1];
 let role:string=s.step,comment=input.reason?.trim()??'';
 if(input.action==='submit'){
  requireFact(s.step==='Draft'||s.step==='Returned','Package already locked');
  requireFact(input.architectureConfirmed===true,'Confirm synthetic architecture readiness');
  requireFact(draft&&draft.revision===input.draftRevision&&draft.revision>0,'Save latest draft before submission');
  const snapshot=ApprovalData.parse(draft!.data),missing=draftMissing(snapshot);requireFact(!missing.length,'Draft incomplete: '+missing.join(', '));
  if(s.step==='Returned'){requireFact(draft!.revision>last().draftRevision,'Save a revised draft before resubmission');requireFact(returnedChangesAllowed(s,snapshot),'Only returned sections may change; retain the returning EXCO sponsor');}
  const target=s.returnedBy??'EA';const number=s.versions.length+1;
  requireFact(number<=50,'Synthetic version limit reached');
  s.versions.push({number,draftRevision:draft!.revision,submittedAt:now,snapshot,architecture,totalMyr:implementationTotals(snapshot).total,returnTo:target,eaSource:target==='EXCO'?s.eaSource:null});
  if(target==='EA')s.eaSource=null;
  s.step=target;s.returnedBy=null;s.returnedSections=[];role='Project Team';comment='Synthetic architecture readiness; locked package '+number+'.0';
 }else if(input.action==='approve'){
  requireFact(s.step==='EA'||s.step==='EXCO','No current approval step');
  if(s.step==='EA'){s.eaSource=last().number;s.step='EXCO';}else{requireFact(s.eaSource!==null,'EA approval required');s.excoDate=today;s.step='TBP';}
 }else if(input.action==='return'){
  requireFact(s.step==='EA'||s.step==='EXCO','No returnable approval');requireFact(comment,'Return reason required');
  s.returnedBy=s.step as 'EA'|'EXCO';s.returnedSections=[...new Set(input.sections??RETURN_SECTIONS)];requireFact(s.returnedSections.length,'Select returned sections');s.step='Returned';comment+=' · Returned sections: '+s.returnedSections.join(', ');
 }else if(input.action==='tbp'){
  requireFact(s.step==='TBP'&&s.eaSource!==null&&s.excoDate,'EA and EXCO approval required');requireFact(comment,'Synthetic TBP evidence reference required');
  s.tbpAt=now;const snapshot=last().snapshot;
  if(snapshot.start>=s.excoDate!){s.executionStart=snapshot.start;s.executionEnd=snapshot.end;s.dateTreatment='No confirmation required';s.step='Finance';}else s.step='Date Confirmation';
 }else if(input.action==='retain-dates'||input.action==='revise-dates'){
  requireFact(s.step==='Date Confirmation'&&s.tbpAt&&s.excoDate,'Date confirmation not pending');requireFact(comment,'Justification / revision reason required');
  if(input.action==='retain-dates'){requireFact(input.started===true,'Confirm work genuinely started');s.executionStart=last().snapshot.start;s.executionEnd=last().snapshot.end;s.dateTreatment='Retained';}
  else{requireFact(input.start&&input.end&&input.start>=s.excoDate!&&input.end>=input.start,'Revised dates must be valid and start on/after EXCO approval');s.executionStart=input.start!;s.executionEnd=input.end!;s.dateTreatment='Revised';comment+=' · '+last().snapshot.start+' to '+last().snapshot.end+' → '+s.executionStart+' to '+s.executionEnd;}
  s.step='Finance';role='Project Team';
 }else if(input.action==='confirm-centre'||input.action==='revise-centre'){
  requireFact(s.step==='Finance'&&s.tbpAt&&s.executionStart,'Finance not released');
  if(input.action==='revise-centre'){requireFact(input.centre?.trim()&&comment,'Revised cost centre and reason required');s.centreReason=comment;comment+=' · '+(s.centre??last().snapshot.costCentre)+' → '+input.centre!.trim();s.centre=input.centre!.trim();}
  else{s.centre=last().snapshot.costCentre;s.centreReason=null;comment='Confirmed submitted centre '+s.centre;}
 }else if(input.action==='assign-pic'){
  requireFact(picActions(s).length,'PIC assignment is not pending');requireFact(input.activityId&&input.pic&&pendingPic(s).some(row=>row.id===input.activityId),'Select an unassigned activity and active PIC');
  s.picAssignments[input.activityId!]=input.pic!;role='Project Team';comment='Assigned PIC '+input.pic+' to activity '+input.activityId;
 }else if(input.action==='finance-complete'){
  requireFact(s.step==='Finance'&&s.centre&&s.tbpAt&&s.executionStart&&s.executionEnd,'Confirm centre and release gates first');
  requireFact(!pendingPic(s).length,'Assign all pending activity PICs before Execution');
  requireFact(input.capex&&input.capex===input.capex.trim()&&input.capex.length>=10&&input.opex?.trim(),'Both codes required; CAPEX must have at least 10 characters');
  s.capex=input.capex!;s.opex=input.opex!.trim();s.chargeCode=s.capex.slice(0,10);s.assetNote=input.assetNote??'';s.financeAt=now;s.step='Execution';
 }else throw new WorkflowError('Unknown action');
 s.revision++;s.history.push({sequence:s.revision,version:s.versions.length,role,action:input.action,actor,at:now,comment,notification:'simulated-not-sent'});return s;
}
export function malaysiaDate(now:Date){const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const get=(type:string)=>parts.find(p=>p.type===type)?.value??'';return get('year')+'-'+get('month')+'-'+get('day');}
