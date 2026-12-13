/** Development-only provisional reporting template. Never assert enterprise approval. */
import {aiPublicationAllowed} from './domain/br84-ai-publication.js';
import {canPrepareAiUpdate} from './domain/br55-ai-update-readiness.js';
import {generateSyntheticSummary,type Summary} from './synthetic-summary.js';
import {parseSyntheticProjects,type SyntheticProject} from './synthetic-pmo.js';
export const DRIVERS=['Innovation and Adoption','Critical-System Availability','Enterprise Integration','Technology Expense','Legacy Modernisation'] as const;
export type Threshold={driver:string;version:number;effective:string;min:number;max:number;amber:number;green:number;direction:'higher'|'lower';reference:string;actor:string};
export const CATEGORIES=['Investment','VONB','OPEX Savings','Claims Savings'] as const;
export type Context={year:string;month:string;function:string};
export type VerifiedFile={id:string;filename:string;csv:string};
export type Row={category:string;label:string;value:number;source:string;actor:string;recordedAt:string;receiptId?:string;filename?:string;templateRow?:number};
export type Snapshot=Context&{revision:number;rows:Row[];thresholds?:Threshold[];projects?:SyntheticProject[];pmoReference?:string;summaryEnabled?:boolean;summaries?:Summary[];summarySequence?:Partial<Record<'3/5'|'4/5',number>>;actor:string;updatedAt:string};
export type Command={action:string;revision:number;category?:string;csv?:string;label?:string;value?:number;reason?:string;confirmed?:boolean;source?:string;receiptId?:string;driver?:string;effective?:string;min?:number;max?:number;amber?:number;green?:number;direction?:'higher'|'lower';reference?:string;projects?:unknown;selection?:unknown;enabled?:boolean;section?:'3/5'|'4/5';summaryVersion?:number};
export type Issue={row:number;field:string;value:string;reason:string};
export class WorkflowError extends Error {readonly details:Issue[];constructor(message:string,details:Issue[]=[]){super(message);this.details=details}}
export function workflowIssues(error:WorkflowError){return (error.details.length?error.details:[{row:1,field:'file',value:'',reason:error.message}]).map(i=>({...i,path:'row '+i.row+' / '+i.field,message:i.reason}));}
function fail(message:string):never{throw new WorkflowError(message)}
const text=(v:unknown,n=200):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const number=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12;
const category=(v:unknown):v is string=>typeof v==='string'&&(CATEGORIES as readonly string[]).includes(v);
export function blank(context:Context):Snapshot{return {...context,revision:0,rows:[],thresholds:[],actor:'',updatedAt:''}}
export function csvRows(source:string):string[][]{
 if(typeof source!=='string'||source.length>500000)fail('CSV missing or too large');
 const out:string[][]=[];let row:string[]=[],cell='',quoted=false,closed=false;
 const finish=()=>{row.push(cell);out.push(row);row=[];cell='';closed=false;if(out.length>1001)fail('Maximum 1000 data rows')};
 for(let i=0;i<source.length;i++){const c=source[i];if(quoted){if(c==='"'){if(source[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=c;continue}
 if(c===','){row.push(cell);cell='';closed=false;continue}if(c==='\n'||c==='\r'){if(c==='\r'&&source[i+1]==='\n')i++;finish();continue}
 if(closed)fail('Unexpected character after quoted cell');if(c==='"'){if(cell)fail('Unexpected quote');quoted=true}else cell+=c;}
 if(quoted)fail('Unclosed quote');if(cell||row.length||closed)finish();return out;
}
export function validateCategory(csv:string,kind:string,actor:string,now:string,source='Synthetic CSV template v1'):Row[]{
 if(!category(kind))fail('Unknown category');const rows=csvRows(csv.replace(/^\uFEFF/,''));if(rows.shift()?.join(',')!=='label,value')fail('Synthetic template requires label,value columns');
 const errors:Issue[]=[],data:Row[]=[],labels=new Set<string>();
 rows.forEach((r,i)=>{const label=r[0]?.trim()??'',raw=r[1]?.trim()??'',v=Number(raw);const error=(field:string,value:string,reason:string)=>errors.push({row:i+2,field,value,reason});
 if(r.length!==2)error('row',r.join(','),'Expected exactly two columns');if(!text(label,100)||labels.has(label))error('label',label,'Missing, invalid or duplicate label');labels.add(label);
 if(!/^-?\d+(?:\.\d{1,6})?$/.test(raw)||!number(v))error('value',raw,'Expected bounded decimal');
 data.push({category:kind,label,value:v,source,actor,recordedAt:now});});
 if(!data.length)fail('No data rows');if(errors.length)throw new WorkflowError('Upload rejected atomically',errors);return data;
}
export function transition(current:Snapshot,cmd:Command,actor:string,now:string,file?:VerifiedFile):Snapshot{
 if(!cmd||typeof cmd!=='object'||!Number.isSafeInteger(cmd.revision)||cmd.revision!==current.revision||!text(actor)||!Number.isFinite(Date.parse(now))||current.revision>=Number.MAX_SAFE_INTEGER)fail('Stale or invalid command');
 const next:Snapshot=structuredClone(current);next.revision++;next.actor=actor;next.updatedAt=now;
 const confirm=()=>{if(cmd.confirmed!==true||!text(cmd.reason,1000))fail('Explicit confirmation and reason required')};
 if(cmd.action==='upload'){const kind=cmd.category;if(!category(kind))fail('Category required');if(cmd.receiptId!==undefined&&(!file||file.id!==cmd.receiptId))fail('Stored original-file receipt required');const source=file?.csv??cmd.csv;if(typeof source!=='string')fail('CSV data required');const rows=validateCategory(source,kind,actor,now,file?'Synthetic original-file template v1':'Synthetic pasted CSV template v1').map((row,i)=>file?{...row,receiptId:file.id,filename:file.filename,templateRow:i+2}:row);if(current.rows.some(r=>r.category===kind))confirm();next.rows=[...current.rows.filter(r=>r.category!==kind),...rows];}
 else if(cmd.action==='manual'){const kind=cmd.category,label=typeof cmd.label==='string'?cmd.label.trim():undefined,value=cmd.value;if(!category(kind)||!text(label,100)||!number(value))fail('Category, label and bounded value required');if(current.rows.some(r=>r.category===kind&&r.label===label))confirm();next.rows=[...current.rows.filter(r=>r.category!==kind||r.label!==label),{category:kind,label,value,source:'Synthetic manual entry',actor,recordedAt:now}];if(next.rows.filter(r=>r.category===kind).length>1000)fail('Maximum 1000 rows per category');}
 else if(cmd.action==='threshold'){
  const {driver,effective,min,max,amber,green,direction,reference}=cmd;
  if(!driver||!(DRIVERS as readonly string[]).includes(driver)||typeof effective!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(effective)||!number(min)||!number(max)||!number(amber)||!number(green)||min>=max||!text(reference)||!reference.startsWith('SYNTH-')||!((direction==='higher'&&min<amber&&amber<green&&green<=max)||(direction==='lower'&&min<=green&&green<amber&&amber<max)))fail('Invalid synthetic threshold boundaries or reference');
  confirm();const thresholds=next.thresholds??=[];
  if(thresholds.some(t=>t.driver===driver&&t.effective===effective))fail('Effective period already defined; prior versions are retained');
  thresholds.push({driver,version:Math.max(0,...thresholds.filter(t=>t.driver===driver).map(t=>t.version))+1,effective,min,max,amber,green,direction,reference,actor});
 }
 else if(cmd.action==='pmo'){
  if(!text(cmd.reference)||!cmd.reference.startsWith('SYNTH-'))fail('Synthetic mapping reference required');
  confirm();const projects=parseSyntheticProjects(cmd.projects,current);if(!projects)fail('Invalid project contract, source or reporting tags');
  next.projects=projects;next.pmoReference=cmd.reference;
  next.summarySequence={...current.summarySequence};for(const s of current.summaries??[])next.summarySequence[s.section]=Math.max(next.summarySequence[s.section]??0,s.version);
  next.summaries=[];
 }
 else if(cmd.action==='summary-enable'){
  if(typeof cmd.enabled!=='boolean')fail('Explicit enablement required');confirm();next.summaryEnabled=cmd.enabled;
 }
 else if(cmd.action==='generate'){
  const section=cmd.section;const projects=current.projects??[];
  if(!section||!canPrepareAiUpdate(current.summaryEnabled===true,projects.length>0&&typeof current.pmoReference==='string'&&current.pmoReference.startsWith('SYNTH-'),true,section))fail('Synthetic summary enablement and mapped project source required');
  const prior=current.summaries?.find(s=>s.section===section);const version=Math.max(prior?.version??0,current.summarySequence?.[section]??0)+1;const draft=generateSyntheticSummary(projects,section,version,now);if(!draft)fail('No supported project facts');
  next.summarySequence={...current.summarySequence,[section]:version};
  next.summaries=[...(current.summaries??[]).filter(s=>s.section!==section),draft];
 }
 else if(cmd.action==='review-summary'||cmd.action==='publish-summary'){
  const draft=current.summaries?.find(s=>s.section===cmd.section);
  const sourceRefs=new Set((current.projects??[]).map(p=>p.sourceRef));
  if(current.summaryEnabled!==true||!draft||draft.version!==cmd.summaryVersion||!draft.sources.length||!draft.sources.every(ref=>sourceRefs.has(ref))||!text(cmd.reference)||!cmd.reference.startsWith('SYNTH-'))fail('Enabled source-linked summary version and synthetic approval reference required');
  confirm();
  if(cmd.action==='review-summary'){
   if(draft.state!=='Draft')fail('Only a draft can be reviewed');
   next.summaries=(current.summaries??[]).map(s=>s.section===draft.section?{...s,state:'Reviewed',review:{version:draft.version,reference:cmd.reference!,reason:cmd.reason!.trim(),actor,at:now}}:s);
  }else{
   if(draft.state!=='Reviewed'||!draft.review||!aiPublicationAllowed(true,draft.machine,draft.sources,String(draft.version),String(draft.review.version),draft.review.reference,true))fail('Matching reviewed version required');
   next.summaries=(current.summaries??[]).map(s=>s.section===draft.section?{...s,state:'Published',publication:{version:draft.version,reference:cmd.reference!,reason:cmd.reason!.trim(),actor,at:now}}:s);
  }
 }
 else fail('Unknown command');
 return next;
}

export function syntheticRag(value:number,driver:string,period:string,thresholds:readonly Threshold[]):{label:'Red'|'Amber'|'Green';threshold:Threshold}|null {
 const threshold=thresholds.filter(t=>t.driver===driver&&t.effective<=period).sort((a,b)=>b.effective.localeCompare(a.effective)||b.version-a.version)[0];
 if(!threshold||!number(value)||value<threshold.min||value>threshold.max)return null;
 const label=threshold.direction==='higher'?(value>=threshold.green?'Green':value>=threshold.amber?'Amber':'Red'):(value<=threshold.green?'Green':value<=threshold.amber?'Amber':'Red');
 return {label,threshold};
}
