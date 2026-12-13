import { EntityManager } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import type { Principal } from '../access/principal.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { User } from '../identity/user.entity.js';
import { GateProject } from './gate-project.entity.js';
import { GateSubmissionSchema, nextTechnologyProjectId, type GateSubmission, type GateTeam } from './gate-project.schemas.js';

import { teamAssignmentReady } from './domain/br60-team-assignment.js';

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

  async confirmLead(principal: Principal, id: string) {
    const project = await this.get(principal, id);
    if (project.proposedLeadId !== principal.user.id) throw new ForbiddenException('Only the proposed lead may confirm');
    await this.em.fork().transactional(async em => {
      const count = await em.nativeUpdate(GateProject, { id, initiatorId: principal.user.id, proposedLeadId: principal.user.id, workflowStage: 'portfolioLead' }, { workflowStage: 'projectTeam' });
      if (count !== 1) throw new ConflictException('Portfolio Lead assignment is no longer pending');
      em.create(AuditLog, { action: 'gate.lead.confirmed', actorUserId: principal.user.id, authMethod: principal.auth.method, sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: { workflowStage: 'portfolioLead' }, after: { workflowStage: 'projectTeam', leadId: principal.user.id } },
        metadata: { br: 'BR-060', jira: ['COC-2675', 'COC-2677'], notificationStatus: 'not-sent-development-only' } });
      await em.flush();
    });
    return this.get(principal, id);
  }

  private async activeSyntheticStaff(em: EntityManager) {
    return em.find(User, { status: 'active', isExternal: false, email: { $like: '%@example.invalid' } }, { orderBy: { firstName: 'asc', lastName: 'asc', id: 'asc' } });
  }

  async staff(principal: Principal, id: string) {
    const project = await this.get(principal, id);
    if (project.proposedLeadId !== principal.user.id || project.workflowStage !== 'projectTeam') throw new ConflictException('Confirm Portfolio Lead before assigning team');
    const users = await this.activeSyntheticStaff(this.em.fork());
    return users.map(user => ({ id: user.id, name: (user.firstName + ' ' + user.lastName).trim() || user.username }));
  }

  async assignTeam(principal: Principal, id: string, body: GateTeam) {
    const project = await this.get(principal, id);
    if (project.proposedLeadId !== principal.user.id) throw new ForbiddenException('Only the confirmed lead may assign team');
    if (project.workflowStage !== 'projectTeam') throw new ConflictException('Team assignment is not pending');
    await this.em.fork().transactional(async em => {
      const active = (await this.activeSyntheticStaff(em)).map(user => user.id);
      if (!teamAssignmentReady(project.proposedLeadId, body.workstreamLeadId, body.productManagerId, active, project.portfolio === 'Technology', project.initiatorId, false)) {
        throw new BadRequestException('Both roles require active synthetic staff and valid segregation');
      }
      const count = await em.nativeUpdate(GateProject, { id, initiatorId: principal.user.id, proposedLeadId: principal.user.id, workflowStage: 'projectTeam' },
        { workstreamLeadId: body.workstreamLeadId, productManagerId: body.productManagerId, workflowStage: 'architectureDiscovery' });
      if (count !== 1) throw new ConflictException('Team assignment is no longer pending');
      em.create(AuditLog, { action: 'gate.team.assigned', actorUserId: principal.user.id, authMethod: principal.auth.method, sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: { workflowStage: 'projectTeam' }, after: { workflowStage: 'architectureDiscovery', ...body } },
        metadata: { br: 'BR-060', jira: ['COC-2680', 'COC-2681'], notificationStatus: 'not-sent-development-only' } });
      await em.flush();
    });
    return this.get(principal, id);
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
        workstreamLeadId: null, productManagerId: null,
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
