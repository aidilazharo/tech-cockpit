import { z } from 'zod';

const date = z.union([z.literal(''), z.iso.date()]);
export const InitiationData = z.strictObject({
  title: z.string().max(200), overview: z.string().max(10000), portfolio: z.enum(['Agency Distribution','Partnership Distribution','Corporate Solution','Health and Claims','Marketing','Operations','Technology','Risk and Compliance','Finance and Actuarial']),
  origin: z.enum(['New Initiative', 'Strategy Plan Y2027']).optional(), strategyProjectId: z.string().max(100).optional(),
});
export const ApprovalData = z.strictObject({
  overview: z.string().max(10000), programme: z.enum(['', 'TDA 2.0', 'ROP']), category: z.string().max(100),
  sponsor: z.string().max(200), businessOwner: z.string().max(200), businessProductOwner: z.string().max(200),
  costCentre: z.string().max(100), start: date, end: date,
  benefitsAnswer: z.enum(['', 'Yes', 'No']), benefitsJustification: z.string().max(10000),
  benefits: z.array(z.strictObject({ id: z.uuid(), type: z.enum(['Financial KPI', 'Operational KPI', 'Others']), summary: z.string().max(10000) })).max(100),
  delivery: z.array(z.strictObject({ id: z.uuid(), activity: z.string().max(1000), pic: z.string().max(200), start: date, end: date, remarks: z.string().max(1000) })).max(100),
}).refine(v => v.benefitsAnswer !== 'No' || v.benefits.length === 0, { message: 'Remove benefits only after confirming No' });
export const InitiationWrite = z.strictObject({ revision: z.number().int().nonnegative().max(2147483646), data: InitiationData });
export const ApprovalWrite = z.strictObject({ revision: z.number().int().nonnegative().max(2147483646), data: ApprovalData });
export const InitiationRecord = z.strictObject({ revision: z.number().int().nonnegative(), updatedAt: z.string().nullable(), data: InitiationData.nullable() });
export const ApprovalRecord = z.strictObject({ revision: z.number().int().nonnegative(), updatedAt: z.string().nullable(), data: ApprovalData.nullable() });
export type InitiationWrite = z.infer<typeof InitiationWrite>;
export type ApprovalWrite = z.infer<typeof ApprovalWrite>;
export type ApprovalData = z.infer<typeof ApprovalData>;
export type InitiationData = z.infer<typeof InitiationData>;
