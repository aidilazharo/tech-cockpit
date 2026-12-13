import { EntityManager } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import type { Principal } from '../access/principal.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { User } from '../identity/user.entity.js';
import { syntheticReportingIdentityAllowed, syntheticReportingActionAllowed, type SyntheticReportingAction } from './domain/synthetic-reporting-access.js';
import { updateCommentary } from './domain/br50-commentary.js';
import { isEditableCommentaryCard, isPerformanceCommentaryCard } from './tct-reporting-options.js';
import { TctCommentary } from './tct-commentary.entity.js';
import { CommentaryInputSchema, commentaryKey, validContext, reportingOptions, type CommentaryInput, type ReportingContext } from './tct-commentary.schemas.js';

/** Synthetic development account only. Production and domain-specific roles are not enabled. */
@Injectable()
export class TctCommentaryService {
  constructor(private readonly em: EntityManager) {}

  private async authorize(principal: Principal, action: SyntheticReportingAction) {
    const identity = { username: principal.user.username, isExternal: principal.user.isExternal,
      isSystemAdmin: principal.isSystemAdmin, authMethod: principal.auth.method };
    if (!syntheticReportingIdentityAllowed(identity)) {
      throw new ForbiddenException('Synthetic development administrator session required');
    }
    const user = await this.em.fork().findOne(User, { id: principal.user.id, username: SQLITE_DEV_USERNAME, status: 'active', isExternal: false });
    if (!syntheticReportingActionAllowed(identity, action, !!user)) {
      throw new ForbiddenException('Active synthetic staff account and reporting permission required');
    }
  }

  async options(principal: Principal) {
    await this.authorize(principal, 'read');
    return reportingOptions();
  }

  async list(principal: Principal, context: ReportingContext) {
    await this.authorize(principal, 'read');
    if (!validContext(context)) throw new BadRequestException('Unknown reporting context');
    return this.em.fork().find(TctCommentary, context);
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
