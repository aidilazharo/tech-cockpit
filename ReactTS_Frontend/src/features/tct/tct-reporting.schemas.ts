import { z } from 'zod'

export const ContextSchema = z.object({ year: z.string(), month: z.string(), function: z.string() })
export type Context = z.infer<typeof ContextSchema>
const CardSchema = z.object({ id: z.string(), label: z.string() })
const GroupSchema = z.object({ section: z.enum(['1/5', '2/5', '3/5', '4/5']), title: z.string(), editable: z.boolean(), cards: z.array(CardSchema) })
export const OptionsSchema = z.object({ years: z.array(z.string()), months: z.array(z.string()), functions: z.array(z.string()), baseline: ContextSchema, layout: z.array(GroupSchema) })
  .refine(options => options.layout.map(group => group.section + ':' + group.cards.length).join(',') === '1/5:4,2/5:5,3/5:4,4/5:4', 'Unexpected fixed dashboard structure')
export type ReportingOptions = z.infer<typeof OptionsSchema>
export const NoteSchema = z.object({ section: z.string(), card: z.string(), text: z.string(), revision: z.number().int().positive(), updatedAt: z.iso.datetime() })
export const NotesSchema = z.object({ items: z.array(NoteSchema) })
