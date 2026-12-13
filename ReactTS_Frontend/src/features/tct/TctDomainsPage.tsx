import { useState } from 'react'
import { loadCardOrder, saveCardOrder, changeCardOrder } from './domain-card-order'
import { TctNarrativeEditor, TctNarrativeView } from './TctNarrative'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { useMe } from '../../auth/use-me'
import { Button, Dialog, PageMessage, Tag, TextField } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { useTctReportingContext } from './reporting-context'
import { ReportingFilters, contextAvailable } from './ReportingFilters'
import { OptionsSchema, type ReportingOptions } from './tct-reporting.schemas'
import { DOMAIN_FIELDS, emptyMetrics, isDomain, validInput, type Domain, type DomainReport, type Metrics, type ReportInput } from '../../../../NestJS_Backend/src/modules/tct/domain-reporting'
import { domainCapabilities, type DomainCapabilities } from '../../../../NestJS_Backend/src/modules/tct/domain-access'
const PATH='/api/v1/dev/tct/domains'
const KEY=['tct','domain-reports'] as const
const CapabilitiesSchema=z.object({read:z.array(z.custom<Domain>(isDomain)),write:z.array(z.custom<Domain>(isDomain)),govern:z.boolean(),publishedOnly:z.boolean()})
const DomainOptions=OptionsSchema.and(z.object({capabilities:CapabilitiesSchema}))
const ReportSchema=z.object({domain:z.string().refine(isDomain),year:z.string(),month:z.string(),revision:z.number().int().positive(),status:z.enum(['Draft','Submitted','Published','Locked']),metrics:z.record(z.string(),z.number().nullable()),commentary:z.string(),actor:z.string(),updatedAt:z.iso.datetime(),rag:z.object({label:z.enum(['Red','Amber','Green']),driver:z.string(),version:z.number().int(),effective:z.string(),reference:z.string(),value:z.number(),boundAt:z.string()}).nullable().optional(),decision:z.object({action:z.string(),reason:z.string(),approvalRef:z.string().optional()}).optional()}).transform(row=>row as DomainReport)
export const ReportsSchema=z.object({items:z.array(ReportSchema)})
const name=(domain:Domain)=>domain==='System Availability'?'Infrastructure Stability':domain
const format=(value:number|null,label:string)=>value==null?'Not available':label.endsWith('(MYR)')?new Intl.NumberFormat('en-MY',{style:'currency',currency:'MYR'}).format(value):label.endsWith('(%)')?value.toFixed(2)+'%':value.toLocaleString('en-MY')
function Fields({domain,metrics,update,disabled}:{domain:Domain;metrics:Metrics;update?:(key:string,value:number|null)=>void;disabled?:boolean}) {
  return <div className="grid gap-3 md:grid-cols-2">{Object.entries(DOMAIN_FIELDS[domain]).map(([group,entries])=><section key={group} className="flex min-w-0 flex-col gap-2 rounded-card border border-divider-default p-3">
    <h3 className="heading-4">{group}</h3>{Object.entries(entries).map(([key,label])=>update?<TextField key={key} label={label} type="number" value={metrics[key]==null?'':String(metrics[key])} onChange={event=>update(key,event.target.value===''?null:Number(event.target.value))} disabled={disabled}/>:<div key={key} className="flex flex-wrap justify-between gap-2 text-sm"><span>{label}</span><strong>{format(metrics[key],label)}</strong></div>)}
  </section>)}</div>
}
function Domains({options,userId,capabilities}:{options:ReportingOptions;userId:string;capabilities:DomainCapabilities}) {
  const client=useQueryClient(), trace=useTraceStore(state=>state.enabled)
  const [context,setContext]=useTctReportingContext(userId,options)
  const [order,setOrder]=useState(()=>loadCardOrder(userId))
  const [orderNotice,setOrderNotice]=useState('')
  const reorder=(domain:Domain|'',direction:number,reset=false)=>{const next=changeCardOrder(order,domain,direction,reset);setOrder(next);setOrderNotice(saveCardOrder(userId,next)?'Personal order saved.':'Card order changed for this session only.')}
  const visibleOrder=order.filter(domain=>capabilities.read.includes(domain))
  const {year,month}=context
  const valid=contextAvailable(context,options)
  const [editing,setEditing]=useState<ReportInput|null>(null)
  const [governance,setGovernance]=useState<{report:DomainReport;action:'publish'|'lock'|'reopen'|'restate';reason:string;approvalRef:string;confirmed:boolean}|null>(null)
  const data=useQuery({queryKey:[...KEY,userId,year,month],enabled:valid,queryFn:()=>api(PATH+'?'+new URLSearchParams({year,month}),{schema:ReportsSchema})})
  const save=useMutation({mutationFn:(input:ReportInput)=>api(PATH,{method:'PUT',body:input,schema:ReportSchema}),onSuccess:async(_result,input)=>{await client.invalidateQueries({queryKey:[...KEY,userId,input.year,input.month]});await client.invalidateQueries({queryKey:['tct','published',userId]});setEditing(null);setGovernance(null)}})
  const close=()=>{if(!save.isPending){setEditing(null);save.reset()}}
  const submit=(action:ReportInput['action'])=>{if(editing&&valid&&editing.year===year&&editing.month===month&&validInput({...editing,action}))save.mutate({...editing,action})}
  return <>
    <ReportingFilters options={options} context={context} onChange={setContext} disabled={!!editing||!!governance}/>
    <p className="text-sm text-text-subdued">Domain reports are month-based. Function selection is retained for Tech-to-Enterprise View only.</p>
    {trace&&<div className="flex flex-wrap gap-2">{['BR-056','COC-2641','COC-2643','BR-081','COC-2889','COC-2891','COC-2895','COC-2900','BR-082','COC-2909','COC-2911'].map(id=><Tag key={id} className={BR_CHANGE_CLASS}>{id}</Tag>)}</div>}
    {!valid&&<PageMessage variant="warning" title="Reset unavailable reporting selections"/>}
    {valid&&data.isPending&&<p role="status">Loading domain reports…</p>}
    {valid&&data.isError&&<PageMessage variant="error" title="Unable to load domain reports" action={<Button onClick={()=>void data.refetch()}>Retry</Button>}/>}
    {valid&&data.isSuccess&&visibleOrder.length===order.length&&<div className="flex flex-wrap gap-2 items-center"><Button variant="secondary" disabled={!!editing||!!governance} onClick={()=>reorder('',0,true)}>Reset personal card order</Button><span role="status" className="text-sm text-text-subdued">{orderNotice||'Card ordering is personal to this account and browser.'}</span></div>}
    {valid&&data.isSuccess&&<div className="grid gap-4 xl:grid-cols-2">{visibleOrder.map((domain,index)=>{
      const versions=data.data.items.filter(row=>row.domain===domain).sort((a,b)=>b.revision-a.revision)
      const current=versions[0],metrics=current?.metrics??emptyMetrics(domain)
      return <article key={domain} className="flex min-w-0 flex-col gap-3 rounded-card border border-divider-default p-4" aria-label={name(domain)}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="heading-3">{name(domain)}</h2><Tag>{current?.status??'No report'}</Tag>{capabilities.write.includes(domain)&&<Button variant="secondary" disabled={!!editing||!!governance||!!current&&current.status!=='Draft'} aria-label={'Edit '+name(domain)} onClick={()=>{save.reset();setEditing({domain,year,month,metrics:{...metrics},commentary:current?.commentary??'',revision:current?.revision??0,action:'save',...(current?{confirmed:false,reason:''}:{})})}}>Edit</Button>}</div>
        {capabilities.govern&&current&&current.status!=='Draft'&&<div className="flex flex-wrap gap-2">{(current.status==='Submitted'?['publish','reopen']:current.status==='Published'?(domain==='Technology Finance'||domain==='System Availability'?['lock','reopen','restate']:['lock','reopen']):['reopen']).map(action=><Button key={action} variant="secondary" disabled={!!editing||!!governance||save.isPending} onClick={()=>{save.reset();setGovernance({report:current,action:action as 'publish'|'lock'|'reopen'|'restate',reason:'',approvalRef:'',confirmed:false})}}>{action==='publish'?'Simulate publication':action==='lock'?'Lock report':action==='restate'?'Restate synthetic RAG':'Reopen report'}</Button>)}</div>}
        {visibleOrder.length===order.length&&<div className="flex gap-2"><Button variant="secondary" aria-label={'Move '+name(domain)+' earlier'} disabled={index===0||!!editing||!!governance} onClick={()=>reorder(domain,-1)}>Move earlier</Button><Button variant="secondary" aria-label={'Move '+name(domain)+' later'} disabled={index===order.length-1||!!editing||!!governance} onClick={()=>reorder(domain,1)}>Move later</Button></div>}
        <Fields domain={domain} metrics={metrics}/>
        {current?.rag&&<p className="text-sm">Bound synthetic RAG: {current.rag.label} · v{current.rag.version} · {current.rag.effective} · {current.rag.reference}</p>}
        <TctNarrativeView value={current?.commentary??''}/>
        <p className="text-sm text-text-subdued">{current?'Synthetic manual input · revision '+current.revision+' · '+current.updatedAt:'No values recorded. No enterprise KPI source connected.'}</p>
        {versions.length>0&&<details><summary>Version history ({versions.length})</summary>{versions.map(row=><section key={row.revision} className="my-2 rounded-card border border-divider-default p-2"><p>Revision {row.revision} · {row.status} · {row.updatedAt}</p>{row.decision&&<p>{row.decision.action}: {row.decision.reason}{row.decision.approvalRef&&' · '+row.decision.approvalRef}</p>}<Fields domain={domain} metrics={row.metrics}/>{row.rag&&<p>Bound RAG: {row.rag.label} · v{row.rag.version} · {row.rag.reference}</p>}<TctNarrativeView value={row.commentary}/>{capabilities.write.includes(domain)&&current?.status==='Draft'&&row.revision<current.revision&&<Button variant="secondary" disabled={!!editing||!!governance} onClick={()=>{save.reset();setEditing({domain,year,month,metrics:{...row.metrics},commentary:row.commentary,revision:current.revision,action:'save',confirmed:false,reason:''})}}>Use revision {row.revision} in new draft</Button>}</section>)}</details>}
      </article>
    })}</div>}
    <Dialog open={!!editing} onClose={close} title={editing?'Edit '+name(editing.domain):'Edit domain'} description="Save synthetic monthly values or submit a complete report." actions={<><Button variant="secondary" onClick={close} disabled={save.isPending}>Cancel</Button><Button variant="secondary" disabled={!editing||!valid||!validInput({...editing,action:'save'})||save.isPending} onClick={()=>submit('save')}>Save Draft</Button><Button loading={save.isPending} disabled={!editing||!valid||!validInput({...editing,action:'submit'})||save.isPending} onClick={()=>submit('submit')}>Submit</Button></>}>
    {editing&&<>{editing.revision>0&&<section className="flex flex-col gap-2 rounded-card border border-divider-default p-3"><h3 className="heading-4">Existing revision {editing.revision} — before replacement</h3>{data.data?.items.filter(r=>r.domain===editing.domain&&r.revision===editing.revision).map(r=><div key={r.revision}><Fields domain={r.domain} metrics={r.metrics}/><TctNarrativeView value={r.commentary}/></div>)}<TextField label="Replacement reason" value={editing.reason??''} maxLength={1000} disabled={save.isPending} onChange={event=>setEditing(old=>old&&({...old,reason:event.target.value}))}/><label className="flex gap-2 text-sm"><input type="checkbox" checked={editing.confirmed===true} disabled={save.isPending} onChange={event=>setEditing(old=>old&&({...old,confirmed:event.target.checked}))}/>Confirm replacement of revision {editing.revision}; prior version retained</label></section>}<Fields domain={editing.domain} metrics={editing.metrics} disabled={save.isPending} update={(key,value)=>setEditing(old=>old&&({...old,metrics:{...old.metrics,[key]:value}}))}/><TctNarrativeEditor label="Comments / Justification" value={editing.commentary} disabled={save.isPending} onChange={commentary=>setEditing(old=>old&&({...old,commentary}))}/><p className="text-sm">Synthetic submission requires all displayed numeric inputs. Drafts may retain missing values.</p></>}
    {save.isError&&<PageMessage variant="error" title="Unable to save report. Cancel and reload if the record changed."/>}
    </Dialog>
    <Dialog open={!!governance} onClose={()=>{if(!save.isPending)setGovernance(null)}} title={'Synthetic '+(governance?.action??'approval')} description="This is a development simulation, not an enterprise approval. The prior version is retained." actions={<><Button variant="secondary" disabled={save.isPending} onClick={()=>setGovernance(null)}>Cancel</Button><Button loading={save.isPending} disabled={!governance||!valid||!governance.confirmed||!governance.reason.trim()||!/^SYNTH-[A-Za-z0-9-]{1,80}$/.test(governance.approvalRef)} onClick={()=>{if(!governance||!valid)return;const {report,action,reason,approvalRef,confirmed}=governance;const input={domain:report.domain,year:report.year,month:report.month,revision:report.revision,metrics:report.metrics,commentary:report.commentary,action,reason,approvalRef,confirmed};if(report.year===year&&report.month===month&&validInput(input))save.mutate(input)}}>Confirm</Button></>}>
      {governance&&<><TextField label="Reason" value={governance.reason} maxLength={1000} disabled={save.isPending} onChange={event=>setGovernance({...governance,reason:event.target.value})}/><TextField label="Synthetic approval reference (SYNTH-...)" value={governance.approvalRef} disabled={save.isPending} onChange={event=>setGovernance({...governance,approvalRef:event.target.value})}/><label className="flex items-center gap-2"><input type="checkbox" checked={governance.confirmed} disabled={save.isPending} onChange={event=>setGovernance({...governance,confirmed:event.target.checked})}/>Confirm this simulated action and retain the prior version</label></>}{save.isError&&<PageMessage variant="error" title="Action not saved. Reload the report."/>}
    </Dialog>
  </>
}
export function TctDomainsPage() {
  const me=useMe()
  const authorized=!!me&&domainCapabilities({username:me.user.username,isExternal:me.user.isExternal,isSystemAdmin:me.isSystemAdmin,authMethod:me.authMethod,roles:me.roles}).read.length>0
  const options=useQuery({queryKey:['tct','domain-options',me?.user.id],enabled:authorized,queryFn:()=>api(PATH+'/options',{schema:DomainOptions})})
  if(!authorized)return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Synthetic domain assignment required"/></>
  return <><h1 className="heading-1">Technology Domains</h1><PageMessage variant="informative" title="Synthetic data only. Assigned domain roles are development-only; production access is not enabled."/>
    {options.isPending&&<p role="status">Loading reporting options…</p>}{options.isError&&<PageMessage variant="error" title="Reporting configuration unavailable"/>}{options.data&&me&&<Domains key={me.user.id} options={options.data} capabilities={options.data.capabilities} userId={me.user.id}/>}</>
}
