import {useState} from 'react'
import { workbookToCsv } from './xlsx-template'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {Button,Dropdown,PageMessage,TextField,Textarea} from '../../components/qi'
import {api,ApiError} from '../../lib/api'
import {CATEGORIES,validateCategory,WorkflowError,type Command,type Snapshot,type Issue} from '../../../../NestJS_Backend/src/modules/tct/reporting-workflow'
import { TctSummaryControls } from './TctSummaryControls'
import { TctPmoPanel } from './TctPmoPanel'
import { TctThresholdPanel } from './TctThresholdPanel'
import type {Context} from './tct-reporting.schemas'
const PATH='/api/v1/dev/tct/workflow'
const quote=(value:unknown)=>'"'+String(value).replaceAll('"','""').replace(/^[=+\-@\t\r]/,"'$&")+'"'
function downloadErrors(issues:Issue[]){
 const csv=['row,field,value,reason',...issues.map(i=>[i.row,i.field,i.value,i.reason].map(quote).join(','))].join('\n')
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='tct-validation-errors.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export function TctWorkflowPanel({context,userId,disabled,govern=false}:{context:Context;userId:string;disabled?:boolean;govern?:boolean}){
 const [category,setCategory]=useState<string>(CATEGORIES[0]),[csv,setCsv]=useState('label,value\n'),[label,setLabel]=useState(''),[value,setValue]=useState(''),[reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false),[issues,setIssues]=useState<Issue[]>([]),[notice,setNotice]=useState('')
 const [receipt,setReceipt]=useState<{id:string;filename:string}|null>(null),[reading,setReading]=useState(false)
 const client=useQueryClient(),key=['tct','workflow',userId,context],url=PATH+'?'+new URLSearchParams(context)
 const data=useQuery({queryKey:key,queryFn:()=>api<Snapshot>(url)})
 const save=useMutation({mutationFn:(command:Command)=>api<Snapshot>(url,{method:'PUT',body:command}),onSuccess:async()=>{setNotice('Synthetic reporting data saved.');setConfirmed(false);setReason('');await client.invalidateQueries({queryKey:key});await client.invalidateQueries({queryKey:['tct','published',userId]})},onError:error=>{if(error instanceof ApiError){const details=error.errors as (Issue&{path:string;message:string})[];setIssues(details.filter(i=>typeof i.row==='number'&&typeof i.field==='string'&&typeof i.value==='string'&&typeof i.reason==='string'))}}})
 const blocked=disabled||save.isPending||reading||!data.data
 function run(action:'upload'|'manual'){
  if(!data.data||blocked)return
  setIssues([]);setNotice('')
  if(action==='upload'){try{validateCategory(csv,category,userId,new Date().toISOString())}catch(error){if(error instanceof WorkflowError){setIssues(error.details.length?error.details:[{row:1,field:'file',value:'',reason:error.message}]);setNotice(error.message);return}throw error}}
  if(action==='manual'&&(!label.trim()||!value.trim()||!Number.isFinite(Number(value)))){setNotice('Enter a label and numeric value.');return}
  save.mutate({action,revision:data.data.revision,category,csv:receipt&&action==='upload'?undefined:csv,label,value:Number(value),reason,confirmed,receiptId:action==='upload'?receipt?.id:undefined})
 }
 const records=data.data?.rows.filter(row=>row.category===category)??[]
 const max=Math.max(1,...records.map(row=>Math.abs(row.value)))
 return <section className="flex flex-col gap-3 rounded-card border border-divider-default p-3"><h3 className="heading-4">Synthetic reporting data</h3>
 <p className="text-sm text-text-subdued">Provisional template: label,value. No enterprise-approved mappings or official KPI values.</p>
 <Dropdown label="Reporting category" value={category} options={CATEGORIES.map(value=>({value,label:value}))} disabled={blocked} onValueChange={setCategory}/>
 <label className="text-sm">Load CSV or XLSX template <input type="file" accept=".csv,.xlsx" disabled={blocked} onChange={async e=>{const file=e.target.files?.[0];if(!file||file.size>512*1024){setNotice('Choose a file below 512 KiB');return}setReading(true);setCsv('label,value\n');setReceipt(null);setIssues([]);try{const excel=file.name.toLowerCase().endsWith('.xlsx');if(!excel&&!file.name.toLowerCase().endsWith('.csv'))throw new Error('Unsupported format');const converted=excel?await workbookToCsv(file):new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());if(converted.length>500000)throw new Error('Converted data exceeds template limit');const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));const original=await api<{id:string;filename:string}>('/api/v1/dev/tct/uploads',{method:'POST',body:{...context,filename:file.name,content:btoa(binary)}});setCsv(converted);setReceipt(original);void client.invalidateQueries({queryKey:['tct','uploads',userId,context]});setNotice('Original received; validate before saving.')}catch(err){setNotice(err instanceof Error?err.message:'Unable to read file')}finally{setReading(false)}}}/></label>
 {receipt&&<p className="text-sm">Original receipt: {receipt.filename} · {receipt.id}. Editing the preview detaches it from the original.</p>}
 <Textarea label="CSV data" value={csv} maxLength={500000} disabled={blocked} onChange={e=>{setCsv(e.target.value);setReceipt(null)}}/>
 <div className="grid gap-2 sm:grid-cols-2"><TextField label="Manual label" value={label} disabled={blocked} onChange={e=>setLabel(e.target.value)}/><TextField label="Manual value" type="number" value={value} disabled={blocked} onChange={e=>setValue(e.target.value)}/></div>
 <TextField label="Replacement reason" value={reason} disabled={blocked} onChange={e=>setReason(e.target.value)}/><label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={blocked} onChange={e=>setConfirmed(e.target.checked)}/>Confirm replacement if existing values will be replaced</label>
 <div className="flex flex-wrap gap-2"><Button disabled={blocked} onClick={()=>run('upload')}>Validate and save template</Button><Button variant="secondary" disabled={blocked} onClick={()=>run('manual')}>Save manual value</Button></div>
 {notice&&<p role="status">{notice}</p>}{issues.length>0&&<><Button variant="secondary" onClick={()=>downloadErrors(issues)}>Download validation errors</Button><ul>{issues.slice(0,10).map((i,k)=><li key={k}>Row {i.row} · {i.field}: {i.reason}</li>)}</ul></>}
 {save.isError&&<PageMessage variant="error" title="Reporting update rejected">{save.error.message}</PageMessage>}{data.isError&&<PageMessage variant="error" title="Reporting data unavailable"/>}
 {govern&&data.data&&<TctThresholdPanel snapshot={data.data} disabled={blocked} onSave={command=>save.mutate(command)}/>}
 {govern&&data.data&&<TctPmoPanel snapshot={data.data} disabled={blocked} onSave={command=>save.mutate(command)}/>}
 {govern&&data.data&&<TctSummaryControls snapshot={data.data} disabled={blocked} onSave={command=>save.mutate(command)}/>}
 <h4 className="font-semibold">{category} — synthetic values (bar length = absolute magnitude)</h4>{records.map((row,i)=><div key={i} className="flex flex-col gap-1 text-sm"><div className="flex justify-between"><span>{row.label}</span><strong>{row.value}</strong></div><div className="h-2 bg-surface-default rounded"><div className="h-2 rounded bg-current" style={{width:(Math.abs(row.value)/max*100)+'%'}}/></div><span className="text-text-subdued">{row.source} · {row.recordedAt} · {row.actor}{row.receiptId&&' · '+row.filename+' · receipt '+row.receiptId+' · template row '+row.templateRow}</span></div>)}
 </section>
}
