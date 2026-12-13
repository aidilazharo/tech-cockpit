import {describe,it,expect} from 'vitest';
import {parseSyntheticProjects,summarizeSyntheticProjects} from './synthetic-pmo.js';
describe('BR-083 project tags',()=>{
 const ctx={year:'2026',month:'12',function:'All'};
 const p={id:'SYNTH-P1',title:'Synthetic project',function:'Technology',period:'2026-12',sourceRef:'SYNTH-S1',enterpriseFact:'One declared outcome',technologyFact:'One capability fact',benefit:null};
 it('accepts explicit controlled tags but rejects missing, invalid, wrong-context and duplicate projects',()=>{
  expect(parseSyntheticProjects([p],ctx)).toEqual([p]);
  for(const bad of [{...p,function:'All'},{...p,function:'Unknown'},{...p,function:''},{...p,period:'2026-11'},{...p,sourceRef:''}])expect(parseSyntheticProjects([bad],ctx)).toBeNull();
  expect(parseSyntheticProjects([p,p],ctx)).toBeNull();
  expect(parseSyntheticProjects([p],{...ctx,function:'Marketing'})).toBeNull();
  expect(summarizeSyntheticProjects([p])[0]).toMatchObject({count:1,knownBenefitCount:0,benefit:null});
 });
});
