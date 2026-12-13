import {randomUUID} from 'node:crypto';
import {EntityManager} from '@mikro-orm/postgresql';
import {BadRequestException,ForbiddenException,Injectable} from '@nestjs/common';
import type {Principal} from '../access/principal.js';
import {User} from '../identity/user.entity.js';
import {AuditLog} from '../audit/audit-log.entity.js';
import {syntheticReportingIdentityAllowed} from './domain/synthetic-reporting-access.js';
import {TctUpload} from './tct-upload.entity.js';
import {makeReceipt,type UploadInput,type UploadContext,type UploadReceipt} from './reporting-upload.js';
import {validContext} from './tct-reporting-options.js';
function receipt(row:TctUpload):UploadReceipt{return {id:row.id,year:row.year,month:row.month,function:row.function,filename:row.filename,size:row.size,actor:row.actor,receivedAt:row.receivedAt,state:'Received - mapping pending'}}
@Injectable()
export class TctUploadService {
 constructor(private readonly em:EntityManager){}
 private async authorize(principal:Principal){
  const {user,auth,isSystemAdmin}=principal;
  if(!syntheticReportingIdentityAllowed({username:user.username,isExternal:user.isExternal,isSystemAdmin,authMethod:auth.method})||!await this.em.fork().findOne(User,{id:user.id,username:'sqlite-dev-admin',status:'active',isExternal:false}))throw new ForbiddenException('Active synthetic administrator required');
 }
 async list(principal:Principal,context:UploadContext){
  await this.authorize(principal);if(!validContext(context))throw new BadRequestException('Unknown reporting context');
  return (await this.em.fork().find(TctUpload,{...context,actor:principal.user.id},{orderBy:{receivedAt:'desc',id:'desc'},limit:100})).map(receipt);
 }
 async receive(principal:Principal,input:UploadInput){
  await this.authorize(principal);if(!validContext(input))throw new BadRequestException('Unknown reporting context');
  const record=makeReceipt(input,randomUUID(),principal.user.id,new Date().toISOString());
  if(!record)throw new BadRequestException('Invalid or unsupported file');
  return this.em.fork().transactional(async em=>{
   const {state,...data}=record;void state;
   em.create(TctUpload,{...data,content:input.content});
   em.create(AuditLog,{action:'tct.upload.received',actorUserId:principal.user.id,authMethod:principal.auth.method,sessionId:principal.auth.sessionId??null,resourceType:'tct-upload',resourceId:record.id,changes:{before:null,after:record},metadata:{br:'BR-051',jira:['COC-2588','COC-2589'],synthetic:true}});
   await em.flush();return record;
  });
 }
}
