import { z } from 'zod';

/** Input shape only. The service validates configured routing and strategy eligibility before persistence. */
export const PORTFOLIOS = ['Agency Distribution', 'Partnership Distribution', 'Corporate Solution',
  'Health and Claims', 'Marketing', 'Operations', 'Technology', 'Risk and Compliance', 'Finance and Actuarial'] as const;
export const GateSubmissionSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  overview: z.string().trim().min(1).max(10000),
  portfolio: z.enum(PORTFOLIOS),
  origin: z.enum(['New Initiative', 'Strategy Plan Y2027']),
  strategyProjectId: z.string().trim().min(1).max(100).optional(),
}).refine(value => value.origin === 'Strategy Plan Y2027' ? !!value.strategyProjectId : value.strategyProjectId === undefined, { message: 'Select an eligible strategy project only for Strategy Plan Y2027' });
export type GateSubmission = z.infer<typeof GateSubmissionSchema>;
export const GateProjectIdSchema = z.string().regex(/^(TECH|PRJ)-\d{4}-\d{6}$/);

/** ID allocation uses the submission year in Malaysia and a unique six-digit sequence. */
export function nextTechnologyProjectId(year: number, existing: readonly string[]): string {
  return nextGateProjectId('Technology', year, existing);
}

export function nextGateProjectId(portfolio: string, year: number, existing: readonly string[]): string {
  const prefix = (portfolio === 'Technology' ? 'TECH-' : 'PRJ-') + year + '-';
  if (!Number.isInteger(year) || year < 1000 || year > 9999) throw new Error('Invalid submission year');
  let last = 0;
  for (const id of existing) {
    if (id.startsWith(prefix) && GateProjectIdSchema.safeParse(id).success) last = Math.max(last, Number(id.slice(-6)));
  }
  if (last >= 999999) throw new Error('Project ID range exhausted');
  return prefix + String(last + 1).padStart(6, '0');
}

export const GateTeamSchema = z.strictObject({ workstreamLeadId: z.uuid(), productManagerId: z.uuid() });
export type GateTeam = z.infer<typeof GateTeamSchema>;

export const GateLeadSchema = z.strictObject({ leadId: z.uuid() });
export type GateLead = z.infer<typeof GateLeadSchema>;

/** Explicit opt-in synthetic master data. No enterprise names or project records in source. */
export const GateMasterSchema = z.strictObject({
  routes: z.array(z.strictObject({ portfolio: z.enum(PORTFOLIOS).exclude(['Technology']), staffId: z.uuid() })).max(8),
  initiatives: z.array(z.strictObject({ id: z.string().min(1).max(100), title: z.string().min(1).max(200), portfolioId: z.enum(PORTFOLIOS), year: z.number().int(), approved: z.boolean(), mappingVerified: z.boolean() })).max(1000),
}).refine(m => new Set(m.routes.map(x => x.portfolio)).size === m.routes.length && new Set(m.initiatives.map(x => x.id)).size === m.initiatives.length, { message: 'Duplicate route or initiative identity' });
export function readGateMaster(raw: string | undefined) {
  if (!raw) return { routes: [], initiatives: [] } as z.infer<typeof GateMasterSchema>;
  return GateMasterSchema.parse(JSON.parse(raw));
}
