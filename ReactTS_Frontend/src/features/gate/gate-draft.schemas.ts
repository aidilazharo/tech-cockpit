import { z } from 'zod';

const date = z.union([z.literal(''), z.iso.date()]);
export const InitiationData = z.strictObject({
  title: z.string().max(200), overview: z.string().max(10000), portfolio: z.enum(['Agency Distribution','Partnership Distribution','Corporate Solution','Health and Claims','Marketing','Operations','Technology','Risk and Compliance','Finance and Actuarial']),
  origin: z.enum(['New Initiative', 'Strategy Plan Y2027']).optional(), strategyProjectId: z.string().max(100).optional(),
});
export const COST_CATEGORIES=['Salaries and Employee Benefits','Depreciation and Amortisation','Rent and Related','Corporate Advertising','Travel','Professional and Consulting Fees','Information Technology and related','Other Operating Expenses','Inter-company Fees'] as const;
const amount=z.number().finite().min(0).max(1e8);
export const CostRow=z.strictObject({id:z.uuid(),description:z.string().max(500),category:z.enum(COST_CATEGORIES),subcategory:z.string().max(100),method:z.enum(['Daily Rate','Monthly Rate','Annual License','Fixed Amount']),currency:z.enum(['MYR','USD','RMB']),fx:amount,classification:z.enum(['CAPEX','OPEX']),year:z.number().int().min(1900).max(9994),quantity:amount,quantityType:z.enum(['Headcount','License','Subscription','Instance','Server','Other']),rate:amount,startMonth:z.string().regex(/^(?:|\d{4}-(?:0[1-9]|1[0-2]))$/),endMonth:z.string().regex(/^(?:|\d{4}-(?:0[1-9]|1[0-2]))$/),days:z.number().int().min(0).max(3660),terms:z.number().int().min(1).max(5),continuing:z.boolean(),remark:z.string().max(2000),evidence:z.string().max(2000)});
export const RecurringRow=z.strictObject({id:z.uuid(),side:z.enum(['Pre','Post']),description:z.string().max(500),method:z.enum(['Daily Rate','Monthly Rate','Annual Cost','Fixed Amount by Year']),quantity:amount,rate:amount,periods:amount,increment:z.number().finite().min(-100).max(100),overrides:z.array(amount.nullable()).length(5)});
export type CostRow=z.infer<typeof CostRow>;export type RecurringRow=z.infer<typeof RecurringRow>;

export const ApprovalData = z.strictObject({
  overview: z.string().max(10000), programme: z.enum(['', 'TDA 2.0', 'ROP']), category: z.string().max(100),
  sponsor: z.string().max(200), businessOwner: z.string().max(200), businessProductOwner: z.string().max(200),
  costCentre: z.string().max(100), start: date, end: date,
  implementationCosts:z.array(CostRow).max(100).default([]),contingencyPercent:z.number().finite().min(0).max(5).default(5),contingencyReason:z.string().max(2000).default(''),recurringAnswer:z.enum(['','Yes','No']).default(''),recurringCosts:z.array(RecurringRow).max(100).default([]),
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
