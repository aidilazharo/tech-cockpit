import {describe,it,expect} from 'vitest';
import {bindDomainRag} from './domain-rag.js';
import {emptyMetrics,nextReport,type DomainReport,type ReportInput} from './domain-reporting.js';
import type {Threshold} from './reporting-workflow.js';
describe('BR-079 published RAG binding',()=>{
 const now='2026-12-13T00:00:00Z',domain='System Availability' as const;
 const metrics=Object.fromEntries(Object.keys(emptyMetrics(domain)).map(k=>[k,90]));
 const source:DomainReport={domain,year:'2026',month:'12',revision:1,status:'Submitted',metrics,commentary:'Synthetic',actor:'dev',updatedAt:now};
 const t:Threshold={driver:'Critical-System Availability',version:1,effective:'2026-12',min:0,max:100,amber:80,green:95,direction:'higher',reference:'SYNTH-TH1',actor:'dev'};
 const input:ReportInput={domain,year:source.year,month:source.month,revision:1,metrics,commentary:source.commentary,action:'publish',confirmed:true,reason:'Publish',approvalRef:'SYNTH-1'};
 it('retains original binding, restates only unlocked reports, and preserves original snapshot',()=>{
  const original=bindDomainRag(source,[t],now)!;expect(original.label).toBe('Amber');
  const published=nextReport(source,input,'dev',now,original)!;
  const revised=bindDomainRag(source,[{...t,version:2,green:85,reference:'SYNTH-TH2'}],now)!;
  expect(published.rag?.label).toBe('Amber');
  const restated=nextReport(published,{...input,action:'restate',revision:2},'dev',now,revised)!;
  expect(restated.rag?.label).toBe('Green');expect(published.rag?.version).toBe(1);
  const locked=nextReport(published,{...input,action:'lock',revision:2},'dev',now)!;
  expect(locked.rag).toEqual(original);expect(nextReport(locked,{...input,action:'restate',revision:3},'dev',now,revised)).toBeNull();
 });
});
