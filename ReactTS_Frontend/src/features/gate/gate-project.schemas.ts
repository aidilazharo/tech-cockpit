import { z } from 'zod'

export const GateProjectSchema = z.object({
  id: z.string().regex(/^(TECH|PRJ)-\d{4}-\d{6}$/), title: z.string(), overview: z.string(),
  portfolio: z.string(), origin: z.enum(['New Initiative', 'Strategy Plan Y2027']), strategyProjectId: z.string().nullable().optional(), submittedAt: z.iso.datetime(),
  projectStatus: z.enum(['Initiation & Planning','Execution','Closure','Completed']), workflowStage: z.enum(['portfolioLead','projectTeam','architectureDiscovery','projectApproval','financialChargeCode']),
  portfolioLeadId: z.uuid().optional(), workstreamLeadId: z.uuid().nullable(), productManagerId: z.uuid().nullable(),
  canConfirmLead: z.boolean().optional(), canReplaceLead: z.boolean().optional(), canAssignTeam: z.boolean().optional(), canEditDraft: z.boolean().optional(), canWorkflowAct: z.boolean().optional(), leadIsInitiator: z.boolean().optional(),
})
export const GateProjectsSchema = z.object({ items: z.array(GateProjectSchema) })
export type GateProject = z.infer<typeof GateProjectSchema>

export const GateStaffSchema = z.object({ items: z.array(z.object({ id: z.uuid(), name: z.string() })) })

export const GateOptionsSchema = z.object({ portfolios: z.array(z.object({ portfolio: z.string(), available: z.boolean(), leadName: z.string().nullable(), leadEmail: z.string().nullable(), initiatives: z.array(z.object({ id: z.string(), title: z.string() })) })) })
