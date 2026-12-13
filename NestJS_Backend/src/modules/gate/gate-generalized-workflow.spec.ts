import { describe,it,expect } from 'vitest';
import { ApprovalData, CostRow, RecurringRow } from './gate-draft.schemas.js';
import { costValue,implementationTotals,projections,rollingLabels } from './gate-finance.js';
import { WorkflowState,transition,returnedChangesAllowed,stageFor,type WorkflowAction,type WorkflowState as State } from './gate-workflow.js';
import { activeCentre,syntheticCentres,syntheticArchitecture } from './gate-reference.js';
import { nextNotice } from './gate-notifications.js';
import { GovernanceConfig,actorActions,governanceRead } from './gate-governance.js';

const actor='00000000-0000-4000-8000-000000000001';
const sponsor='00000000-0000-4000-8000-000000000002';
const ea='00000000-0000-4000-8000-000000000003';
const tbp='00000000-0000-4000-8000-000000000004';
const finance='00000000-0000-4000-8000-000000000005';
const other='00000000-0000-4000-8000-000000000006';
const at='2026-12-13T10:00:00.000Z',today='2026-12-13';
const row=CostRow.parse({id:'00000000-0000-4000-8000-000000000007',description:'Synthetic cost',category:'Information Technology and related',subcategory:'Others',method:'Fixed Amount',currency:'MYR',fx:1,classification:'OPEX',year:2027,quantity:1,quantityType:'Other',rate:10000,startMonth:'',endMonth:'',days:0,terms:1,continuing:false,remark:'',evidence:''});
const data=ApprovalData.parse({overview:'Synthetic project',programme:'TDA 2.0',category:'Synthetic category',sponsor,businessOwner:actor,businessProductOwner:actor,costCentre:'MY03-SYN-001',start:'2026-11-01',end:'2027-01-31',implementationCosts:[row],contingencyPercent:5,contingencyReason:'',recurringAnswer:'No',recurringCosts:[],benefitsAnswer:'No',benefitsJustification:'Synthetic justification',benefits:[],delivery:[]});
const saved={revision:1,data};
function next(state:State|null,action:WorkflowAction['action'],extra:Partial<WorkflowAction>={},draft=saved){return transition(state,{revision:state?.revision??0,action,...extra},draft,actor,at,today,syntheticArchitecture(true));}
function submitted(draft=saved){return next(null,'submit',{draftRevision:draft.revision,architectureConfirmed:true},draft);}

