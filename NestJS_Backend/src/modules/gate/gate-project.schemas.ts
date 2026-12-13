import { z } from 'zod';

/** BR-059 / COC-2666, COC-2669: only the confirmed Technology New Initiative route is enabled.
 * Other portfolios require configured lead routing; Strategy Plan requires verified source mappings.
 */
export const PORTFOLIOS = ['Agency Distribution', 'Partnership Distribution', 'Corporate Solution',
  'Health and Claims', 'Marketing', 'Operations', 'Technology', 'Risk and Compliance', 'Finance and Actuarial'] as const;
export const GateSubmissionSchema = z.strictObject({
  title: z.string().trim().min(1).max(200),
  overview: z.string().trim().min(1).max(10000),
  portfolio: z.literal('Technology'),
  origin: z.literal('New Initiative'),
});
export type GateSubmission = z.infer<typeof GateSubmissionSchema>;
export const GateProjectIdSchema = z.string().regex(/^TECH-\d{4}-\d{6}$/);

/** ID allocation uses the submission year in Malaysia and a unique six-digit sequence. */
export function nextTechnologyProjectId(year: number, existing: readonly string[]): string {
  const prefix = 'TECH-' + year + '-';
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
