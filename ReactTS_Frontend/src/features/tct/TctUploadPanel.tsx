import {useState} from 'react'
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query'
import {z} from 'zod'
import {Button,PageMessage,Tag} from '../../components/qi'
import {api} from '../../lib/api'
import {useTraceStore} from '../traceability/trace-store'
import {BR_CHANGE_CLASS} from '../traceability/br-change'
import type {Context} from './tct-reporting.schemas'
import {UPLOAD_LIMIT} from '../../../../NestJS_Backend/src/modules/tct/reporting-upload'
const PATH='/api/v1/dev/tct/uploads'
const Receipt=z.object({id:z.string(),filename:z.string(),size:z.number(),actor:z.string(),receivedAt:z.iso.datetime(),year:z.string(),month:z.string(),function:z.string(),state:z.literal('Received - mapping pending')})
const Receipts=z.object({items:z.array(Receipt)})
export function TctUploadPanel({context,userId,disabled}:{context:Context;userId:string;disabled?:boolean}){
 const [file,setFile]=useState<File|null>(null)
 const trace=useTraceStore(state=>state.enabled),client=useQueryClient()
 const key=['tct','uploads',userId,context]
 const receipts=useQuery({queryKey:key,queryFn:()=>api(PATH+'?'+new URLSearchParams(context),{schema:Receipts})})
 const upload=useMutation({mutationFn:async(input:File)=>{
  if(input.size<=0||input.size>UPLOAD_LIMIT)throw new Error('File must be under 512 KiB')
  const bytes=new Uint8Array(await input.arrayBuffer());let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return api(PATH,{method:'POST',body:{...context,filename:input.name,content:btoa(binary)},schema:Receipt})
 },onSuccess:async()=>{setFile(null);await client.invalidateQueries({queryKey:key})}})
 return <section className="flex flex-col gap-2 rounded-card border border-divider-default p-3" aria-label="Reporting file intake">
 <h3 className="heading-4">Upload reporting file</h3><p className="text-sm text-text-subdued">Synthetic CSV, XLS or XLSX, max 512 KiB. Original-file receipt does not approve KPI values.</p>
 {trace&&<div className="flex gap-2"><Tag className={BR_CHANGE_CLASS}>BR-051</Tag><Tag className={BR_CHANGE_CLASS}>COC-2589</Tag></div>}
 <label className="flex flex-col gap-1 text-sm font-semibold">Reporting file<input type="file" accept=".csv,.xls,.xlsx" disabled={disabled||upload.isPending} onChange={e=>{upload.reset();setFile(e.target.files?.[0]??null)}}/></label>
 {file&&<p className="text-sm">{file.name} · {file.size} bytes</p>}
 <Button disabled={disabled||!file||file.size<=0||file.size>UPLOAD_LIMIT} loading={upload.isPending} onClick={()=>{if(file)upload.mutate(file)}}>Receive file</Button>
 {upload.isError&&<PageMessage variant="error" title="File not received. Check format and size."/>}
 {receipts.isError&&<PageMessage variant="error" title="Unable to load file receipts"/>}
 {receipts.data&&<details><summary>Received files ({receipts.data.items.length})</summary>{receipts.data.items.map(row=><p className="text-sm" key={row.id}>{row.filename} · {row.state} · {row.receivedAt}</p>)}</details>}
 </section>
}
