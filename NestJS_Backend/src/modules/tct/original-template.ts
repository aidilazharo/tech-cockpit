import {inflateRawSync} from 'node:zlib';
import {XMLParser,XMLValidator} from 'fast-xml-parser';
import {WorkflowError} from './reporting-workflow.js';
import {inspectUpload} from './reporting-upload.js';
const LIMIT=2_000_000;
const fail=(message:string):never=>{throw new WorkflowError(message)};
function extract(bytes:Buffer,name:string):string|null{
 if(bytes.length<22)fail('Invalid workbook');
 let e=bytes.length-22;while(e>=Math.max(0,bytes.length-65557)&&bytes.readUInt32LE(e)!==0x06054b50)e--;
 if(e<0||e+22>bytes.length||bytes.readUInt32LE(e)!==0x06054b50||bytes.readUInt16LE(e+4)||bytes.readUInt16LE(e+6)||e+22+bytes.readUInt16LE(e+20)!==bytes.length)fail('Unsupported Excel ZIP directory');
 const count=bytes.readUInt16LE(e+10);let p=bytes.readUInt32LE(e+16);if(count>500||p>e)fail('Invalid ZIP directory');let found:string|null=null;
 for(let i=0;i<count;i++){
  if(p+46>e||bytes.readUInt32LE(p)!==0x02014b50)fail('Invalid ZIP entry');
  const flags=bytes.readUInt16LE(p+8),method=bytes.readUInt16LE(p+10),compressed=bytes.readUInt32LE(p+20),size=bytes.readUInt32LE(p+24),n=bytes.readUInt16LE(p+28),extra=bytes.readUInt16LE(p+30),comment=bytes.readUInt16LE(p+32),offset=bytes.readUInt32LE(p+42);
  if(p+46+n+extra+comment>e)fail('Invalid ZIP entry bounds');const filename=bytes.toString('utf8',p+46,p+46+n);p+=46+n+extra+comment;
  if(filename!==name)continue;if(found!==null||flags&1||size>LIMIT||compressed>bytes.length||offset+30>e||bytes.readUInt32LE(offset)!==0x04034b50)fail('Unsupported or oversized worksheet');
  const start=offset+30+bytes.readUInt16LE(offset+26)+bytes.readUInt16LE(offset+28);if(start+compressed>e)fail('Invalid compressed bounds');
  const data=bytes.subarray(start,start+compressed);let decoded:Buffer;
  try{decoded=method===0?data:method===8?inflateRawSync(data,{maxOutputLength:LIMIT}):fail('Unsupported ZIP compression')}catch{fail('Invalid compressed worksheet')}
  if(decoded!.length!==size)fail('Invalid worksheet size');try{found=new TextDecoder('utf-8',{fatal:true}).decode(decoded!)}catch{fail('Invalid worksheet encoding')}
 }
 return found;
}
type Node=Record<string,unknown>;
function obj(value:unknown):Node{return value&&typeof value==='object'&&!Array.isArray(value)?value as Node:{}}
function many(value:unknown):unknown[]{return value===undefined?[]:Array.isArray(value)?value:[value]}
function content(value:unknown):string{return typeof value==='string'?value:typeof obj(value)['#text']==='string'?String(obj(value)['#text']):''}
function rich(value:unknown):string{const node=obj(value);return many(node.t).map(content).join('')+many(node.r).map(r=>many(obj(r).t).map(content).join('')).join('')}
function xml(source:string):Node{
 if(/<!DOCTYPE|<!ENTITY/i.test(source)||XMLValidator.validate(source)!==true)fail('Invalid or external workbook XML');
 return obj(new XMLParser({ignoreAttributes:false,removeNSPrefix:true,parseTagValue:false,parseAttributeValue:false,trimValues:false}).parse(source));
}
const quote=(v:string)=>'"'+v.replaceAll('"','""')+'"';
export function decodeOriginalTemplate(filename:string,content64:string):string{
 if(!inspectUpload({filename,content:content64,year:'',month:'',function:''}))fail('Invalid original file');
 const bytes=Buffer.from(content64,'base64'),ext=filename.toLowerCase().split('.').pop();
 if(ext==='csv')return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 if(ext!=='xlsx')fail('Convert legacy XLS to the supported static XLSX template first');
 const book=extract(bytes,'xl/workbook.xml'),source=extract(bytes,'xl/worksheets/sheet1.xml'),rels=extract(bytes,'xl/_rels/workbook.xml.rels');
 if(!book||!source||!rels)fail('Expected a standard one-sheet XLSX template');
 const sheets=many(obj(obj(xml(book!).workbook).sheets).sheet);
 if(sheets.length!==1)fail('Exactly one worksheet is required');
 const sheetId=obj(sheets[0])['@_id'];
 const relation=many(obj(xml(rels!).Relationships).Relationship).map(obj).find(r=>r['@_Id']===sheetId);
 if(!relation||relation['@_TargetMode']==='External'||!['worksheets/sheet1.xml','/xl/worksheets/sheet1.xml'].includes(String(relation['@_Target'])))fail('Unsupported worksheet relationship');
 const strings=extract(bytes,'xl/sharedStrings.xml');const shared=strings?many(obj(xml(strings).sst).si).map(rich):[];
 const worksheet=obj(xml(source!).worksheet);const rows=many(obj(worksheet.sheetData).row);if(rows.length>1001)fail('Maximum 1000 data rows');
 const out:string[]=[];
 for(const raw of rows){const row=obj(raw);if(String(row['@_r'])!==String(out.length+1))fail('Template rows must be contiguous from row 1');const cells=['',''];const seen=new Set<number>();
  for(const rawCell of many(row.c)){const cell=obj(rawCell),ref=String(cell['@_r']??''),type=String(cell['@_t']??'n'),match=/^([AB])\d+$/.exec(ref);
   if(!match||ref.slice(1)!==String(row['@_r'])||Object.prototype.hasOwnProperty.call(cell,'f'))fail('Only static cells in columns A and B are accepted');
   const i=match![1]==='A'?0:1;if(seen.has(i))fail('Duplicate worksheet cell');seen.add(i);
   const value=content(cell.v);
   if(type==='s'){const index=Number(value);if(!/^\d+$/.test(value)||!Number.isSafeInteger(index)||shared[index]===undefined)fail('Invalid shared string');cells[i]=shared[index]}
   else if(type==='inlineStr')cells[i]=rich(cell.is);else if(type==='n'||type==='str')cells[i]=value;else fail('Unsupported Excel cell type');
  }
  if(!cells.some(Boolean))fail('Blank template row');out.push(cells.map(quote).join(','));
 }
 return out.join('\n');
}
