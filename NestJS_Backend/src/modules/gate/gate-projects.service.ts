import { EntityManager } from '@mikro-orm/postgresql';
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import type { Principal } from '../access/principal.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { User } from '../identity/user.entity.js';
import { GateProject } from './gate-project.entity.js';
import { GateSubmissionSchema, nextTechnologyProjectId, type GateSubmission } from './gate-project.schemas.js';

/** Existing synthetic account only. Never use system-admin as production business authority. */
@Injectable()
export class GateProjectsService {
  constructor(private readonly em: EntityManager) {}

  private async authorize(principal: Principal) {
    if (!principal.isSystemAdmin || principal.user.username !== SQLITE_DEV_USERNAME || principal.auth.method !== 'session') {
      throw new ForbiddenException('Synthetic development administrator session required');
    }
    const user = await this.em.fork().findOne(User, { id: principal.user.id, username: SQLITE_DEV_USERNAME, status: 'active', isExternal: false });
    if (!user) throw new ForbiddenException('Active synthetic development staff account required');
  }

  async list(principal: Principal) {
    await this.authorize(principal);
    return this.em.fork().find(GateProject, { initiatorId: principal.user.id }, { orderBy: { submittedAt: 'desc', id: 'desc' }, limit: 100 });
  }

  async get(principal: Principal, id: string) {
    await this.authorize(principal);
    const project = await this.em.fork().findOne(GateProject, { id, initiatorId: principal.user.id });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async submit(principal: Principal, body: GateSubmission) {
    await this.authorize(principal);
    const input = GateSubmissionSchema.parse(body);
    const now = new Date();
    const year = Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(now));
    // The unique primary key protects against duplicate IDs even across concurrent writers.
    // A failed transaction allocates no project or audit event; the caller may retry.
    return this.em.fork().transactional(async em => {
      const existing = await em.find(GateProject, { id: { $like: 'TECH-' + year + '-%' } });
      const id = nextTechnologyProjectId(year, existing.map(project => project.id));
      const project = em.create(GateProject, {
        id, ...input, initiatorId: principal.user.id, proposedLeadId: principal.user.id,
        submittedAt: now.toISOString(), projectStatus: 'Initiation & Planning', workflowStage: 'portfolioLead',
      });
      em.create(AuditLog, {
        action: 'gate.project.submitted', actorUserId: principal.user.id, authMethod: principal.auth.method,
        sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: null, after: { projectStatus: project.projectStatus, workflowStage: project.workflowStage, portfolio: project.portfolio, proposedLeadId: project.proposedLeadId } },
        metadata: { br: 'BR-059', jira: ['COC-2666', 'COC-2669'] },
      });
      try {
        await em.flush();
      } catch (error) {
        if (error instanceof Error && /unique constraint|SQLITE_BUSY|database is locked/i.test(error.message)) {
          throw new ConflictException('Concurrent project submission; reload and retry');
        }
        throw error;
      }
      return project;
    });
  }
}
