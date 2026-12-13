import { EntityManager } from '@mikro-orm/postgresql';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, Logger, type OnModuleInit, type OnModuleDestroy } from '@nestjs/common';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import type { Principal } from '../access/principal.js';
import { AuditLog } from '../audit/audit-log.entity.js';
import { User } from '../identity/user.entity.js';
import { activeCentre,readCentres,syntheticArchitecture } from './gate-reference.js';
import { GovernanceConfig, actorActions, governanceRead, projectParticipant, teamMember, hasWiderRead, isPmoAdmin } from './gate-governance.js';
import { WorkflowState, WorkflowError, transition, stageFor, malaysiaDate, returnedChangesAllowed, type WorkflowAction } from './gate-workflow.js';
import { FX_KEY,FxRates,syntheticRates,invalidFx,type FxWrite } from './gate-fx.js';
import { NoticeList,nextNotice } from './gate-notifications.js';
import { MASTER_KEY,MasterData,inactiveRoutes,type MasterWrite } from './gate-master.js';
import { GateDraft } from './gate-draft.entity.js';
import { ApprovalData, InitiationData, type ApprovalWrite, type InitiationWrite } from './gate-draft.schemas.js';
import { GateProject } from './gate-project.entity.js';
import { GateSubmissionSchema, nextGateProjectId, readGateMaster, PORTFOLIOS, type GateSubmission, type GateTeam, type GateLead } from './gate-project.schemas.js';

import { eligibleInitiatives } from './domain/br59-strategy-origin.js';
import { teamAssignmentReady } from './domain/br60-team-assignment.js';

/** Only registered in the opt-in SQLite runtime. All access is scoped to synthetic project participants. */
@Injectable()
export class GateProjectsService implements OnModuleInit,OnModuleDestroy {
  private reminderTimer?:ReturnType<typeof setInterval>;
  private reminderBusy=false;
  private readonly logger=new Logger(GateProjectsService.name);
  onModuleInit(){if(process.env.GATE_SYNTHETIC_REMINDERS==='true'){this.reminderTimer=setInterval(()=>void this.runReminders(),60000);this.reminderTimer.unref();}}
  onModuleDestroy(){if(this.reminderTimer)clearInterval(this.reminderTimer);}
  constructor(private readonly em: EntityManager) {}

  private async authorize(principal: Principal) {
    if (principal.auth.method !== 'session' || principal.user.isExternal || !principal.user.email.endsWith('@example.invalid')) {
      throw new ForbiddenException('Active synthetic staff session required');
    }
    const user = await this.em.fork().findOne(User, { id: principal.user.id, status: 'active', isExternal: false, email: { $like: '%@example.invalid' } });
    if (!user) throw new ForbiddenException('Active synthetic development staff account required');
  }

  private scope(id: string) {
    return { $or: [{ initiatorId: id }, { proposedLeadId: id }, { workstreamLeadId: id }, { productManagerId: id }] };
  }

  private async masterRecord(em:EntityManager){
    const row=await em.findOne(GateDraft,{id:MASTER_KEY});
    try{return {revision:row?.revision??0,...(row?MasterData.parse(JSON.parse(row.payload)):MasterData.parse({master:readGateMaster(process.env.GATE_SYNTHETIC_MASTER_JSON),centres:readCentres(process.env.GATE_SYNTHETIC_CENTRES_JSON)}))};}
    catch{throw new ConflictException('Synthetic GATE master configuration is invalid');}
  }
  async saveMaster(principal:Principal,input:MasterWrite){
    await this.authorize(principal);
    if(!this.fxAdmin(principal))throw new ForbiddenException('Synthetic PMO administration required');
    return this.em.fork().transactional(async em=>{
      const current=await this.masterRecord(em);
      if(current.revision!==input.revision)throw new ConflictException('Master data changed; reload');
      const data=MasterData.parse({master:input.master,centres:input.centres});
      const active=(await this.activeSyntheticStaff(em)).map(u=>u.id);
      if(inactiveRoutes(data,active).length)throw new BadRequestException('Portfolio routes require active synthetic staff');
      const revision=current.revision+1,payload=JSON.stringify(data),updatedAt=new Date().toISOString();
      if(current.revision){const count=await em.nativeUpdate(GateDraft,{id:MASTER_KEY,revision:input.revision},{revision,payload,updatedAt});if(count!==1)throw new ConflictException('Master changed; reload');}
      else em.create(GateDraft,{id:MASTER_KEY,revision,payload,updatedAt});
      em.create(AuditLog,{action:'gate.master.updated',actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'gate-master',resourceId:MASTER_KEY,changes:{before:{master:current.master,centres:current.centres},after:data},metadata:{synthetic:true}});
      await em.flush();return {revision,...data};
    });
  }

