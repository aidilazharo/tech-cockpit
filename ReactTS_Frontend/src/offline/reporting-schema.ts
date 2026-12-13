import { z } from 'zod';
import { validNarrative } from '../../../NestJS_Backend/src/modules/tct/narrative';
import { FUNCTIONS, isEditableCommentaryCard } from '../../../NestJS_Backend/src/modules/tct/tct-reporting-options';
export { reportingOptions, validContext } from '../../../NestJS_Backend/src/modules/tct/tct-reporting-options';

export const ContextSchema = z.strictObject({ year: z.string().regex(/^\d{4}$/), month: z.string().regex(/^(0[1-9]|1[0-2])$/), function: z.enum(FUNCTIONS) });
export type ReportingContext = z.infer<typeof ContextSchema>;
export const CommentaryInputSchema = ContextSchema.extend({
  section: z.enum(['1/5', '2/5', '3/5', '4/5']),
  card: z.string().min(1).max(60),
  text: z.string().max(10000).refine(validNarrative),
  revision: z.number().int().nonnegative(),
}).refine(input => isEditableCommentaryCard(input.section, input.card), { path: ['card'], message: 'Unknown editable commentary card' });
export type CommentaryInput = z.infer<typeof CommentaryInputSchema>;

