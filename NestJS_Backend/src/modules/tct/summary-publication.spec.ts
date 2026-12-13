import {describe,it,expect} from 'vitest';
import {blank,transition} from './reporting-workflow.js';
describe('BR-084 synthetic summary publication',()=>{
 const now='2026-12-13T00:00:00.000Z',actor='synthetic',context={year:'2026',month:'12',function:'All'};
 const p={id:'SYNTH-P1',title:'Project',function:'Technology',period:'2026-12',sourceRef:'SYNTH-S1',enterpriseFact:'Outcome',technologyFact:'Capability',benefit:null};
 it('holds disabled generation, direct publication and stale approval; permits matching review then publication',()=>{
  const imported=transition(blank(context),{action:'pmo',revision:0,projects:[p],reference:'SYNTH-MAP',reason:'Synthetic import',confirmed:true},actor,now);
  expect(()=>transition(imported,{action:'generate',revision:1,section:'3/5'},actor,now)).toThrow();
  const enabled=transition(imported,{action:'summary-enable',revision:1,enabled:true,reason:'Synthetic only',confirmed:true},actor,now);
  const draft=transition(enabled,{action:'generate',revision:2,section:'3/5'},actor,now);
  const decision={revision:3,section:'3/5' as const,summaryVersion:1,reference:'SYNTH-REVIEW',reason:'Review',confirmed:true};
  expect(()=>transition(draft,{...decision,action:'publish-summary'},actor,now)).toThrow();
  expect(()=>transition(draft,{...decision,action:'review-summary',summaryVersion:2},actor,now)).toThrow();
  const reviewed=transition(draft,{...decision,action:'review-summary'},actor,now);
  const published=transition(reviewed,{...decision,revision:4,reference:'SYNTH-PUB',action:'publish-summary'},actor,now);
  expect(published.summaries?.[0].state).toBe('Published');
  expect(draft.summaries?.[0].state).toBe('Draft');
 });
});