  private fxAdmin(principal:Principal){return isPmoAdmin(this.governance(),principal.user.id)||(principal.isSystemAdmin&&principal.user.username===SQLITE_DEV_USERNAME&&process.env.GATE_SYNTHETIC_WORKFLOW==='true');}
  private async fxRecord(em:EntityManager){
    const row=await em.findOne(GateDraft,{id:FX_KEY});
    return {revision:row?.revision??0,rates:row?FxRates.parse(JSON.parse(row.payload)):syntheticRates()};
  }
  async fxRates(principal:Principal){await this.authorize(principal);return {...await this.fxRecord(this.em.fork()),canEdit:this.fxAdmin(principal)};}
  async saveFxRates(principal:Principal,input:FxWrite){
    await this.authorize(principal);if(!this.fxAdmin(principal))throw new ForbiddenException('Explicit synthetic PMO administration required');
    return this.em.fork().transactional(async em=>{
      const current=await this.fxRecord(em);if(current.revision!==input.revision)throw new ConflictException('Exchange rates changed; reload');
      const revision=input.revision+1,payload=JSON.stringify(input.rates),updatedAt=new Date().toISOString();
      if(current.revision){const changed=await em.nativeUpdate(GateDraft,{id:FX_KEY,revision:input.revision},{revision,payload,updatedAt});if(changed!==1)throw new ConflictException('Exchange rates changed');}
      else em.create(GateDraft,{id:FX_KEY,revision,payload,updatedAt});
      em.create(AuditLog,{action:'gate.fx.updated',actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'gate-master',resourceId:FX_KEY,changes:{before:{rates:current.rates},after:{rates:input.rates}},metadata:{synthetic:true,br:'BR-063'}});
      await em.flush();return {revision,rates:input.rates,canEdit:true};
    });
  }

  async administration(principal:Principal){
    await this.authorize(principal);
    if(!this.fxAdmin(principal))throw new ForbiddenException('Synthetic PMO administration required');
    const governance=this.governance(),config=await this.masterRecord(this.em.fork());
    const staff=(await this.activeSyntheticStaff(this.em.fork())).map(user=>({id:user.id,name:(user.firstName+' '+user.lastName).trim()||user.username}));
    return {staff,governance,...config,mode:'synthetic-configuration' as const};
  }

  async options(principal: Principal) {
    await this.authorize(principal);
    const {master}=await this.masterRecord(this.em.fork());
    const active = await this.activeSyntheticStaff(this.em.fork());
    return { portfolios: PORTFOLIOS.map(portfolio => {
      const route = master.routes.find(row => row.portfolio === portfolio);
      const lead = active.find(user => user.id === route?.staffId);
      return { portfolio, available: portfolio === 'Technology' || !!lead,
        leadName: lead ? (lead.firstName + ' ' + lead.lastName).trim() || lead.username : null,
        leadEmail: lead?.email ?? null,
        initiatives: eligibleInitiatives(portfolio, master.initiatives).map(row => ({ id: row.id, title: master.initiatives.find(item => item.id === row.id)!.title })) };
    }) };
  }

  private governance() {
    const raw=process.env.GATE_SYNTHETIC_GOVERNANCE_JSON;
    if(!raw)return null;
    try{return GovernanceConfig.parse(JSON.parse(raw));}catch{throw new ConflictException('Synthetic governance configuration invalid');}
  }

  private async workflowState(em:EntityManager,id:string) {
    const row=await em.findOne(GateDraft,{id:'workflow:'+id});
    return row?WorkflowState.parse(JSON.parse(row.payload)):null;
  }

