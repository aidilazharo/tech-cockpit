import {describe,it,expect} from 'vitest';
import {localPmoSource,mapLocalPmoSelection} from './local-pmo-adapter.js';
describe('BR-054 local synthetic source adapter',()=>{
 const context={year:'2026',month:'12',function:'All'};
 const row={id:'TECH-2026-000001',title:'Synthetic project',portfolio:'Technology',submittedAt:'2026-11-30T16:10:00Z',projectStatus:'Initiation & Planning',workflowStage:'projectTeam'};
 it('uses Malaysia submission month, requires selected matching source and tags, never imputes benefits',()=>{
  const source=localPmoSource([row],context);expect(source.length).toBe(1);
  const item={id:row.id,version:source[0].version,function:'Technology',period:'2026-12'};
  expect(mapLocalPmoSelection(source,[item],context,'SYNTH-1')?.[0]).toMatchObject({id:row.id,benefit:null,sourceRef:'SYNTH-GATE-'+row.id});
  expect(mapLocalPmoSelection(source,[{...item,function:'All'}],context,'SYNTH-1')).toBeNull();
  expect(mapLocalPmoSelection(source,[{...item,version:'stale'}],context,'SYNTH-1')).toBeNull();
  expect(mapLocalPmoSelection(source,[item,item],context,'SYNTH-1')).toBeNull();
 });
});
