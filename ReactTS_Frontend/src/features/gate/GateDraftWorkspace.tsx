import { useEffect, useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Button, Dropdown, PageMessage, Tag, TextField, Textarea } from '../../components/qi'
import { api } from '../../lib/api'
import { useMe } from '../../auth/use-me'
import { useTraceStore } from '../traceability/trace-store'
import { useGateReference,GateReferenceSelect,GateArchitecture } from './GateReference'
import { permittedReturnedSections } from './gate-workflow'
import { useGateWorkflow } from './GateWorkflowPanel'
import { useGateFx } from './GateFxAdmin'
import { invalidFx } from './gate-fx'
import { GateCostEditor } from './GateCostEditor'
import { financialIssues, implementationTotals } from './gate-finance'
import { ApprovalRecord, type ApprovalData } from './gate-draft.schemas'
import type { GateProject } from './gate-project.schemas'

const TABS = ['Project Details', 'Implementation Cost', 'Pre and Post Project Cost', 'Benefit', 'Delivery Plan', 'Summary Overview'] as const
type Tab = typeof TABS[number]
function blank(project: GateProject): ApprovalData {
  return { implementationCosts: [], contingencyPercent: 5, contingencyReason: '', recurringAnswer: '', recurringCosts: [], overview: project.overview, programme: '', category: '', sponsor: '', businessOwner: '', businessProductOwner: '', costCentre: '', start: '', end: '', benefitsAnswer: '', benefitsJustification: '', benefits: [], delivery: [] }
}
function issues(d: ApprovalData): Record<Tab, string[]> {
  const details = [['Project Overview', d.overview], ['Programme', d.programme], ['Project Category', d.category], ['EXCO Sponsor', d.sponsor], ['Business Owner', d.businessOwner], ['Business Product Owner', d.businessProductOwner], ['Responsible Cost Centre', d.costCentre], ['Project Start Date', d.start], ['Project End Date', d.end]].filter(([,value]) => !value.trim()).map(([label]) => label)
  if (d.start && d.end && d.end < d.start) details.push('End date before start date')
  const benefits: string[] = []
  if (!d.benefitsAnswer) benefits.push('Benefits declaration')
  if (d.benefitsAnswer === 'No' && !d.benefitsJustification.trim()) benefits.push('No-benefit justification')
  if (d.benefitsAnswer === 'Yes') {
    if (!d.benefits.length) benefits.push('Add a benefit summary')
    d.benefits.forEach((row,i) => { if (!row.summary.trim()) benefits.push('Benefit ' + (i+1) + ': summary') })
  }
  const delivery = d.delivery.flatMap((row,i) => [
    !row.activity.trim() && 'Activity', !row.start && 'Start date', !row.end && 'End date', row.start && row.end && row.end < row.start && 'End date before start date',
  ].filter(Boolean).map(issue => 'Row ' + (i+1) + ': ' + issue))
  const financial=financialIssues(d)
  if(implementationTotals(d).total>=250000)financial.implementation.push('MVP1a threshold exceeded')
  return { 'Project Details': details, 'Implementation Cost': financial.implementation, 'Pre and Post Project Cost': financial.recurring, 'Benefit': benefits, 'Delivery Plan': delivery, 'Summary Overview': [] }
}
export function GateDraftWorkspace({ project }: { project: GateProject }) {
  const me = useMe()
  const trace = useTraceStore(s => s.enabled)
  const workflow=useGateWorkflow(project.id)
  const references=useGateReference(project.id)
  const fx=useGateFx()
  const architectureConfirmed=references.data?.architecture.ready===true
  const canEdit = project.canEditDraft ?? (import.meta.env.MODE === 'offline')
  const path = '/api/v1/dev/gate/projects/' + encodeURIComponent(project.id) + '/draft'
  const query = useQuery({ queryKey: ['gate', 'draft', me.user.id, project.id], queryFn: () => api(path, { schema: ApprovalRecord }), staleTime: Infinity })
  const [tab,setTab] = useState<Tab>('Project Details')
  const [data,setData] = useState<ApprovalData | null>(null)
  const [revision,setRevision] = useState(0)
  const [dirty,setDirty] = useState(false)
  const [savedAt,setSavedAt] = useState<string|null>(null)
  const [error,setError] = useState(false)
  useEffect(() => {
    if (query.data && data === null) {
      setData(query.data.data ?? blank(project)); setRevision(query.data.revision); setSavedAt(query.data.updatedAt)
    }
  }, [query.data, data, project])
  const save = useMutation({
    mutationFn: (value: ApprovalData) => api(path, { method: 'PUT', schema: ApprovalRecord, body: { revision, data: value } }),
    onSuccess: record => { setRevision(record.revision); setSavedAt(record.updatedAt); setDirty(false); setError(false) },
    onError: () => setError(true),
  })
  // Lock edits during the serialized save; preserve unsaved data on error.
  useEffect(() => {
    if (!canEdit || !data || !dirty || error || save.isPending) return
    const timer = window.setTimeout(() => save.mutate(data), 700)
    return () => window.clearTimeout(timer)
  }, [canEdit, data, dirty, error, save])
  useEffect(() => {
    if (!dirty) return
    const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', prevent)
    return () => window.removeEventListener('beforeunload', prevent)
  }, [dirty])
  if (query.isError) return <PageMessage variant="error" title="Unable to load approval draft" />
  if (!data) return <p role="status">Loading approval draft…</p>
  const returned=workflow.query.data?.state?.step==='Returned'
  const editableSections=permittedReturnedSections(workflow.query.data?.state??null)
  const sectionLocked=returned&&tab!=='Summary Overview'&&!editableSections.includes(tab)
  const disabled = !canEdit || !workflow.query.isSuccess || save.isPending || workflow.action.isPending || sectionLocked
  function update(patch: Partial<ApprovalData>) { if (disabled) return; setData(current => current ? { ...current, ...patch } : current); setDirty(true); setError(false) }
  const missing = issues(data)
  if(!fx.isSuccess||invalidFx(data.implementationCosts,fx.data.rates))missing['Implementation Cost'].push('Refresh year-specific master exchange rates')
  if(references.isSuccess){const active=references.data.staff.map(x=>x.id);if(data.costCentre&&!references.data.centres.some(x=>x.active&&x.code===data.costCentre))missing['Project Details'].push('Select active cost centre');if(data.sponsor&&!references.data.sponsors.some(x=>x.id===data.sponsor))missing['Project Details'].push('Select configured sponsor');if([data.businessOwner,data.businessProductOwner].some(id=>id&&!active.includes(id)))missing['Project Details'].push('Select active business owners');if(data.delivery.some(row=>row.pic&&!active.includes(row.pic)))missing['Delivery Plan'].push('Select active PIC');}
  const total = Object.values(missing).reduce((sum,rows) => sum+rows.length,0)
  const duration = data.start && data.end && data.end >= data.start ? Math.round((Date.parse(data.end)-Date.parse(data.start))/86400000) : null
  return <section className="flex flex-col gap-4">
    <h3 className="heading-3">Draft Preparation</h3>
    {trace && <div className="flex flex-wrap gap-2">{['BR-061','BR-062','BR-063','BR-064','BR-065','BR-066','BR-067'].map(id => <Tag key={id}>{id}</Tag>)}</div>}
    <p role="status">{save.isPending ? 'Saving…' : error ? 'Save failed — draft retained on this screen' : dirty ? 'Unsaved changes' : savedAt ? 'Draft saved · revision ' + revision : 'New draft'}</p>
    {error && <><PageMessage variant="error" title="Draft save failed or revision changed. Copy unsaved changes before reloading." /><Button disabled={!canEdit || save.isPending} onClick={() => save.mutate(data)}>Retry save</Button></>}
    {returned&&<PageMessage variant="informative" title={'Returned sections: '+editableSections.join(', ')+'. Other sections are reference only.'}/>}
    {!canEdit && <PageMessage variant="informative" title="Reference only — assigned team members can edit." />}
    <div aria-label="Draft preparation sections" className="flex flex-wrap gap-2">{TABS.map(name => <Button key={name} variant={tab === name ? 'primary' : 'secondary'} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}{missing[name].length ? ' (' + missing[name].length + ')' : ''}</Button>)}</div>
    {tab === 'Project Details' && <div className="grid gap-3 md:grid-cols-2">
      <TextField label="Project Title" readOnly value={project.title} /><TextField label="Portfolio" readOnly value={project.portfolio} />
      <Dropdown label="Programme" required value={data.programme} options={['TDA 2.0','ROP'].map(value => ({value,label:value}))} disabled={disabled} onValueChange={value => update({programme: value === 'TDA 2.0' || value === 'ROP' ? value : ''})} />
      <TextField label="Project Category" required value={data.category} disabled={disabled} onChange={e=>update({category:e.target.value})} />
      <Textarea label="Project Overview" required value={data.overview} disabled={disabled} onChange={e=>update({overview:e.target.value})} />
      {(['sponsor','businessOwner','businessProductOwner'] as const).map((key,i) => <GateReferenceSelect key={key} label={['EXCO Sponsor','Business Owner','Business Product Owner'][i]} value={data[key]} items={(key==='sponsor'?references.data?.sponsors:references.data?.staff)??[]} disabled={disabled||!references.isSuccess||(key==='sponsor'&&returned&&workflow.query.data?.state?.returnedBy==='EXCO')} onChange={value=>update({[key]:value})}/>)}
      <TextField label="Portfolio Lead" readOnly value={references.data?.staff.find(x=>x.id===project.portfolioLeadId)?.name??project.portfolioLeadId??''}/>
      <TextField label="Workstream Lead" readOnly value={references.data?.staff.find(x=>x.id===project.workstreamLeadId)?.name??project.workstreamLeadId??''}/>
      <TextField label="Product Manager" readOnly value={references.data?.staff.find(x=>x.id===project.productManagerId)?.name??project.productManagerId??''}/>
      <h4 className="heading-4 md:col-span-2">Dates, Applications and Cost Centre</h4>
      <TextField label="Project Start Date" type="date" required value={data.start} disabled={disabled} onChange={e=>update({start:e.target.value})} />
      <TextField label="Project End Date" type="date" required value={data.end} disabled={disabled} onChange={e=>update({end:e.target.value})} />
      <TextField label="Project Duration (days)" readOnly value={duration === null ? '' : String(duration)} />
      <GateReferenceSelect label="Responsible Cost Centre" value={data.costCentre} items={(references.data?.centres??[]).filter(x=>x.active).map(x=>({id:x.code,name:x.name}))} codeFirst disabled={disabled||!references.isSuccess} onChange={value=>update({costCentre:value})} hint="If unsure, refer to the Finance InterCo Team."/>
      <div className="md:col-span-2"><GateArchitecture projectId={project.id}/></div>
      {references.isError&&<PageMessage variant="error" title="Synthetic reference data unavailable; submission held."/>}
    </div>}
    {(tab === 'Implementation Cost' || tab === 'Pre and Post Project Cost') && <GateCostEditor data={data} update={update} disabled={disabled} recurring={tab === 'Pre and Post Project Cost'} />}
    {tab === 'Benefit' && <div className="flex flex-col gap-3">
      <Dropdown label="Does this project have benefits?" required value={data.benefitsAnswer} options={['Yes','No'].map(value=>({value,label:value}))} disabled={disabled} onValueChange={value=>{if(value==='No' && data.benefits.length && !window.confirm('Remove current draft benefit summaries?'))return; update({benefitsAnswer:value==='Yes'?'Yes':'No', ...(value==='No'?{benefits:[]}:{})})}} />
      {data.benefitsAnswer === 'No' && <Textarea label="Justification for No Benefit" required value={data.benefitsJustification} disabled={disabled} onChange={e=>update({benefitsJustification:e.target.value})} />}
      {data.benefitsAnswer === 'Yes' && <>
        {data.benefits.map((row,i) => <div key={row.id} className="grid gap-2 rounded-card border border-divider-default p-3">
          <Dropdown label={'KPI Type ' + (i+1)} value={row.type} options={['Financial KPI','Operational KPI','Others'].map(value=>({value,label:value}))} disabled={disabled} onValueChange={value=>update({benefits:data.benefits.map(x=>x.id===row.id?{...x,type:value==='Financial KPI'||value==='Operational KPI'?value:'Others'}:x)})} />
          <Textarea label={'Benefits Summary ' + (i+1)} required value={row.summary} disabled={disabled} onChange={e=>update({benefits:data.benefits.map(x=>x.id===row.id?{...x,summary:e.target.value}:x)})} />
          <Button variant="secondary" disabled={disabled} onClick={()=>update({benefits:data.benefits.filter(x=>x.id!==row.id)})}>Delete Benefit</Button>
        </div>)}
        <Button disabled={disabled || data.benefits.length>=100} onClick={()=>update({benefits:[...data.benefits,{id:crypto.randomUUID(),type:'Financial KPI',summary:''}]})}>Add Benefit</Button>
      </>}
      <Button variant="secondary" onClick={()=>setTab('Delivery Plan')}>Continue to Delivery Plan</Button>
    </div>}
    {tab === 'Delivery Plan' && <div className="flex flex-col gap-3">
      {data.delivery.map((row,i)=><div key={row.id} className="grid gap-2 rounded-card border border-divider-default p-3 md:grid-cols-2">
        {(['activity','start','end','remarks'] as const).map((key,j)=><TextField key={key} label={['Activity','Start Date','End Date','Remarks'][j]+' '+(i+1)} type={key==='start'||key==='end'?'date':'text'} required={key!=='remarks'} disabled={disabled} value={row[key]} onChange={e=>update({delivery:data.delivery.map(x=>x.id===row.id?{...x,[key]:e.target.value}:x)})} />)}
        <GateReferenceSelect label={'PIC (optional) '+(i+1)} value={row.pic} items={references.data?.staff??[]} disabled={disabled||!references.isSuccess} onChange={value=>update({delivery:data.delivery.map(x=>x.id===row.id?{...x,pic:value}:x)})}/>
        <Button variant="secondary" disabled={disabled} onClick={()=>update({delivery:data.delivery.filter(x=>x.id!==row.id)})}>Delete Activity</Button>
      </div>)}
      <Button disabled={disabled || data.delivery.length>=100} onClick={()=>update({delivery:[...data.delivery,{id:crypto.randomUUID(),activity:'',pic:'',start:'',end:'',remarks:''}]})}>Add Activity</Button>
      <p>{data.delivery.filter(row=>!row.pic.trim()).length} activities pending PIC assignment. PIC does not block draft preparation.</p>
      <Button variant="secondary" onClick={()=>setTab('Summary Overview')}>Continue to Summary Overview</Button>
    </div>}
    {tab === 'Summary Overview' && <><h4 className="heading-4">{total} outstanding items</h4>
      {TABS.filter(name=>name!=='Summary Overview').map(name=><div key={name} className="rounded-card border border-divider-default p-3"><strong>{name}: {missing[name].length ? missing[name].length+' outstanding' : 'No draft field gaps detected'}</strong>{missing[name].map(item=><p key={item}>{item}</p>)}<Button variant="secondary" onClick={()=>setTab(name)}>Resolve / View {name}</Button></div>)}
      <PageMessage variant="warning" title="Synthetic submission only: no live TRM, staff or cost-centre verification. Approvals are simulated, not official." />
      <p>Architecture source: {architectureConfirmed?'Synthetic TRM fixture ready (read-only)':'Source unavailable; submission held'}</p>
      <Button disabled={disabled||dirty||revision===0||total>0||!architectureConfirmed||!workflow.query.data?.allowedActions.includes('submit')||workflow.action.isPending} onClick={()=>{if(window.confirm('Lock this saved synthetic package and submit for simulated approval?'))workflow.action.mutate({revision:workflow.query.data?.state?.revision??0,action:'submit',draftRevision:revision})}}>Submit Project Approval</Button>
      {!workflow.query.data?.allowedActions.includes('submit')&&<p>Submission requires an assigned synthetic team member and configured governance actors, or the explicitly enabled simulator.</p>}
      {workflow.action.isError&&<PageMessage variant="error" title={workflow.action.error instanceof Error?workflow.action.error.message:'Submission failed'}/>} </>}
    <Button variant="secondary" disabled={!canEdit || !dirty || save.isPending} onClick={()=>save.mutate(data)}>Save draft now</Button>
  </section>
}
