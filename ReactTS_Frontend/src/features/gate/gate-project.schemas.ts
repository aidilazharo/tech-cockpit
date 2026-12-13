import { z } from 'zod'

export const GateProjectSchema = z.object({
  id: z.string().regex(/^TECH-\d{4}-\d{6}$/), title: z.string(), overview: z.string(),
  portfolio: z.literal('Technology'), origin: z.literal('New Initiative'), submittedAt: z.iso.datetime(),
  projectStatus: z.literal('Initiation & Planning'), workflowStage: z.literal('portfolioLead'),
})
export const GateProjectsSchema = z.object({ items: z.array(GateProjectSchema) })
export type GateProject = z.infer<typeof GateProjectSchema>
