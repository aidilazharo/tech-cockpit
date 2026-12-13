import {DOMAINS,type Domain,type DomainReport,type ReportInput} from './domain-reporting.js';
import {syntheticReportingIdentityAllowed} from './domain/synthetic-reporting-access.js';
import {canAccessDomain} from './domain/br56-domain-scope.js';
export const DOMAIN_ROLE_CODES:Record<Domain,string>={'Technology Finance':'tct-dev-finance','Portfolio Management Office':'tct-dev-pmo','System Availability':'tct-dev-availability','Innovation':'tct-dev-innovation'};
export type DomainCapabilities={read:Domain[];write:Domain[];govern:boolean;publishedOnly:boolean};
type Identity={username:string;isExternal:boolean;isSystemAdmin:boolean;authMethod:string;roles:readonly string[]};
export function domainCapabilities(identity:Identity):DomainCapabilities{
 if(syntheticReportingIdentityAllowed(identity))return {read:[...DOMAINS],write:[...DOMAINS],govern:true,publishedOnly:false};
 const deny={read:[],write:[],govern:false,publishedOnly:false};
 if(identity.isExternal||identity.authMethod!=='session'||identity.isSystemAdmin||!/^tct-dev-[a-z0-9-]+$/.test(identity.username))return deny;
 if(identity.roles.includes('tct-dev-exco'))return {read:[...DOMAINS],write:[],govern:false,publishedOnly:true};
 const domains=DOMAINS.filter(d=>identity.roles.includes(DOMAIN_ROLE_CODES[d])&&canAccessDomain(d,d,true));
 return {read:domains,write:domains,govern:false,publishedOnly:false};
}
export function mayWriteDomain(caps:DomainCapabilities,domain:Domain,action:ReportInput['action']):boolean{
 return caps.write.includes(domain)&&!caps.publishedOnly&&(action==='save'||action==='submit'||caps.govern);
}
export function visibleDomainReports(records:readonly DomainReport[],caps:DomainCapabilities):DomainReport[]{
 const allowed=records.filter(r=>caps.read.includes(r.domain));
 if(!caps.publishedOnly)return allowed;
 const latest=new Map<string,DomainReport>();
 for(const r of allowed){const key=[r.domain,r.year,r.month].join('|');const old=latest.get(key);if(!old||r.revision>old.revision)latest.set(key,r);}
 return [...latest.values()].filter(r=>r.status==='Published'||r.status==='Locked');
}
