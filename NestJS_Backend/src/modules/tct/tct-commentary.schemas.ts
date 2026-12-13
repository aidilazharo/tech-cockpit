import { z } from 'zod';
import { FUNCTIONS, LAYOUT } from './tct-reporting-options.js';
export { LAYOUT, reportingOptions, validContext } from './tct-reporting-options.js';

export const ContextSchema = z.strictObject({ year: z.string().regex(/^\d{4}$/), month: z.string().regex(/^(0[1-9]|1[0-2])$/), function: z.enum(FUNCTIONS) });
export type ReportingContext = z.infer<typeof ContextSchema>;
export const CommentaryInputSchema = ContextSchema.extend({
  section: z.enum(['1/5', '3/5', '4/5']),
  card: z.string().min(1).max(60),
  text: z.string().max(10000),
  revision: z.number().int().nonnegative(),
}).refine(input => LAYOUT.some(group => group.editable && group.section === input.section && group.cards.some(card => card.id === input.card)), { path: ['card'], message: 'Unknown editable commentary card' });
export type CommentaryInput = z.infer<typeof CommentaryInputSchema>;

export function commentaryKey(context: ReportingContext, section: string, card: string) {
  return [context.year, context.month, context.function, section, card].join('|');
}
