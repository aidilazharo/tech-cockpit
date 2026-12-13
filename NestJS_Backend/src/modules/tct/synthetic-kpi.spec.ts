import {describe,it,expect} from 'vitest';
import {syntheticKpi} from './synthetic-kpi.js';
import {emptyMetrics,type DomainReport} from './domain-reporting.js';
describe('BR-078 synthetic provenance',()=>{
 const context={year:'2026',month:'12',function:'All'};
 const report:DomainReport={domain:'Technology Finance',year:'2026',month:'12',revision:1,status:'Published',metrics:{...emptyMetrics('Technology Finance'),twpi:20,goeExpense:100},commentary:'',actor:'dev',updatedAt:'2026-12-13T00:00:00.000Z'};
 it('shows source revision and excludes invalid contexts and reopened records',()=>{
  expect(syntheticKpi('expense',[report],context)).toMatchObject({value:20,revision:1});
  expect(syntheticKpi('expense',[report],{...context,function:'Technology'})).toBeNull();
  expect(syntheticKpi('expense',[report,{...report,revision:2,status:'Draft'}],context)).toBeNull();
  expect(syntheticKpi('expense',[{...report,metrics:{...report.metrics,goeExpense:0}}],context)).toBeNull();
 });
});
