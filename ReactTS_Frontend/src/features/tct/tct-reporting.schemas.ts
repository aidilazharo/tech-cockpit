import { z } from 'zod'
import { matchesFixedReportingLayout } from '../../../../NestJS_Backend/src/modules/tct/tct-reporting-options'

import { reportingFilter } from '../../../../NestJS_Backend/src/modules/tct/domain/br77-filter-context'

const Year = z.string().regex(/^\d{4}$/)
const Month = z.string().regex(/^(0[1-9]|1[0-2])$/)
const FunctionId = z.string().min(1).max(100).refine(value => value === value.trim())
export const ContextSchema = z.object({ year: Year, month: Month, function: FunctionId })
const unique = (values: string[]) => new Set(values).size === values.length
export type Context = z.infer<typeof ContextSchema>
const CardSchema = z.object({ id: z.string(), label: z.string() })
const GroupSchema = z.object({ section: z.enum(['1/5', '2/5', '3/5', '4/5']), title: z.string(), editable: z.boolean(), cards: z.array(CardSchema) })
export const OptionsSchema = z.object({ years: z.array(Year).min(1).refine(unique), months: z.array(Month).min(1).refine(unique), functions: z.array(FunctionId).min(1).refine(unique), baseline: ContextSchema, layout: z.array(GroupSchema) })
  .refine(options => matchesFixedReportingLayout(options.layout), 'Unexpected fixed dashboard structure')
  .refine(options => reportingFilter(options.baseline, options) !== null, 'Reset baseline is outside the configured reference data')
export type ReportingOptions = z.infer<typeof OptionsSchema>
export const NoteSchema = z.object({ section: z.string(), card: z.string(), text: z.string(), revision: z.number().int().positive(), updatedAt: z.iso.datetime() })
export const NotesSchema = z.object({ items: z.array(NoteSchema) })
