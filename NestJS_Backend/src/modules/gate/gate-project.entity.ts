import { defineEntity, p } from '@mikro-orm/core';

/** BR-059: synthetic-development projects only; deliberately not in PostgreSQL ENTITIES. */
export const GateProjectSchema = defineEntity({
  name: 'GateProject',
  tableName: 'gate_project',
  properties: {
    id: p.string().length(40).primary(),
    title: p.string().length(200),
    overview: p.text(),
    portfolio: p.string().length(100),
    origin: p.string().length(100),
    strategyProjectId: p.string().length(100).nullable(),
    initiatorId: p.uuid(),
    proposedLeadId: p.uuid(),
    workstreamLeadId: p.uuid().nullable(),
    productManagerId: p.uuid().nullable(),
    submittedAt: p.string().length(30),
    projectStatus: p.string().length(40),
    workflowStage: p.string().length(40),
  },
});
export class GateProject extends GateProjectSchema.class {}
GateProjectSchema.setClass(GateProject);
