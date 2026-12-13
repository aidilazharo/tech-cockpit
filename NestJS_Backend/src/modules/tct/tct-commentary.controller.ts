import { BadRequestException, Controller, Get, Put, Query, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { ZodBody } from '../../common/zod/index.js';
import { AuditResource, Authenticated, CurrentPrincipal } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import { CommentaryInputSchema, ContextSchema, type CommentaryInput } from './tct-commentary.schemas.js';
import { TctCommentaryService } from './tct-commentary.service.js';

function trace(res: Response, br: string, jira: string) {
  res.set('Cache-Control', 'no-store');
  res.set('X-BR-ID', br);
  res.set('X-JIRA-IDs', jira);
  res.set('X-Traceability-Status', 'partial-business-implementation');
}
@ApiExcludeController()
@AuditResource('tct-commentary')
@Controller({ path: 'dev/tct/commentary', version: '1' })
export class TctCommentaryController {
  constructor(private readonly commentary: TctCommentaryService) {}

  @Get('options')
  @Authenticated('Load synthetic TCT reporting choices and fixed dashboard headings')
  async options(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    const options = await this.commentary.options(principal);
    trace(res, 'BR-053, BR-074, BR-077', 'COC-2610, COC-2809, COC-2845');
    return options;
  }

  @Get('published')
  @Authenticated('Read only published synthetic reporting projections')
  async published(@CurrentPrincipal() principal:Principal,@Query() query:unknown,@Res({passthrough:true}) res:Response){const parsed=ContextSchema.safeParse(query);if(!parsed.success)throw new BadRequestException('Invalid reporting context');trace(res,'BR-075, BR-078, BR-084','COC-2824, COC-2856, COC-2928');return this.commentary.published(principal,parsed.data);}

  @Get()
  @Authenticated('Read synthetic TCT commentary for selected reporting context')
  async list(@CurrentPrincipal() principal: Principal, @Query() query: unknown, @Res({ passthrough: true }) res: Response) {
    const parsed = ContextSchema.safeParse(query);
    if (!parsed.success) throw new BadRequestException('Invalid reporting context');
    const items = await this.commentary.list(principal, parsed.data);
    trace(res, 'BR-050, BR-052, BR-077', 'COC-2580, COC-2602, COC-2845');
    return { items: items.map(item => ({ section: item.section, card: item.card, text: item.text, revision: item.revision, updatedAt: item.updatedAt })) };
  }

  @Put()
  @Authenticated('Save synthetic TCT commentary without changing fixed dashboard structure')
  async save(@CurrentPrincipal() principal: Principal, @ZodBody(CommentaryInputSchema) input: CommentaryInput, @Res({ passthrough: true }) res: Response) {
    const saved = await this.commentary.save(principal, input);
    if (saved.section === '2/5') trace(res, 'BR-052', 'COC-2602, COC-2604');
    else trace(res, 'BR-050', 'COC-2579, COC-2580, COC-2582');
    return { section: saved.section, card: saved.card, text: saved.text, revision: saved.revision, updatedAt: saved.updatedAt };
  }
}
