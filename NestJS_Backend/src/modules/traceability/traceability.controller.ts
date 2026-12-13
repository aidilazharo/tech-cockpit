import { Controller, ForbiddenException, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { Authenticated, CurrentPrincipal, AuditResource } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import { BR_CATALOGUE } from './br-catalogue.js';

/** Only registered by SqliteDevModule. Read-only implementation inventory, not a business workflow. */
@ApiExcludeController()
@AuditResource('dev-traceability')
@Controller({ path: 'dev/traceability', version: '1' })
export class TraceabilityController {
  private authorize(principal: Principal): void {
    if (!principal.isSystemAdmin || principal.user.username !== SQLITE_DEV_USERNAME) {
      throw new ForbiddenException('Development administrator required.');
    }
  }

  @Get()
  @Authenticated('Read the synthetic development implementation inventory')
  list(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    this.authorize(principal);
    res.set('Cache-Control', 'no-store');
    res.set('X-Traceability-Status', 'catalogue-only');
    return { items: BR_CATALOGUE };
  }

  @Get(':brId')
  @Authenticated('Inspect a documented domain-policy implementation reference')
  detail(@CurrentPrincipal() principal: Principal, @Param('brId') brId: string, @Res({ passthrough: true }) res: Response) {
    this.authorize(principal);
    const entry = BR_CATALOGUE.find(item => item.brId === brId);
    if (!entry) throw new NotFoundException('BR not found');
    res.set('Cache-Control', 'no-store');
    res.set('X-BR-ID', entry.brId);
    res.set('X-JIRA-IDs', entry.domainJiraIds.join(', '));
    res.set('X-Traceability-Status', 'domain-policy-reference-only');
    return entry;
  }
}
