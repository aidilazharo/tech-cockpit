import { EntityManager } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import type { Principal } from '../access/principal.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { User } from '../identity/user.entity.js';
import { dashboardRole, dashboardAllowed, principalDashboardIdentity, type DashboardAction } from './dashboard-access.js';
import { TctDomainReport } from './tct-domain-report.entity.js';
import { TctWorkflow } from './tct-workflow.entity.js';
import type { DomainReport } from './domain-reporting.js';
import type { Snapshot } from './reporting-workflow.js';
import { publishedDashboard } from './published-dashboard.js';
import { updateCommentary } from './domain/br50-commentary.js';
import { isEditableCommentaryCard, isPerformanceCommentaryCard } from './tct-reporting-options.js';
import { TctCommentary } from './tct-commentary.entity.js';
import { CommentaryInputSchema, commentaryKey, validContext, reportingOptions, type CommentaryInput, type ReportingContext } from './tct-commentary.schemas.js';

/** Synthetic development account only. Production and domain-specific roles are not enabled. */
@Injectable()
export class TctCommentaryService {
  constructor(private readonly em: EntityManager) {}

  private async authorize(principal: Principal, action: DashboardAction) {
    if (!dashboardAllowed(dashboardRole(principalDashboardIdentity(principal)),action) ||
      !await this.em.fork().findOne(User,{id:principal.user.id,username:principal.user.username,status:'active',isExternal:false})) throw new ForbiddenException('Active synthetic reporting assignment required');
  }

  async options(principal: Principal) {
    await this.authorize(principal, 'read-published');
    return reportingOptions();
  }

  async list(principal: Principal, context: ReportingContext) {
    await this.authorize(principal, 'read-draft');
    if (!validContext(context)) throw new BadRequestException('Unknown reporting context');
    return this.em.fork().find(TctCommentary, context);
  }

  async published(principal:Principal,context:ReportingContext){
    await this.authorize(principal,'read-published');if(!validContext(context))throw new BadRequestException('Unknown reporting context');
    const em=this.em.fork();const reports=context.function==='All'?(await em.find(TctDomainReport,{year:context.year,month:context.month})).map(r=>JSON.parse(r.payload) as DomainReport):[];
    const workflow=await em.findOne(TctWorkflow,context,{orderBy:{revision:'desc'}});
    return publishedDashboard(context,reports,workflow?JSON.parse(workflow.payload) as Snapshot:undefined);
  }

  async save(principal: Principal, input: CommentaryInput) {
    await this.authorize(principal, 'edit-narrative');
    if (!CommentaryInputSchema.safeParse(input).success) throw new BadRequestException('Invalid commentary input');
    const { year, month, function: fn, section, card, revision, text } = input;
    const context = { year, month, function: fn };
    if (!validContext(context)) throw new BadRequestException('Unknown reporting context');
    if (!isEditableCommentaryCard(section, card)) throw new BadRequestException('Unknown editable commentary card');
    const performance = isPerformanceCommentaryCard(section, card);
    const id = commentaryKey(context, section, card);
    const updatedAt = new Date().toISOString();
    try {
      return await this.em.fork().transactional(async em => {
        const current = await em.findOne(TctCommentary, id);
        if ((current?.revision ?? 0) !== revision) throw new ConflictException('Commentary changed; reload before editing');
        const next = performance ? text : updateCommentary({ [section]: current?.text ?? '' }, section, text, true)[section];
        const data = { ...context, section, card, text: next, revision: revision + 1, updatedAt };
        if (current) {
          const changed = await em.nativeUpdate(TctCommentary, { id, revision }, data);
          if (changed !== 1) throw new ConflictException('Commentary changed; reload before editing');
        } else {
          em.create(TctCommentary, { id, ...data });
        }
        em.create(AuditLog, {
          action: 'tct.commentary.saved', actorUserId: principal.user.id, authMethod: principal.auth.method,
          sessionId: principal.auth.sessionId ?? null, resourceType: 'tct-commentary', resourceId: id.slice(0, 100),
          changes: { before: current ? { text: current.text, revision } : null, after: { text: next, revision: data.revision } },
          metadata: { br: performance ? 'BR-052' : 'BR-050', jira: performance ? ['COC-2602', 'COC-2604'] : ['COC-2579', 'COC-2580', 'COC-2582'], context, section, card },
        });
        await em.flush();
        return data;
      });
    } catch (error) {
      if (error instanceof Error && /unique constraint|SQLITE_BUSY|database is locked/i.test(error.message)) {
        throw new ConflictException('Concurrent commentary update; reload before editing');
      }
      throw error;
    }
  }
}
