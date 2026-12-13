import {describe,it,expect} from 'vitest';
import {generateSyntheticSummary} from './synthetic-summary.js';
describe('BR-055 synthetic summary section mapping',()=>{
 const p={id:'SYNTH-1',title:'Project',function:'Technology',period:'2026-12',sourceRef:'SYNTH-S1',enterpriseFact:'Enterprise fact',technologyFact:'Technology fact',benefit:null};
 it('preserves source facts and separates draft sections',()=>{
  const now='2026-12-13T00:00:00.000Z';
  expect(generateSyntheticSummary([p],'3/5',1,now)).toMatchObject({text:'Project: Enterprise fact',sources:['SYNTH-S1'],state:'Draft',machine:true});
  expect(generateSyntheticSummary([p],'4/5',1,now)?.text).toBe('Project: Technology fact');
  expect(generateSyntheticSummary([],'3/5',1,now)).toBeNull();
 });
});
