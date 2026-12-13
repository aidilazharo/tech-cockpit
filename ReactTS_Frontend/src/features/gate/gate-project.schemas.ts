import { z } from 'zod'

export const GateProjectSchema = z.object({
  id: z.string().regex(/^TECH-\d{4}-\d{6}$/), title: z.string(), overview: z.string(),
  portfolio: z.literal('Technology'), origin: z.literal('New Initiative'), submittedAt: z.iso.datetime(),
  projectStatus: z.literal('Initiation & Planning'), workflowStage: z.enum(['portfolioLead', 'projectTeam', 'architectureDiscovery']),
  workstreamLeadId: z.uuid().nullable(), productManagerId: z.uuid().nullable(),
  canConfirmLead: z.boolean().optional(), canAssignTeam: z.boolean().optional(), leadIsInitiator: z.boolean().optional(),
})
export const GateProjectsSchema = z.object({ items: z.array(GateProjectSchema) })
export type GateProject = z.infer<typeof GateProjectSchema>

export const GateStaffSchema = z.object({ items: z.array(z.object({ id: z.uuid(), name: z.string() })) })
