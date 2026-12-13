import {BadRequestException,Controller,Get,Post,Query,Res} from '@nestjs/common';
import {ApiExcludeController} from '@nestjs/swagger';
import type {Response} from 'express';
import {z} from 'zod';
import {ZodBody} from '../../common/zod/index.js';
import {AuditResource,Authenticated,CurrentPrincipal} from '../access/decorators.js';
import type {Principal} from '../access/principal.js';
import {ContextSchema} from './tct-commentary.schemas.js';
import {UPLOAD_LIMIT,type UploadInput} from './reporting-upload.js';
import {TctUploadService} from './tct-upload.service.js';
const Input=ContextSchema.extend({filename:z.string().min(1).max(200),content:z.string().min(1).max(Math.ceil(UPLOAD_LIMIT/3)*4)});
@ApiExcludeController()
@AuditResource('tct-upload')
@Controller({path:'dev/tct/uploads',version:'1'})
export class TctUploadController {
 constructor(private readonly uploads:TctUploadService){}
 @Get()
 @Authenticated('Read synthetic file intake receipts')
 async list(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Res({passthrough:true}) res:Response){
  const parsed=ContextSchema.safeParse(query);if(!parsed.success)throw new BadRequestException('Invalid context');
  res.set('Cache-Control','no-store');return {items:await this.uploads.list(principal,parsed.data)};
 }
 @Post()
 @Authenticated('Receive an original synthetic reporting file')
 async receive(@CurrentPrincipal() principal:Principal,@ZodBody(Input) input:UploadInput,@Res({passthrough:true}) res:Response){
  res.set('Cache-Control','no-store');res.set('X-BR-ID','BR-051');return this.uploads.receive(principal,input);
 }
}
