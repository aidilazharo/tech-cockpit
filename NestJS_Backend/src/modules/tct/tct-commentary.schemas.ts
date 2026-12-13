import { z } from 'zod';
import { selectReportingContext } from './domain/br53-reporting-choices.js';
import { reportingFilter } from './domain/br77-filter-context.js';

export const LAYOUT = [
  { section: '1/5', title: 'Enterprise Outcomes', editable: true, cards: [
    { id: 'investment', label: 'Investment' }, { id: 'vonb', label: 'VONB' },
    { id: 'opex', label: 'OPEX Savings' }, { id: 'claims', label: 'Claims Savings' },
  ] },
  { section: '2/5', title: 'Technology Performance', editable: false, cards: [
    { id: 'innovation', label: 'Innovation and Adoption' }, { id: 'availability', label: 'Critical-System Availability' },
    { id: 'integration', label: 'Enterprise Integration' }, { id: 'expense', label: 'Technology Expense' },
    { id: 'legacy', label: 'Legacy Modernisation' },
  ] },
  { section: '3/5', title: 'Enterprise commentary', editable: true, cards: [
    { id: 'distribution', label: 'Distribution' }, { id: 'customer', label: 'Customer' },
    { id: 'operations', label: 'Operations and Employee' }, { id: 'healthcare', label: 'Healthcare' },
  ] },
  { section: '4/5', title: 'Technology capabilities', editable: true, cards: [
    { id: 'data-ai', label: 'Data and AI' }, { id: 'resilience', label: 'Resilience' },
    { id: 'tech-security', label: 'Technology and Security' }, { id: 'governance-financial', label: 'Governance and Financial' },
  ] },
] as const;

const FUNCTIONS = ['All', 'Agency Distribution', 'Partnership Distribution', 'Corporate Solution', 'Technology',
  'Marketing', 'Operations', 'Health and Claims', 'Finance and Actuarial', 'Risk and Compliance',
  'Distribution', 'Customer', 'Healthcare'] as const;
export const ContextSchema = z.strictObject({ year: z.string().regex(/^\d{4}$/), month: z.string().regex(/^(0[1-9]|1[0-2])$/), function: z.enum(FUNCTIONS) });
export type ReportingContext = z.infer<typeof ContextSchema>;
export const CommentaryInputSchema = ContextSchema.extend({
  section: z.enum(['1/5', '3/5', '4/5']),
  card: z.string().min(1).max(60),
  text: z.string().max(10000),
  revision: z.number().int().nonnegative(),
}).refine(input => LAYOUT.some(group => group.editable && group.section === input.section && group.cards.some(card => card.id === input.card)), { path: ['card'], message: 'Unknown editable commentary card' });
export type CommentaryInput = z.infer<typeof CommentaryInputSchema>;

export function reportingOptions(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit' }).formatToParts(now);
  const year = parts.find(part => part.type === 'year')!.value;
  const month = parts.find(part => part.type === 'month')!.value;
  return { years: Array.from({ length: 4 }, (_, index) => String(Number(year) - 2 + index)),
    months: Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0')),
    functions: [...FUNCTIONS], baseline: { year, month, function: 'All' as const }, layout: LAYOUT };
}
export function validContext(context: ReportingContext) {
  const options = reportingOptions();
  return selectReportingContext(context.year, context.function, options.years, options.functions) !== null &&
    reportingFilter(context, options) !== null;
}
export function commentaryKey(context: ReportingContext, section: string, card: string) {
  return [context.year, context.month, context.function, section, card].join('|');
}
