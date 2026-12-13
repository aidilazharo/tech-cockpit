import {BadRequestException,Controller,Get,Put,Query,Res,Param} from '@nestjs/common';
import {ApiExcludeController} from '@nestjs/swagger';
import type {Response} from 'express';
import {z} from 'zod';
import {ZodBody} from '../../common/zod/index.js';
import {AuditResource,Authenticated,CurrentPrincipal} from '../access/decorators.js';
import type {Principal} from '../access/principal.js';
import {ContextSchema} from './tct-commentary.schemas.js';
import type {Command} from './reporting-workflow.js';
import {TctWorkflowService} from './tct-workflow.service.js';
const Input=z.custom<Command>(value=>!!value&&typeof value==='object'&&!Array.isArray(value));
function parseContext(query:unknown){const result=ContextSchema.safeParse(query);if(!result.success)throw new BadRequestException('Invalid context');return result.data}
@ApiExcludeController()
@AuditResource('tct-workflow')
@Controller({path:'dev/tct/workflow',version:'1'})
export class TctWorkflowController{
 constructor(private readonly service:TctWorkflowService){}
 @Get()
 @Authenticated('Read synthetic reporting data')
 async read(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Res({passthrough:true}) res:Response){res.set('Cache-Control','no-store');return this.service.read(principal,parseContext(query))}
 @Get('pmo-source')
 @Authenticated('Read owned synthetic PMO source projects for reporting')
 async pmoSource(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Res({passthrough:true}) res:Response){res.set('Cache-Control','no-store');return this.service.pmoSource(principal,parseContext(query))}
 @Get('versions/:revision')
 @Authenticated('Read a retained synthetic reporting revision')
 async version(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Param('revision') raw:string,@Res({passthrough:true}) res:Response){if(!/^[1-9]\d*$/.test(raw))throw new BadRequestException('Invalid revision');res.set('Cache-Control','no-store');return this.service.version(principal,parseContext(query),Number(raw))}
 @Put()
 @Authenticated('Update synthetic reporting data')
 async write(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@ZodBody(Input) cmd:Command,@Res({passthrough:true}) res:Response){res.set('Cache-Control','no-store');res.set('X-BR-ID','BR-076');return this.service.write(principal,parseContext(query),cmd)}
}
