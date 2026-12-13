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
    const submitted=nextReport(first,{...input,revision:1,metrics:complete,action:'submit'},'synthetic',now)!;
    expect(submitted.status).toBe('Submitted');
    expect(nextReport(submitted,{...input,revision:2},'synthetic',now)).toBeNull();
  });
});
