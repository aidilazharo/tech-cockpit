import {defineEntity,p} from '@mikro-orm/core';
export const TctWorkflowSchema=defineEntity({name:'TctWorkflow',tableName:'tct_workflow',properties:{id:p.string().length(200).primary(),year:p.string().length(4),month:p.string().length(2),function:p.string().length(100),revision:p.integer(),payload:p.text()}});
export class TctWorkflow extends TctWorkflowSchema.class {}
TctWorkflowSchema.setClass(TctWorkflow);
