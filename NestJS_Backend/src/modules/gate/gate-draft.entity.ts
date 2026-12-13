import { defineEntity, p } from '@mikro-orm/core';

/** Synthetic-only draft store; never contains approved packages. */
export const GateDraftSchema = defineEntity({
  name: 'GateDraft', tableName: 'gate_draft',
  properties: {
    id: p.string().length(150).primary(),
    payload: p.text(),
    revision: p.integer(),
    updatedAt: p.string().length(30),
  },
});
export class GateDraft extends GateDraftSchema.class {}
GateDraftSchema.setClass(GateDraft);
