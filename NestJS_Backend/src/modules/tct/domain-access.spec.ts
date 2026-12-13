import {describe,it,expect} from 'vitest';
import {domainCapabilities,mayWriteDomain,visibleDomainReports} from './domain-access.js';
import {emptyMetrics,type DomainReport} from './domain-reporting.js';
describe('BR-056/075 scoped synthetic domain roles',()=>{
 const identity={username:'tct-dev-finance-user',isExternal:false,isSystemAdmin:false,authMethod:'session',roles:['tct-dev-finance']};
 it('limits domain editors and denies unassigned, external and API-key identities',()=>{
  const caps=domainCapabilities(identity);expect(caps.read).toEqual(['Technology Finance']);expect(mayWriteDomain(caps,'Technology Finance','submit')).toBe(true);expect(mayWriteDomain(caps,'Innovation','save')).toBe(false);expect(mayWriteDomain(caps,'Technology Finance','publish')).toBe(false);
  for(const bad of [{...identity,roles:[]},{...identity,isExternal:true},{...identity,authMethod:'api-key'},{...identity,username:'enterprise-user'}])expect(domainCapabilities(bad).read).toEqual([]);
 });
 it('gives ExCo current published or locked records only, no writes',()=>{
  const caps=domainCapabilities({...identity,roles:['tct-dev-exco','tct-dev-finance']});const row:DomainReport={domain:'Technology Finance',year:'2026',month:'12',revision:1,status:'Published',metrics:emptyMetrics('Technology Finance'),commentary:'Synthetic',actor:'dev',updatedAt:'2026-12-13T00:00:00Z'};
  expect(visibleDomainReports([row],caps)).toEqual([row]);expect(visibleDomainReports([row,{...row,revision:2,status:'Draft'}],caps)).toEqual([]);expect(mayWriteDomain(caps,row.domain,'save')).toBe(false);
 });
});
