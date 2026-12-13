import { Controller, ForbiddenException, Get, NotFoundException, Param, Query, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Response } from 'express';
import { Authenticated, CurrentPrincipal, AuditResource } from '../access/decorators.js';
import type { Principal } from '../access/principal.js';
import { SQLITE_DEV_USERNAME } from '../../database/sqlite-runtime.js';
import { BR_CATALOGUE, type BrTraceEntry } from './br-catalogue.js';
import { evaluateMvp1aEligibility } from '../gate/domain/lifecycle.js';
import { canPrepareAiUpdate } from '../tct/domain/br55-ai-update-readiness.js';

const BR55_PREVIEW = {
  uiPath: '/dev/tct/ai-readiness',
  apiPath: '/api/v1/dev/traceability/BR-055/readiness',
  label: 'AI update readiness (synthetic policy preview)',
};

const BR57_PREVIEW = {
  uiPath: '/dev/gate/project-eligibility',
  apiPath: '/api/v1/dev/traceability/BR-057/eligibility',
  label: 'Project eligibility (policy preview)',
};

// Explicit partial implementation evidence; these links do not assert Jira completion.
const GATE_PROJECTS = { uiPath: '/dev/gate/projects', apiPath: '/api/v1/dev/gate/projects', label: 'My Projects / Project Submission (partial development workflow)' };
const TCT_REPORTING = { uiPath: '/dev/tct/tech-to-enterprise', apiPath: '/api/v1/dev/tct/commentary/options', label: 'Tech-to-Enterprise View (partial development reporting)' };
const BUSINESS_LINKS: Record<string, { jiraIds: string[]; destination: typeof GATE_PROJECTS; source: string }> = {
  'BR-058': { jiraIds: ['COC-2658', 'COC-2660'], destination: GATE_PROJECTS, source: 'NestJS_Backend/src/modules/gate/gate-projects.controller.ts' },
  'BR-059': { jiraIds: ['COC-2666', 'COC-2669'], destination: GATE_PROJECTS, source: 'NestJS_Backend/src/modules/gate/gate-projects.controller.ts' },
  'BR-060': { jiraIds: ['COC-2675', 'COC-2677', 'COC-2680', 'COC-2681'], destination: GATE_PROJECTS, source: 'NestJS_Backend/src/modules/gate/gate-projects.controller.ts' },
  'BR-050': { jiraIds: ['COC-2579', 'COC-2580', 'COC-2582'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/tct-commentary.controller.ts' },
  'BR-052': { jiraIds: ['COC-2602', 'COC-2604'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/tct-commentary.service.ts' },
  'BR-075': { jiraIds: ['COC-2824'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/domain/synthetic-reporting-access.ts' },
  'BR-053': { jiraIds: ['COC-2610'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/tct-commentary.controller.ts' },
  'BR-074': { jiraIds: ['COC-2809', 'COC-2813'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/tct-commentary.controller.ts' },
  'BR-077': { jiraIds: ['COC-2845', 'COC-2846', 'COC-2848'], destination: TCT_REPORTING, source: 'NestJS_Backend/src/modules/tct/tct-commentary.controller.ts' },
};

function implementationLinks(entry: BrTraceEntry) {
  return entry.taskIds.map(jiraId => {
    const business = BUSINESS_LINKS[entry.brId];
    if (business?.jiraIds.includes(jiraId)) return { jiraId, status: 'partial-business-implementation', sourcePath: business.source, preview: business.destination };
    const implemented = entry.domainJiraIds.includes(jiraId);
    return {
      jiraId,
      status: implemented ? 'domain-policy-only' : 'pending',
      sourcePath: implemented ? entry.sourcePath : null,
      preview: implemented && entry.brId === 'BR-055' ? BR55_PREVIEW :
        entry.brId === 'BR-057' && jiraId === 'COC-2646' ? BR57_PREVIEW : null,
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
    const business = BUSINESS_LINKS[entry.brId];
    return { ...entry, implementationStatus: business ? 'partial-business-implementation' : entry.implementationStatus, implementationLinks: implementationLinks(entry),
      preview: business ? business.destination : entry.brId === 'BR-055' ? BR55_PREVIEW : entry.brId === 'BR-057' ? BR57_PREVIEW : null };
  }

  @Get('BR-057/eligibility')
  @Authenticated('Evaluate MVP1a cost eligibility without changing project state')
  eligibility(@CurrentPrincipal() principal: Principal, @Query('totalMyr') raw: unknown, @Res({ passthrough: true }) res: Response) {
    this.authorize(principal);
    const totalMyr = typeof raw === 'string' && raw.length <= 64 ? raw : null;
    res.set('Cache-Control', 'no-store');
    res.set('X-BR-ID', 'BR-057');
    res.set('X-JIRA-IDs', 'COC-2646');
    res.set('X-Traceability-Status', 'synthetic-policy-execution');
    return { totalMyr, eligibility: evaluateMvp1aEligibility(totalMyr) };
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
