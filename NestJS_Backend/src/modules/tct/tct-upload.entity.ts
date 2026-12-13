import { defineEntity,p } from '@mikro-orm/core';
export const TctUploadSchema=defineEntity({name:'TctUpload',tableName:'tct_upload',properties:{
 id:p.string().length(36).primary(),year:p.string().length(4),month:p.string().length(2),function:p.string().length(100),filename:p.string().length(200),size:p.integer(),actor:p.string().length(36),receivedAt:p.string().length(30),content:p.text(),
}});
export class TctUpload extends TctUploadSchema.class {}
TctUploadSchema.setClass(TctUpload);
