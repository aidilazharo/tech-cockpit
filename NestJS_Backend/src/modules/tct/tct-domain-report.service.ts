import { EntityManager } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import type { Principal } from '../access/principal.js';
import { User } from '../identity/user.entity.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { syntheticReportingIdentityAllowed } from './domain/synthetic-reporting-access.js';
import { TctDomainReport } from './tct-domain-report.entity.js';
import { nextReport, validInput, type DomainReport, type ReportInput } from './domain-reporting.js';
import { validContext } from './tct-reporting-options.js';

@Injectable()
export class TctDomainReportService {
  constructor(private readonly em: EntityManager) {}
  private async authorize(principal: Principal) {
    const { user, auth, isSystemAdmin } = principal;
    if (!syntheticReportingIdentityAllowed({ username: user.username, isExternal: user.isExternal, isSystemAdmin, authMethod: auth.method }) ||
        !await this.em.fork().findOne(User, { id: user.id, username: 'sqlite-dev-admin', status: 'active', isExternal: false })) throw new ForbiddenException('Active synthetic administrator required');
  }
  async list(principal: Principal, year: string, month: string) {
    await this.authorize(principal);
    if (!validContext({ year, month, function: 'All' })) throw new BadRequestException('Unknown reporting period');
    return (await this.em.fork().find(TctDomainReport, {year,month}, {orderBy:{domain:'asc',revision:'desc'}})).map(row => JSON.parse(row.payload) as DomainReport);
  }
  async save(principal: Principal, input: ReportInput) {
    await this.authorize(principal);
    if (!validInput(input) || !validContext({year:input.year,month:input.month,function:'All'})) throw new BadRequestException('Invalid domain report');
    try {
      return await this.em.fork().transactional(async em => {
        const key = {domain:input.domain,year:input.year,month:input.month};
        const row = await em.findOne(TctDomainReport,key,{orderBy:{revision:'desc'}});
        const before = row ? JSON.parse(row.payload) as DomainReport : undefined;
        const after = nextReport(before,input,principal.user.id,new Date().toISOString());
        if (!after) throw new ConflictException('Report changed or submitted; reload before editing');
        const id = [after.domain,after.year,after.month,after.revision].join('|');
        em.create(TctDomainReport,{id,...key,revision:after.revision,payload:JSON.stringify(after)});
        em.create(AuditLog,{action:'tct.domain.'+input.action,actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'tct-domain-report',resourceId:id.slice(0,100),changes:{before:before??null,after},metadata:{br:'BR-081',jira:['COC-2889','COC-2891','COC-2895','COC-2900'],synthetic:true}});
        await em.flush();
        return after;
      });
    } catch(error) {
      if (error instanceof Error && /unique constraint|SQLITE_BUSY|database is locked/i.test(error.message)) throw new ConflictException('Concurrent update; reload before editing');
      throw error;
    }
  }
}
