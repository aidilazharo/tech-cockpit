import { Controller, Get, Post, Put, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { ZodBody, ZodParam } from '../../common/zod/index.js';
import { AuditResource, Authenticated, CurrentPrincipal } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import type { GateProject } from './gate-project.entity.js';
import { GateProjectIdSchema, GateSubmissionSchema, type GateSubmission, GateTeamSchema, type GateTeam, GateLeadSchema, type GateLead } from './gate-project.schemas.js';
import { ApprovalWrite, InitiationWrite } from './gate-draft.schemas.js';
import { MasterWrite } from './gate-master.js';
import { FxWrite } from './gate-fx.js';
import { WorkflowAction } from './gate-workflow.js';
import { GateProjectsService } from './gate-projects.service.js';

function view(project: GateProject, principal: Principal) {
  const ownLead = project.proposedLeadId === principal.user.id;
  const pendingLead = project.workflowStage === 'portfolioLead';
  const canConfirmLead = ownLead && pendingLead;
  const canReplaceLead = canConfirmLead && project.portfolio === 'Technology' && project.initiatorId === principal.user.id;
  const canAssignTeam = ownLead && project.workflowStage === 'projectTeam';
  return { id: project.id, title: project.title, overview: project.overview, portfolio: project.portfolio,
    origin: project.origin, portfolioLeadId: project.proposedLeadId, strategyProjectId: project.strategyProjectId, submittedAt: project.submittedAt, projectStatus: project.projectStatus, workflowStage: project.workflowStage, workstreamLeadId: project.workstreamLeadId, productManagerId: project.productManagerId, canConfirmLead, canReplaceLead, canAssignTeam, canEditDraft: [project.proposedLeadId, project.workstreamLeadId, project.productManagerId].includes(principal.user.id) && project.workflowStage === 'architectureDiscovery', leadIsInitiator: project.proposedLeadId === project.initiatorId };
}
function trace(response: Response, br: string, jira: string) {
  response.set('Cache-Control', 'no-store');
  response.set('X-BR-ID', br);
  response.set('X-JIRA-IDs', jira);
  response.set('X-Traceability-Status', 'partial-business-implementation');
}

/** SQLite development routes only, registered in SqliteDevModule. */
@ApiExcludeController()
@AuditResource('gate-project')
@Controller({ path: 'dev/gate/projects', version: '1' })
export class GateProjectsController {
  constructor(private readonly projects: GateProjectsService) {}

  @Get()
  @Authenticated('List own synthetic GATE projects')
  async list(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    const projects = await this.projects.list(principal);
    trace(res, 'BR-058', 'COC-2658, COC-2660');
    return { items: await Promise.all(projects.map(async project => ({...view(project,principal),canWorkflowAct:(await this.projects.workflow(principal,project.id)).allowedActions.length>0}))) };
  }

  @Get('fx-rates')
  @Authenticated('Read synthetic yearly exchange rates')
  async fxRates(@CurrentPrincipal() principal:Principal,@Res({passthrough:true}) res:Response){trace(res,'BR-063','COC-2702');return this.projects.fxRates(principal);}
  @Put('fx-rates')
  @Authenticated('Manage explicitly authorized synthetic yearly exchange rates')
  async saveFxRates(@CurrentPrincipal() principal:Principal,@ZodBody(FxWrite) body:FxWrite,@Res({passthrough:true}) res:Response){trace(res,'BR-063','COC-2702');return this.projects.saveFxRates(principal,body);}

  @Get('notification-diagnostics')
  @Authenticated('Read restricted synthetic notification previews and reminder ledger')
  async notificationDiagnostics(@CurrentPrincipal() principal:Principal,@Res({passthrough:true}) res:Response){trace(res,'BR-073','COC-2751, COC-2752, COC-2799');return this.projects.notificationDiagnostics(principal);}

  @Put('administration')
  @Authenticated('Update authorized synthetic portfolio and centre master')
  async saveMaster(@CurrentPrincipal() principal:Principal,@ZodBody(MasterWrite) body:MasterWrite,@Res({passthrough:true}) res:Response){trace(res,'BR-072','COC-2786');return this.projects.saveMaster(principal,body);}

  @Get('administration')
  @Authenticated('Read authorized synthetic PMO configuration')
  async administration(@CurrentPrincipal() principal:Principal,@Res({passthrough:true}) res:Response){trace(res,'BR-072','COC-2786, COC-2791');return this.projects.administration(principal);}

  @Get('options')
  @Authenticated('Read configured synthetic initiation options')
  async options(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    trace(res, 'BR-059', 'COC-2665, COC-2666');
    return this.projects.options(principal);
  }

  @Get('initiation-draft')
  @Authenticated('Read own synthetic initiation draft')
  async initiationDraft(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    trace(res, 'BR-059', 'COC-2665');
    return this.projects.initiationDraft(principal);
  }

  @Put('initiation-draft')
  @Authenticated('Save own synthetic initiation draft')
  async saveInitiationDraft(@CurrentPrincipal() principal: Principal, @ZodBody(InitiationWrite) body: InitiationWrite, @Res({ passthrough: true }) res: Response) {
    trace(res, 'BR-059', 'COC-2665');
    return this.projects.saveInitiationDraft(principal, body);
  }

  @Get(':id/draft')
  @Authenticated('Read authorized synthetic approval draft')
  async approvalDraft(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @Res({ passthrough: true }) res: Response) {
    trace(res, 'BR-061', 'COC-2686, COC-2687');
    return this.projects.approvalDraft(principal, id);
  }

  @Put(':id/draft')
  @Authenticated('Save assigned project team approval draft')
  async saveApprovalDraft(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @ZodBody(ApprovalWrite) body: ApprovalWrite, @Res({ passthrough: true }) res: Response) {
    trace(res, 'BR-061', 'COC-2686, COC-2687');
    return this.projects.saveApprovalDraft(principal, id, body);
  }

  @Get(':id/reference')
  @Authenticated('Read synthetic reference data; architecture is read-only')
  async reference(@CurrentPrincipal() principal: Principal,@ZodParam('id',GateProjectIdSchema) id:string,@Res({passthrough:true}) res:Response){
    trace(res,'BR-061','COC-2686, COC-2695');return this.projects.reference(principal,id);
  }

  @Get(':id/history')
  @Authenticated('Read permitted project lifecycle events without delivery diagnostics')
  async history(@CurrentPrincipal() principal: Principal,@ZodParam('id',GateProjectIdSchema) id:string,@Res({passthrough:true}) res:Response){
    trace(res,'BR-073','COC-2798, COC-2799');return this.projects.history(principal,id);
  }

  @Get(':id/workflow')
  @Authenticated('Read permitted synthetic workflow and locked versions')
  async workflow(@CurrentPrincipal() principal: Principal,@ZodParam('id',GateProjectIdSchema) id:string,@Res({passthrough:true}) res:Response){
    trace(res,'BR-073','COC-2798, COC-2799');return this.projects.workflow(principal,id);
  }

  @Post(':id/workflow')
  @Authenticated('Execute explicitly enabled synthetic workflow action')
  async workflowAction(@CurrentPrincipal() principal: Principal,@ZodParam('id',GateProjectIdSchema) id:string,@ZodBody(WorkflowAction) body:WorkflowAction,@Res({passthrough:true}) res:Response){
    trace(res,'BR-068','COC-2746, COC-2759, COC-2762, COC-2778');return this.projects.workflowAction(principal,id,body);
  }

  @Get(':id')
  @Authenticated('Read own submitted synthetic GATE project')
  async get(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @Res({ passthrough: true }) res: Response) {
    const project = await this.projects.get(principal, id);
    trace(res, 'BR-058', 'COC-2658, COC-2660');
    return view(project, principal);
  }

  @Post(':id/confirm-lead')
  @Authenticated('Confirm own proposed Technology lead in synthetic development')
  async confirmLead(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @Res({ passthrough: true }) res: Response) {
    const project = await this.projects.confirmLead(principal, id);
    trace(res, 'BR-060', 'COC-2675, COC-2677');
    return view(project, principal);
  }

  @Get(':id/replacement-candidates')
  @Authenticated('List active synthetic replacement candidates for own pending Technology project')
  async replacementCandidates(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @Res({ passthrough: true }) res: Response) {
    const items = await this.projects.replacementCandidates(principal, id);
    trace(res, 'BR-060', 'COC-2675, COC-2677');
    return { items };
  }

  @Post(':id/replace-lead')
  @Authenticated('Assign a replacement synthetic lead for own pending Technology project')
  async replaceLead(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @ZodBody(GateLeadSchema) body: GateLead, @Res({ passthrough: true }) res: Response) {
    const project = await this.projects.replaceLead(principal, id, body);
    trace(res, 'BR-060', 'COC-2675, COC-2677');
    return view(project, principal);
  }

  @Get(':id/staff')
  @Authenticated('Read active synthetic staff for own pending project team')
  async staff(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @Res({ passthrough: true }) res: Response) {
    const items = await this.projects.staff(principal, id);
    trace(res, 'BR-060', 'COC-2680, COC-2681');
    return { items };
  }

  @Post(':id/team')
  @Authenticated('Assign both required roles for own confirmed Technology project')
  async team(@CurrentPrincipal() principal: Principal, @ZodParam('id', GateProjectIdSchema) id: string, @ZodBody(GateTeamSchema) body: GateTeam, @Res({ passthrough: true }) res: Response) {
    const project = await this.projects.assignTeam(principal, id, body);
    trace(res, 'BR-060', 'COC-2680, COC-2681');
    return view(project, principal);
  }

  @Post()
  @Authenticated('Submit a synthetic Technology project with verified route')
  async submit(@CurrentPrincipal() principal: Principal, @ZodBody(GateSubmissionSchema) body: GateSubmission, @Res({ passthrough: true }) res: Response) {
    const project = await this.projects.submit(principal, body);
    trace(res, 'BR-059', 'COC-2666, COC-2669');
    return view(project, principal);
  }
}
