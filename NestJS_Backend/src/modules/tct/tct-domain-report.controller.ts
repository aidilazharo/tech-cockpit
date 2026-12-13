import { BadRequestException, Controller, Get, Put, Query, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { z } from 'zod';
import { ZodBody } from '../../common/zod/index.js';
import { AuditResource, Authenticated, CurrentPrincipal } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import { validInput, type ReportInput } from './domain-reporting.js';
import { TctDomainReportService } from './tct-domain-report.service.js';
const Period = z.strictObject({year:z.string().regex(/^\d{4}$/),month:z.string().regex(/^(0[1-9]|1[0-2])$/)});
const Input = z.custom<ReportInput>(validInput);
@ApiExcludeController()
@AuditResource('tct-domain-report')
@Controller({path:'dev/tct/domains',version:'1'})
export class TctDomainReportController {
  constructor(private readonly reports:TctDomainReportService) {}
  @Get('options')
  @Authenticated('Load synthetic domain capabilities and reporting choices')
  async options(@CurrentPrincipal() principal:Principal,@Res({passthrough:true}) res:Response){res.set('Cache-Control','no-store');return this.reports.options(principal);}
  @Get()
  @Authenticated('Read synthetic domain reports')
  async list(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Res({passthrough:true}) res:Response) {
    const parsed=Period.safeParse(query);
    if(!parsed.success) throw new BadRequestException('Invalid period');
    res.set('Cache-Control','no-store');
    return {items:await this.reports.list(principal,parsed.data.year,parsed.data.month)};
  }
  @Put()
  @Authenticated('Save synthetic domain report version')
  async save(@CurrentPrincipal() principal:Principal,@ZodBody(Input) input:ReportInput,@Res({passthrough:true}) res:Response) {
    res.set('Cache-Control','no-store'); res.set('X-BR-ID','BR-056, BR-081'); res.set('X-JIRA-IDs','COC-2641, COC-2643, COC-2889, COC-2891, COC-2895, COC-2900');
    return this.reports.save(principal,input);
  }
}
