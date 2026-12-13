import { describe,it,expect } from 'vitest';
import { DOMAINS,emptyMetrics,nextReport,type ReportInput } from './domain-reporting.js';
describe('BR-056 synthetic domain reports',()=>{
  for(const domain of DOMAINS) it('validates and isolates '+domain,()=>{
    const input:ReportInput={domain,year:'2026',month:'12',revision:0,metrics:emptyMetrics(domain),commentary:'Draft',action:'save'};
    const now='2026-12-13T00:00:00.000Z';
    const first=nextReport(undefined,input,'synthetic',now)!;
    expect(first.revision).toBe(1);
    expect(nextReport(first,input,'synthetic',now)).toBeNull();
    expect(nextReport(first,{...input,revision:1,action:'submit'},'synthetic',now)).toBeNull();
    const complete=Object.fromEntries(Object.keys(input.metrics).map(key=>[key,1]));
    const submitted=nextReport(first,{...input,revision:1,metrics:complete,action:'submit',reason:'Complete draft',confirmed:true},'synthetic',now)!;
    expect(submitted.status).toBe('Submitted');
    expect(nextReport(submitted,{...input,revision:2},'synthetic',now)).toBeNull();
  });
});

describe('BR-081 synthetic monthly governance',()=>{
  it('requires matching revision, explicit reason and confirmation, and preserves the data',()=>{
    const domain=DOMAINS[0],metrics=Object.fromEntries(Object.keys(emptyMetrics(domain)).map(key=>[key,1]));
    const now='2026-12-13T00:00:00.000Z';
    const input:ReportInput={domain,year:'2026',month:'12',revision:0,metrics,commentary:'Report',action:'submit'};
    const submitted=nextReport(undefined,input,'synthetic',now)!;
    const decision:ReportInput={...input,revision:1,action:'publish',confirmed:true,reason:'Synthetic review',approvalRef:'SYNTH-1'};
    expect(nextReport(submitted,{...decision,confirmed:false},'synthetic',now)).toBeNull();
    expect(nextReport(submitted,{...decision,commentary:'Changed'},'synthetic',now)).toBeNull();
    const published=nextReport(submitted,decision,'synthetic',now)!;
    expect(published.status).toBe('Published');
    const locked=nextReport(published,{...decision,action:'lock',revision:2},'synthetic',now)!;
    expect(locked.status).toBe('Locked');
    const reopened=nextReport(locked,{...decision,action:'reopen',revision:3},'synthetic',now)!;
    expect(reopened.status).toBe('Draft');
    expect(reopened.metrics).toEqual(metrics);
    expect(submitted.status).toBe('Submitted');
  });
});

it('BR-081 requires preview revision, confirmation and reason on draft replacement',()=>{
 const domain=DOMAINS[0],now='2026-12-13T00:00:00Z';const input:ReportInput={domain,year:'2026',month:'12',revision:0,metrics:emptyMetrics(domain),commentary:'Original',action:'save'};const prior=nextReport(undefined,input,'dev',now)!;
 expect(nextReport(prior,{...input,revision:1,commentary:'Replacement'},'dev',now)).toBeNull();
 expect(nextReport(prior,{...input,revision:1,commentary:'Replacement',confirmed:true,reason:''},'dev',now)).toBeNull();
 const replaced=nextReport(prior,{...input,revision:1,commentary:'Replacement',confirmed:true,reason:'Correction'},'dev',now)!;
 expect(replaced.decision?.reason).toBe('Correction');expect(prior.commentary).toBe('Original');
});
