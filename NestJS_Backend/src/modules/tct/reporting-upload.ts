import { acceptsReportingFile } from './domain/br51-upload-format.js';
export const UPLOAD_LIMIT=512*1024;
export const UPLOAD_EXTENSIONS=['csv','xls','xlsx'] as const;
export type UploadContext={year:string;month:string;function:string};
export type UploadInput=UploadContext&{filename:string;content:string};
export type UploadReceipt=UploadContext&{id:string;filename:string;size:number;actor:string;receivedAt:string;state:'Received - mapping pending'};
export function inspectUpload(input:UploadInput):{size:number}|null {
 if(typeof input.filename!=='string'||input.filename.length>200||/[\\/\x00-\x1f\x7f]/.test(input.filename)||!acceptsReportingFile(input.filename,UPLOAD_EXTENSIONS,true))return null;
 const encoded=input.content;
 if(typeof encoded!=='string'||!encoded||encoded.length>Math.ceil(UPLOAD_LIMIT/3)*4||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded))return null;
 let bytes:string;try{bytes=atob(encoded)}catch{return null}
 if(!bytes.length||bytes.length>UPLOAD_LIMIT||btoa(bytes)!==encoded)return null;
 const ext=input.filename.toLowerCase().split('.').pop();
 if(ext==='xlsx'&&!bytes.startsWith('PK\x03\x04'))return null;
 if(ext==='xls'&&!bytes.startsWith('\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'))return null;
 if(ext==='csv'){try{const value=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bytes,c=>c.charCodeAt(0)));if(!value.trim()||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value))return null}catch{return null}}
 return {size:bytes.length};
}
export function makeReceipt(input:UploadInput,id:string,actor:string,receivedAt:string):UploadReceipt|null{
 const inspected=inspectUpload(input);if(!inspected)return null;
 return {id,year:input.year,month:input.month,function:input.function,filename:input.filename,size:inspected.size,actor,receivedAt,state:'Received - mapping pending'};
}
