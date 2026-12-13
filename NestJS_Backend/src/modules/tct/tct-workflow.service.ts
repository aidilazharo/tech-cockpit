import {EntityManager} from '@mikro-orm/postgresql';
import {BadRequestException,ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import type {Principal} from '../access/principal.js';
import {User} from '../identity/user.entity.js';
import {AuditLog} from '../audit/audit-log.entity.js';
import {dashboardAllowed,dashboardRole,principalDashboardIdentity,workflowActionAllowed,type DashboardAction,type DashboardRole} from './dashboard-access.js';
import {validContext} from './tct-reporting-options.js';
import {RequestValidationException} from '../../common/zod/zod-validation.pipe.js';
import {GateProject} from '../gate/gate-project.entity.js';
import {localPmoSource, mapLocalPmoSelection} from './local-pmo-adapter.js';
import {TctUpload} from './tct-upload.entity.js';
import {decodeOriginalTemplate} from './original-template.js';
import {TctWorkflow} from './tct-workflow.entity.js';
import {blank,transition,WorkflowError,workflowIssues,type Context,type Snapshot,type Command,type VerifiedFile} from './reporting-workflow.js';
@Injectable()
export class TctWorkflowService{
 constructor(private readonly em:EntityManager){}
 private async authorize(principal:Principal,context:Context,action:DashboardAction):Promise<DashboardRole>{
  const {user}=principal;const role=dashboardRole(principalDashboardIdentity(principal));
  if(!dashboardAllowed(role,action)||!await this.em.fork().findOne(User,{id:user.id,username:user.username,status:'active',isExternal:false}))throw new ForbiddenException('Active synthetic reporting assignment required');
  if(!validContext(context))throw new BadRequestException('Unknown reporting context');return role;
 }
 private projection(snapshot:Snapshot,role:DashboardRole):Snapshot{return role==='admin'?snapshot:{year:snapshot.year,month:snapshot.month,function:snapshot.function,revision:snapshot.revision,rows:snapshot.rows,actor:snapshot.actor,updatedAt:snapshot.updatedAt};}
 async read(principal:Principal,context:Context){const role=await this.authorize(principal,context,'read-draft');const row=await this.em.fork().findOne(TctWorkflow,context,{orderBy:{revision:'desc'}});return this.projection(row?JSON.parse(row.payload) as Snapshot:blank(context),role)}
 async pmoSource(principal:Principal,context:Context){await this.authorize(principal,context,'govern');const projects=await this.em.fork().find(GateProject,{initiatorId:principal.user.id},{orderBy:{submittedAt:'desc',id:'desc'}});return {items:localPmoSource(projects,context)};}
 async version(principal:Principal,context:Context,revision:number){await this.authorize(principal,context,'govern');if(!Number.isSafeInteger(revision)||revision<1)throw new BadRequestException('Invalid revision');const row=await this.em.fork().findOne(TctWorkflow,{...context,revision});if(!row)throw new NotFoundException('Reporting revision not found');return JSON.parse(row.payload) as Snapshot}
 async write(principal:Principal,context:Context,cmd:Command){
  const role=await this.authorize(principal,context,'read-draft');
  if(!workflowActionAllowed(role,cmd?.action))throw new ForbiddenException('Reporting action outside assigned development role');
  try{return await this.em.fork().transactional(async em=>{
   const row=await em.findOne(TctWorkflow,context,{orderBy:{revision:'desc'}});
   const before=row?JSON.parse(row.payload) as Snapshot:blank(context);
   let file:VerifiedFile|undefined;
   if(cmd?.action==='upload'&&cmd.receiptId!==undefined){
    if(typeof cmd.receiptId!=='string'||!/^[-a-f0-9]{36}$/i.test(cmd.receiptId))throw new BadRequestException('Invalid receipt identifier');
    const original=await em.findOne(TctUpload,{...context,id:cmd.receiptId,actor:principal.user.id});
    if(!original)throw new NotFoundException('Original file not found in this reporting context');
    file={id:original.id,filename:original.filename,csv:decodeOriginalTemplate(original.filename,original.content)};
   }
   let effective=cmd;
   if(cmd.action==='pmo-local'){
    const projects=await em.find(GateProject,{initiatorId:principal.user.id});
    const mapped=mapLocalPmoSelection(localPmoSource(projects,context),cmd.selection,context,cmd.reference);
    if(!mapped)throw new ConflictException('Invalid or changed PMO source selection; reload before import');
    effective={...cmd,action:'pmo',projects:mapped};
   }
   const after=transition(before,effective,principal.user.id,new Date().toISOString(),file);
   const id=JSON.stringify([context.year,context.month,context.function,after.revision]);
   em.create(TctWorkflow,{id,...context,revision:after.revision,payload:JSON.stringify(after)});
   em.create(AuditLog,{action:'tct.workflow.'+cmd.action,actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'tct-workflow',resourceId:id.slice(0,100),changes:{before:{revision:before.revision},after:{revision:after.revision}},metadata:{synthetic:true,context,reason:typeof cmd.reason==='string'?cmd.reason.slice(0,1000):null,reference:typeof cmd.reference==='string'?cmd.reference.slice(0,200):null,section:cmd.section??null,summaryVersion:cmd.summaryVersion??null}});
   await em.flush();return this.projection(after,role);
  })}catch(error){if(error instanceof WorkflowError)throw new RequestValidationException(workflowIssues(error));if(error instanceof Error&&/unique constraint|SQLITE_BUSY|database is locked/i.test(error.message))throw new ConflictException('Concurrent report update');throw error}
 }
}