  async list(principal: Principal) {
    await this.authorize(principal);
    const em=this.em.fork(),g=this.governance(),id=principal.user.id;
    const enterprise=hasWiderRead(g,id);
    const direct=await em.find(GateProject,this.scope(id),{orderBy:{submittedAt:'desc',id:'desc'},limit:100});
    if(!enterprise)return direct;
    const visible=new Map(direct.map(project=>[project.id,project]));
    // Synthetic development dataset only; authorization is evaluated before returning any project.
    const candidates=await em.find(GateProject,{},{orderBy:{submittedAt:'desc',id:'desc'}});
    for(const project of candidates){if(!visible.has(project.id)&&governanceRead(project,await this.workflowState(em,project.id),id,g))visible.set(project.id,project);}
    return [...visible.values()].sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt)||b.id.localeCompare(a.id)).slice(0,100);
  }

  async get(principal: Principal, id: string) {
    await this.authorize(principal);
    const em=this.em.fork(),project=await em.findOne(GateProject,{id});
    if(!project||!governanceRead(project,projectParticipant(project,principal.user.id)?null:await this.workflowState(em,id),principal.user.id,this.governance()))throw new NotFoundException('Project not found');
    return project;
  }

  async confirmLead(principal: Principal, id: string) {
    const project = await this.get(principal, id);
    if (project.proposedLeadId !== principal.user.id) throw new ForbiddenException('Only the proposed lead may confirm');
    await this.em.fork().transactional(async em => {
      const count = await em.nativeUpdate(GateProject, { id, proposedLeadId: principal.user.id, workflowStage: 'portfolioLead' }, { workflowStage: 'projectTeam' });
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

  async replacementCandidates(principal: Principal, id: string) {
    const project = await this.get(principal, id);
    if (project.portfolio !== 'Technology' || project.initiatorId !== principal.user.id ||
        project.proposedLeadId !== principal.user.id || project.workflowStage !== 'portfolioLead') {
      throw new ForbiddenException('Only the initiator may replace the pending Technology lead');
    }
    return (await this.activeSyntheticStaff(this.em.fork())).filter(user => user.id !== principal.user.id)
      .map(user => ({ id: user.id, name: (user.firstName + ' ' + user.lastName).trim() || user.username }));
  }

  async replaceLead(principal: Principal, id: string, body: GateLead) {
    const project = await this.get(principal, id);
    if (project.portfolio !== 'Technology' || project.initiatorId !== principal.user.id ||
        project.proposedLeadId !== principal.user.id) throw new ForbiddenException('Only the initiator may replace the proposed Technology lead');
    if (project.workflowStage !== 'portfolioLead') throw new ConflictException('Portfolio Lead assignment is no longer pending');
    await this.em.fork().transactional(async em => {
      const candidate = (await this.activeSyntheticStaff(em)).find(user => user.id === body.leadId && user.id !== principal.user.id);
      if (!candidate) throw new BadRequestException('Select a different active synthetic staff member');
      const count = await em.nativeUpdate(GateProject, { id, initiatorId: principal.user.id, proposedLeadId: principal.user.id, workflowStage: 'portfolioLead' },
        { proposedLeadId: candidate.id, workflowStage: 'projectTeam' });
      if (count !== 1) throw new ConflictException('Portfolio Lead assignment is no longer pending');
      em.create(AuditLog, { action: 'gate.lead.replaced', actorUserId: principal.user.id, authMethod: principal.auth.method,
        sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: { workflowStage: 'portfolioLead', leadId: principal.user.id }, after: { workflowStage: 'projectTeam', leadId: candidate.id } },
        metadata: { br: 'BR-060', jira: ['COC-2675', 'COC-2677'], intendedRecipient: candidate.email, notificationStatus: 'not-sent-development-only' } });
      await em.flush();
    });
    return this.get(principal, id);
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
      const count = await em.nativeUpdate(GateProject, { id, proposedLeadId: principal.user.id, workflowStage: 'projectTeam' },
        { workstreamLeadId: body.workstreamLeadId, productManagerId: body.productManagerId, workflowStage: 'architectureDiscovery' });
      if (count !== 1) throw new ConflictException('Team assignment is no longer pending');
      em.create(AuditLog, { action: 'gate.team.assigned', actorUserId: principal.user.id, authMethod: principal.auth.method, sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: { workflowStage: 'projectTeam' }, after: { workflowStage: 'architectureDiscovery', ...body } },
        metadata: { br: 'BR-060', jira: ['COC-2680', 'COC-2681'], notificationStatus: 'not-sent-development-only' } });
      await em.flush();
    });
    return this.get(principal, id);
  }

  private async initiationKey(principal: Principal) {
    await this.authorize(principal);
    if (!principal.isSystemAdmin || principal.user.username !== SQLITE_DEV_USERNAME) throw new ForbiddenException('Synthetic initiation permission required');
    return 'initiation:' + principal.user.id;
  }

  private async approvalKey(principal: Principal, id: string) {
    const project = await this.get(principal, id);
    if (!projectParticipant(project,principal.user.id)) throw new ForbiddenException('Only project participants can read editable drafts');
    if (project.workflowStage !== 'architectureDiscovery') throw new ConflictException('Complete team assignment before draft preparation');
    return { key: 'approval:' + id, canEdit: [project.proposedLeadId, project.workstreamLeadId, project.productManagerId].includes(principal.user.id) };
  }

  private async readDraft(key: string) {
    const row = await this.em.fork().findOne(GateDraft, { id: key });
    return row ? { revision: row.revision, updatedAt: row.updatedAt, data: JSON.parse(row.payload) as unknown } : { revision: 0, updatedAt: null, data: null };
  }

  async initiationDraft(principal: Principal) {
    const record = await this.readDraft(await this.initiationKey(principal));
    return { ...record, data: record.data === null ? null : InitiationData.parse(record.data) };
  }

  async approvalDraft(principal: Principal, id: string) {
    const project=await this.get(principal,id);
    if(!['architectureDiscovery','projectApproval','financialChargeCode'].includes(project.workflowStage))throw new ConflictException('Draft preparation not started');
    const state=await this.workflowState(this.em.fork(),id);
    const version=state?.versions.at(-1);
    if(!projectParticipant(project,principal.user.id)&&version)return {revision:version.draftRevision,updatedAt:version.submittedAt,data:version.snapshot};
    if(project.workflowStage!=='architectureDiscovery'&&version)return {revision:version.draftRevision,updatedAt:version.submittedAt,data:version.snapshot};
    const g=this.governance();
    if(!projectParticipant(project,principal.user.id)&&!g?.pmoUserIds.includes(principal.user.id)&&!g?.pmoAdminIds.includes(principal.user.id)&&!g?.viewerIds.includes(principal.user.id)&&!g?.portfolioViewers.some(row=>row.staffId===principal.user.id&&row.portfolio===project.portfolio))throw new ForbiddenException('Draft scope not granted');
    const key='approval:'+id;
    const record = await this.readDraft(key);
    return { ...record, data: record.data === null ? null : ApprovalData.parse(record.data) };
  }

  private async persistDraft(principal: Principal, key: string, body: InitiationWrite | ApprovalWrite, projectId?: string) {
    try {
      return await this.em.fork().transactional(async em => {
        // Revalidate project membership and stage within the write transaction.
        if (projectId) {
          const project = await em.findOne(GateProject, { id: projectId, workflowStage: 'architectureDiscovery',
            $or: [{ proposedLeadId: principal.user.id }, { workstreamLeadId: principal.user.id }, { productManagerId: principal.user.id }] });
          if (!project) throw new ForbiddenException('Draft write not authorized');
          const state=await this.workflowState(em,projectId);
          if(!returnedChangesAllowed(state,ApprovalData.parse(body.data)))throw new ForbiddenException('Only returned sections may be changed');
        }
        const current = await em.findOne(GateDraft, { id: key });
        if ((current?.revision ?? 0) !== body.revision) throw new ConflictException('Draft changed; reload before saving');
        const updatedAt = new Date().toISOString(), revision = body.revision + 1, payload = JSON.stringify(body.data);
        if (current) {
          const count = await em.nativeUpdate(GateDraft, { id: key, revision: body.revision }, { payload, revision, updatedAt });
          if (count !== 1) throw new ConflictException('Draft changed; reload before saving');
        } else em.create(GateDraft, { id: key, payload, revision, updatedAt });
        em.create(AuditLog, { action: projectId ? 'gate.approval.draft.saved' : 'gate.initiation.draft.saved', actorUserId: principal.user.id,
          authMethod: principal.auth.method, sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-draft', resourceId: projectId ?? principal.user.id,
          changes: { before: { revision: body.revision }, after: { revision } }, metadata: { br: projectId ? 'BR-061' : 'BR-059' } });
        await em.flush();
        return { revision, updatedAt, data: body.data };
      });
    } catch (error) {
      if (error instanceof Error && /unique constraint|SQLITE_BUSY|database is locked/i.test(error.message)) throw new ConflictException('Concurrent draft update; reload and retry');
      throw error;
    }
  }

  async saveInitiationDraft(principal: Principal, body: InitiationWrite) {
    return this.persistDraft(principal, await this.initiationKey(principal), body);
  }

  async saveApprovalDraft(principal: Principal, id: string, body: ApprovalWrite) {
    const { key, canEdit } = await this.approvalKey(principal, id);
    if (!canEdit) throw new ForbiddenException('Assigned project team required');
    return this.persistDraft(principal, key, body, id);
  }

  private canSimulate(principal: Principal, project: GateProject) {
    return process.env.GATE_SYNTHETIC_WORKFLOW === 'true' && principal.isSystemAdmin &&
      principal.user.username === SQLITE_DEV_USERNAME && project.initiatorId === principal.user.id &&
      [project.proposedLeadId, project.workstreamLeadId, project.productManagerId].includes(principal.user.id);
  }

  async reference(principal: Principal,id:string) {
    const project=await this.get(principal,id),g=this.governance();
    const staff=(await this.activeSyntheticStaff(this.em.fork())).map(user=>({id:user.id,name:(user.firstName+' '+user.lastName).trim()||user.username}));
    return {staff,sponsors:g&&!this.canSimulate(principal,project)?staff.filter(user=>g.sponsorIds.includes(user.id)):staff,
      centres:(await this.masterRecord(this.em.fork())).centres.filter(row=>row.active),architecture:syntheticArchitecture(['architectureDiscovery','projectApproval','financialChargeCode'].includes(project.workflowStage))};
  }

  private async recordNotice(em:EntityManager,project:GateProject,state:ReturnType<typeof WorkflowState.parse>,now:Date){
    const g=this.governance(),candidate=state.step==='EA'?g?.eaId:state.step==='EXCO'?state.versions.at(-1)?.snapshot.sponsor:null;
    const simulator=process.env.GATE_SYNTHETIC_WORKFLOW==='true'&&teamMember(project,project.initiatorId);
    const active=await this.activeSyntheticStaff(em);
    const recipient=state.step==='EA'||state.step==='EXCO'?(simulator?project.initiatorId:candidate??null):null;
    if(!recipient||!active.some(u=>u.id===recipient)||(!simulator&&state.step==='EXCO'&&!g?.sponsorIds.includes(recipient)))return;
    const key='notice:'+project.id,row=await em.findOne(GateDraft,{id:key}),items=row?NoticeList.parse(JSON.parse(row.payload)):[];
    const notice=nextNotice(project,state,recipient,items,now);if(!notice)return;
    const payload=JSON.stringify([...items,notice]),updatedAt=now.toISOString(),revision=(row?.revision??0)+1;
    if(row){const changed=await em.nativeUpdate(GateDraft,{id:key,revision:row.revision},{payload,updatedAt,revision});if(changed!==1)throw new ConflictException('Notification ledger changed');}
    else em.create(GateDraft,{id:key,payload,updatedAt,revision});
    em.create(AuditLog,{action:'gate.notification.'+notice.kind,actorUserId:null,authMethod:null,resourceType:'gate-project',resourceId:project.id,changes:{after:{stage:notice.stage,version:notice.version,status:notice.status}},metadata:{synthetic:true,recipientId:notice.recipientId,notificationStatus:notice.status}});
  }
  private async runReminders(){
    if(this.reminderBusy)return;this.reminderBusy=true;
    try{
      const projects=await this.em.fork().find(GateProject,{workflowStage:'projectApproval'});
      for(const project of projects){
        try{await this.em.fork().transactional(async em=>{
          const current=await em.findOne(GateProject,{id:project.id,workflowStage:'projectApproval'});if(!current)return;
          const state=await this.workflowState(em,current.id);if(!state)return;
          await this.recordNotice(em,current,state,new Date());await em.flush();
        });}catch{this.logger.warn('Synthetic reminder reconciliation failed for a project; retry next interval');}
      }
    }catch{this.logger.warn('Synthetic reminder scan failed; retry next interval');}finally{this.reminderBusy=false;}
  }
  async notificationDiagnostics(principal:Principal){
    await this.authorize(principal);if(!this.fxAdmin(principal))throw new ForbiddenException('Restricted synthetic notification diagnostics');
    const rows=await this.em.fork().find(GateDraft,{id:{$like:'notice:%'}});
    return {items:rows.flatMap(row=>NoticeList.parse(JSON.parse(row.payload))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))};
  }

  async history(principal: Principal,id:string) {
    await this.get(principal,id);
    const rows=await this.em.fork().find(AuditLog,{resourceId:id,resourceType:{$in:['gate-project','gate-draft']},action:{$like:'gate.%'}},{orderBy:{occurredAt:'asc',id:'asc'},limit:1000});
    // No delivery diagnostics, recipient addresses, IP, session or request metadata in ordinary views.
    return {items:rows.map(row=>({action:row.action,actorId:row.actorUserId,occurredAt:row.occurredAt.toISOString()}))};
  }

  async workflow(principal: Principal, id: string) {
    const project = await this.get(principal,id);
    const state=await this.workflowState(this.em.fork(),id),canSimulate=this.canSimulate(principal,project);
    const allowedActions=project.workflowStage==='architectureDiscovery'||project.workflowStage==='projectApproval'||project.workflowStage==='financialChargeCode'?actorActions(project,state,principal.user.id,this.governance(),canSimulate):[];
    return {state,canSimulate,allowedActions};
  }

  async workflowAction(principal: Principal,id: string,input: WorkflowAction) {
    const project=await this.get(principal,id);
    const governance=this.governance();
    const initial=await this.workflowState(this.em.fork(),id);
    if(!actorActions(project,initial,principal.user.id,governance,this.canSimulate(principal,project)).includes(input.action))throw new ForbiddenException('Assigned synthetic workflow action required');
    try {
      return await this.em.fork().transactional(async em=>{
        const locked=await em.findOne(GateProject,{id});
        if(!locked)throw new NotFoundException('Project not found');
        const canSimulate=this.canSimulate(principal,locked);
        const key='workflow:'+id,row=await em.findOne(GateDraft,{id:key});
        const prior=row?WorkflowState.parse(JSON.parse(row.payload)):null;
        if(!actorActions(locked,prior,principal.user.id,governance,canSimulate).includes(input.action))throw new ForbiddenException('Synthetic workflow scope changed');
        if(locked.workflowStage!==(prior?stageFor(prior):'architectureDiscovery'))throw new ConflictException('Complete required stages first');
        const draft=await em.findOne(GateDraft,{id:'approval:'+id});
        const {centres}=await this.masterRecord(em),architecture=syntheticArchitecture(locked.workflowStage==='architectureDiscovery');
        if(input.action==='submit'){
          if(!draft||!architecture.ready)throw new ConflictException('Synthetic source and saved draft required');
          const snapshot=ApprovalData.parse(JSON.parse(draft.payload)),active=(await this.activeSyntheticStaff(em)).map(user=>user.id);
          if(!activeCentre(centres,snapshot.costCentre)||![snapshot.sponsor,snapshot.businessOwner,snapshot.businessProductOwner].every(actor=>active.includes(actor)))throw new ConflictException('Choose active synthetic Cost Centre, Sponsor, Business Owner and Business Product Owner');
          if(invalidFx(snapshot.implementationCosts,(await this.fxRecord(em)).rates))throw new ConflictException('Refresh year-specific exchange rates before submission');
          if(snapshot.delivery.some(row=>row.pic&&!active.includes(row.pic)))throw new ConflictException('Select active synthetic PIC');
        }
        if(input.action==='assign-pic'&&!(await this.activeSyntheticStaff(em)).some(user=>user.id===input.pic))throw new ConflictException('Select active synthetic PIC');
        if(input.action==='confirm-centre'&&!activeCentre(centres,prior?.versions.at(-1)?.snapshot.costCentre))throw new ConflictException('Submitted centre is no longer active; revise centre');
        if(input.action==='revise-centre'&&!activeCentre(centres,input.centre))throw new ConflictException('Select an active revised cost centre');
        if(input.action==='finance-complete'&&!activeCentre(centres,prior?.centre))throw new ConflictException('Confirm an active cost centre first');
        if(input.action==='submit'&&!canSimulate){
          if(!governance||!draft)throw new ForbiddenException('Configured synthetic approvers and saved draft required');
          const snapshot=ApprovalData.parse(JSON.parse(draft.payload)),active=(await this.activeSyntheticStaff(em)).map(user=>user.id);
          const approvers=[governance.eaId,snapshot.sponsor,governance.tbpId,governance.financeId];
          if(!governance.sponsorIds.includes(snapshot.sponsor)||!approvers.every(actor=>active.includes(actor)&&!teamMember(locked,actor)&&actor!==locked.initiatorId))throw new ForbiddenException('Assigned active, separate synthetic approval actors required; enter configured sponsor staff UUID');
        }
        const now=new Date(),at=now.toISOString();
        const next=transition(prior,{...input,architectureConfirmed:architecture.ready},draft?{revision:draft.revision,data:JSON.parse(draft.payload)}:null,principal.user.id,at,malaysiaDate(now),architecture);
        const payload=JSON.stringify(next);
        if(row){const changed=await em.nativeUpdate(GateDraft,{id:key,revision:input.revision},{payload,revision:next.revision,updatedAt:at});if(changed!==1)throw new ConflictException('Workflow changed');}
        else em.create(GateDraft,{id:key,payload,revision:next.revision,updatedAt:at});
        const changed=await em.nativeUpdate(GateProject,{id,workflowStage:locked.workflowStage,projectStatus:locked.projectStatus},{workflowStage:stageFor(next),projectStatus:next.step==='Execution'?'Execution':'Initiation & Planning'});
        if(changed!==1)throw new ConflictException('Project changed');
        em.create(AuditLog,{action:'gate.synthetic.'+input.action,actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'gate-project',resourceId:id,changes:{before:{step:prior?.step??'Draft',revision:prior?.revision??0},after:{step:next.step,revision:next.revision}},metadata:{synthetic:true,version:next.versions.length,notificationStatus:'not-sent-development-only'}});
        await this.recordNotice(em,locked,next,now);
        await em.flush();
        return {state:next,canSimulate,allowedActions:actorActions(locked,next,principal.user.id,governance,canSimulate)};
      });
    }catch(error){if(error instanceof WorkflowError)throw new ConflictException(error.message);if(error instanceof Error&&/unique constraint|SQLITE_BUSY|database is locked/i.test(error.message))throw new ConflictException('Concurrent workflow change; reload');throw error;}
  }

  async submit(principal: Principal, body: GateSubmission) {
    await this.authorize(principal);
    if (!principal.isSystemAdmin || principal.user.username !== SQLITE_DEV_USERNAME) throw new ForbiddenException('Synthetic initiation permission required');
    const input = GateSubmissionSchema.parse(body);
    const now = new Date();
    const year = Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(now));
    // The unique primary key protects against duplicate IDs even across concurrent writers.
    // A failed transaction allocates no project or audit event; the caller may retry.
    return this.em.fork().transactional(async em => {
      const {master}=await this.masterRecord(em);
      if(input.origin==='Strategy Plan Y2027'&&!eligibleInitiatives(input.portfolio,master.initiatives).some(row=>row.id===input.strategyProjectId))throw new BadRequestException('Strategy project not eligible for portfolio');
      const route = master.routes.find(row => row.portfolio === input.portfolio);
      const lead = input.portfolio === 'Technology' ? principal.user.id : (await this.activeSyntheticStaff(em)).find(user => user.id === route?.staffId)?.id;
      if (!lead) throw new BadRequestException('No active configured Portfolio Lead');
      const prefix = input.portfolio === 'Technology' ? 'TECH-' : 'PRJ-';
      const existing = await em.find(GateProject, { id: { $like: prefix + year + '-%' } });
      const id = nextGateProjectId(input.portfolio, year, existing.map(project => project.id));
      const project = em.create(GateProject, {
        id, ...input, strategyProjectId: input.strategyProjectId ?? null, initiatorId: principal.user.id, proposedLeadId: lead,
        workstreamLeadId: null, productManagerId: null,
        submittedAt: now.toISOString(), projectStatus: 'Initiation & Planning', workflowStage: 'portfolioLead',
      });
      em.create(AuditLog, {
        action: 'gate.project.submitted', actorUserId: principal.user.id, authMethod: principal.auth.method,
        sessionId: principal.auth.sessionId ?? null, resourceType: 'gate-project', resourceId: id,
        changes: { before: null, after: { projectStatus: project.projectStatus, workflowStage: project.workflowStage, portfolio: project.portfolio, proposedLeadId: project.proposedLeadId } },
        metadata: { br: 'BR-059', jira: ['COC-2666', 'COC-2669'], strategyProjectId: input.strategyProjectId ?? null, intendedLeadId: lead, notificationStatus: 'not-sent-development-only' },
      });
      await em.nativeDelete(GateDraft, { id: 'initiation:' + principal.user.id });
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
