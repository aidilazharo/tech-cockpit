import { defineEntity, p } from '@mikro-orm/core';
export const TctDomainReportSchema = defineEntity({
  name: 'TctDomainReport', tableName: 'tct_domain_report',
  properties: { id: p.string().length(150).primary(), domain: p.string().length(60), year: p.string().length(4), month: p.string().length(2), revision: p.integer(), payload: p.text() },
});
export class TctDomainReport extends TctDomainReportSchema.class {}
TctDomainReportSchema.setClass(TctDomainReport);