describe('PMO generalized financial and workflow integration',()=>{
 it('generates one initial preview then reminders at two Malaysia calendar days, stopping after decision',()=>{
  const project={id:'TECH-2026-000001',title:'Synthetic',portfolio:'Technology',proposedLeadId:actor,workstreamLeadId:actor,productManagerId:actor};
  const state=submitted(),first=nextNotice(project,state,ea,[],new Date(at))!;
  expect(first.stage).toBe('EA');expect(first.status).toBe('simulated-not-sent');
  expect(nextNotice(project,state,ea,[first],new Date('2026-12-14T10:00:00Z'))).toBeNull();
  const reminder=nextNotice(project,state,ea,[first],new Date('2026-12-15T10:00:00Z'))!;
  expect(reminder.kind).toBe('reminder');
  const exco=next(state,'approve'),second=nextNotice(project,exco,sponsor,[first,reminder],new Date(at))!;
  expect(second.stage).toBe('EXCO');expect(second.version).toBe(1);
  expect(nextNotice(project,next(exco,'approve'),sponsor,[second],new Date('2026-12-17T10:00:00Z'))).toBeNull();
 });
 it('uses explicit billable days/months, excludes intercompany SST, and applies contingency',()=>{
  expect(costValue({...row,method:'Monthly Rate',quantity:2,rate:100,startMonth:'2027-01',endMonth:'2027-03'})).toEqual({base:600,sst:48,total:648});
  expect(costValue({...row,method:'Daily Rate',quantity:2,rate:100,days:3})).toEqual({base:600,sst:48,total:648});
  expect(costValue({...row,category:'Inter-company Fees',subcategory:'Not Applicable'}).sst).toBe(0);
  expect(implementationTotals(data)).toEqual({base:10000,sst:800,contingency:500,total:11300});
 });
 it('compounds five periods with independent override and starts after end month',()=>{
  const r=RecurringRow.parse({id:row.id,side:'Post',description:'Synthetic recurring',method:'Fixed Amount by Year',quantity:1,rate:100,periods:1,increment:10,overrides:[null,150,null,null,null]});
  expect(projections(r)).toEqual([100,150,121,133.1,146.41]);
  expect(rollingLabels('2026-03-31')[0]).toBe('Year 1 · 2026-04 to 2027-03');
 });
 it('rejects incomplete or ineligible packages and stale submissions',()=>{
  expect(()=>next(null,'submit',{draftRevision:1,architectureConfirmed:false})).toThrow(/architecture/i);
  expect(()=>next(null,'submit',{draftRevision:0,architectureConfirmed:true})).toThrow(/draft/i);
  const boundary={revision:1,data:{...data,implementationCosts:[{...row,category:'Inter-company Fees' as const,subcategory:'Not Applicable',rate:250000}],contingencyPercent:0,contingencyReason:'Synthetic exception'}};
  expect(()=>submitted(boundary)).toThrow(/MVP1a/);
 });
 it('locks a version, enforces sequential approval, TBP, date and centre gates',()=>{
  const a=submitted();
  expect(a.step).toBe('EA');
  expect(()=>next(a,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'})).toThrow();
  const e=next(a,'approve');
  expect(e.step).toBe('EXCO');
  expect(()=>next(e,'tbp',{reason:'Synthetic evidence'})).toThrow();
  const x=next(e,'approve');
  expect(x.step).toBe('TBP');
  const t=next(x,'tbp',{reason:'Synthetic evidence'});
  expect(t.step).toBe('Date Confirmation');
  expect(()=>next(t,'retain-dates',{reason:'Synthetic reason',started:false})).toThrow();
  expect(()=>next(t,'revise-dates',{reason:'Synthetic reason',start:'2026-12-12',end:'2027-01-31'})).toThrow();
  const d=next(t,'revise-dates',{reason:'Synthetic reason',start:today,end:'2027-02-03'});
  expect(d.step).toBe('Finance');
  expect(()=>next(d,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'})).toThrow();
  const c=next(d,'revise-centre',{centre:'MY06-SYN-001',reason:'Synthetic correction'});
  expect(()=>next(c,'finance-complete',{capex:'SHORT',opex:'OPEX'})).toThrow();
  const done=next(c,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'});
  expect(done.step).toBe('Execution');expect(stageFor(done)).toBe('financialChargeCode');expect(done.chargeCode).toBe('MA.0333.01');
  expect(done.versions[0].snapshot.costCentre).toBe('MY03-SYN-001');expect(done.centre).toBe('MY06-SYN-001');
  expect(WorkflowState.parse(done)).toEqual(done);
  expect(()=>next(done,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'})).toThrow();
 });
 it('preserves earlier EA approval source and restricts returned sections',()=>{
  const first=next(submitted(),'approve');
  expect(()=>next(first,'return',{reason:' '})).toThrow();
  const returned=next(first,'return',{reason:'Revise benefit',sections:['Benefit']});
  expect(returnedChangesAllowed(returned,{...data,overview:'Unauthorized edit'})).toBe(false);
  expect(returnedChangesAllowed(returned,{...data,sponsor:other})).toBe(false);
  const revised={revision:2,data:{...data,benefitsJustification:'Revised synthetic justification'}};
  expect(returnedChangesAllowed(returned,revised.data)).toBe(true);
  const v2=next(returned,'submit',{draftRevision:2,architectureConfirmed:true},revised);
  expect(v2.step).toBe('EXCO');expect(v2.eaSource).toBe(1);expect(v2.versions[1].eaSource).toBe(1);
  expect(v2.versions[0].snapshot.benefitsJustification).toBe('Synthetic justification');
  expect(v2.versions[1].snapshot.benefitsJustification).toBe('Revised synthetic justification');
 });
 it('requires post-approval PIC assignment without changing the locked package',()=>{
  const activity={id:row.id,activity:'Synthetic delivery',pic:'',start:today,end:today,remarks:''};
  const v=submitted({revision:1,data:{...data,start:today,delivery:[activity]}});
  const tb=next(next(next(v,'approve'),'approve'),'tbp',{reason:'Synthetic evidence'});
  const c=next(tb,'confirm-centre');
  expect(()=>next(c,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'})).toThrow(/PIC/);
  const assigned=next(c,'assign-pic',{activityId:activity.id,pic:actor});
  expect(assigned.versions[0].snapshot.delivery[0].pic).toBe('');
  expect(assigned.picAssignments[activity.id]).toBe(actor);
  expect(next(assigned,'finance-complete',{capex:'MA.0333.01.2',opex:'OPEX'}).step).toBe('Execution');
 });
 it('routes equality to Finance without date confirmation and rejects stale actions',()=>{
  const v=submitted({revision:1,data:{...data,start:today}});
  const x=next(next(v,'approve'),'approve');
  const t=next(x,'tbp',{reason:'Synthetic evidence'});
  expect(t.step).toBe('Finance');expect(t.executionStart).toBe(today);
  expect(()=>next(t,'confirm-centre',{revision:t.revision-1})).toThrow(/revision/i);
 });
 it('restricts governance actions by actor, and filters inactive centre fixtures',()=>{
  const config=GovernanceConfig.parse({eaId:ea,tbpId:tbp,financeId:finance,sponsorIds:[sponsor]});
  const participants={initiatorId:actor,proposedLeadId:actor,workstreamLeadId:actor,productManagerId:actor};
  const s=submitted();
  expect(actorActions(participants,s,ea,config,false)).toEqual(['approve','return']);
  expect(actorActions(participants,s,actor,config,false)).toEqual([]);
  expect(actorActions(participants,s,sponsor,config,false)).toEqual([]);
  expect(governanceRead(participants,s,other,config)).toBe(false);
  expect(governanceRead(participants,s,finance,config)).toBe(false);
  const exco=next(s,'approve');
  expect(actorActions(participants,exco,sponsor,config,false)).toEqual(['approve','return']);
  expect(actorActions(participants,exco,ea,config,false)).toEqual([]);
  expect(activeCentre(syntheticCentres(),'MY03-SYN-001')?.active).toBe(true);
  expect(activeCentre(syntheticCentres(),'MY03-SYN-002')).toBeNull();
 });
});
