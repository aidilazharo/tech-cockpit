import { defineEntity, p } from '@mikro-orm/core';

/** Synthetic SQLite development reporting, not a published report or production dataset. */
export const TctCommentarySchema = defineEntity({
  name: 'TctCommentary',
  tableName: 'tct_commentary',
  properties: {
    id: p.string().length(240).primary(),
    year: p.string().length(4),
    month: p.string().length(2),
    function: p.string().length(100),
    section: p.string().length(3),
    card: p.string().length(60),
    text: p.text(),
    revision: p.integer(),
    updatedAt: p.string().length(30),
  },
});
export class TctCommentary extends TctCommentarySchema.class {}
TctCommentarySchema.setClass(TctCommentary);
