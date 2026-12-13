import { Controller, ForbiddenException, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { Authenticated, CurrentPrincipal, AuditResource } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import { BR_CATALOGUE, type BrTraceEntry } from './br-catalogue.js';
import { canPrepareAiUpdate } from '../tct/domain/br55-ai-update-readiness.js';

const BR55_PREVIEW = {
  uiPath: '/dev/br/tct/BR-055/readiness',
  apiPath: '/api/v1/dev/traceability/BR-055/readiness',
  label: 'AI update readiness (synthetic policy preview)',
};

function implementationLinks(entry: BrTraceEntry) {
  return entry.taskIds.map(jiraId => {
    const implemented = entry.domainJiraIds.includes(jiraId);
    return {
      jiraId,
      status: implemented ? 'domain-policy-only' : 'pending',
      sourcePath: implemented ? entry.sourcePath : null,
      preview: implemented && entry.brId === 'BR-055' ? BR55_PREVIEW : null,
    };
  });
}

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
    return { ...entry, implementationLinks: implementationLinks(entry),
      preview: entry.brId === 'BR-055' ? BR55_PREVIEW : null };
  }

  @Get('BR-055/readiness')
  @Authenticated('Evaluate BR-055 isolated policy on fixed synthetic test inputs')
  readiness(@CurrentPrincipal() principal: Principal, @Res({ passthrough: true }) res: Response) {
    this.authorize(principal);
    const entry = BR_CATALOGUE.find(item => item.brId === 'BR-055')!;
    res.set('Cache-Control', 'no-store');
    res.set('X-BR-ID', entry.brId);
    res.set('X-JIRA-IDs', entry.domainJiraIds.join(', '));
    res.set('X-Traceability-Status', 'synthetic-policy-execution');
    const cases = [
      { enabled: true, sourceVerified: true, targetsDefined: true, section: '3/5' },
      { enabled: true, sourceVerified: true, targetsDefined: true, section: '4/5' },
      { enabled: false, sourceVerified: true, targetsDefined: true, section: '3/5' },
      { enabled: true, sourceVerified: false, targetsDefined: true, section: '4/5' },
      { enabled: true, sourceVerified: true, targetsDefined: false, section: '3/5' },
      { enabled: true, sourceVerified: true, targetsDefined: true, section: '1/5' },
    ];
    return {
      brId: entry.brId, jiraIds: entry.domainJiraIds, sourcePath: entry.sourcePath,
      mode: 'synthetic-policy-execution',
      cases: cases.map(item => ({ ...item, allowed: canPrepareAiUpdate(item.enabled, item.sourceVerified, item.targetsDefined, item.section) })),
    };
  }
}
