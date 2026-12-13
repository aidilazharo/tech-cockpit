import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query'
import { Button,PageMessage,TextField,Textarea,Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { useMe } from '../../auth/use-me'
import { useTraceStore } from '../traceability/trace-store'
import { useGateReference,GateReferenceSelect } from './GateReference'
import { WorkflowEnvelope,RETURN_SECTIONS,pendingPic,type ReturnSection,type WorkflowAction } from './gate-workflow'
import type { GateProject } from './gate-project.schemas'
export function useGateWorkflow(projectId:string){
 const me=useMe(),client=useQueryClient()
 const path='/api/v1/dev/gate/projects/'+encodeURIComponent(projectId)+'/workflow',key=['gate','workflow',me.user.id,projectId]
 const query=useQuery({queryKey:key,queryFn:()=>api(path,{schema:WorkflowEnvelope})})
 const action=useMutation({mutationFn:(body:WorkflowAction)=>api(path,{method:'POST',schema:WorkflowEnvelope,body}),onSuccess:async result=>{client.setQueryData(key,result);await client.invalidateQueries({queryKey:['gate']})}})
 return {query,action}
}
export function GateWorkflowPanel({project,readOnly=false}:{project:GateProject;readOnly?:boolean}){
 const {query,action}=useGateWorkflow(project.id),trace=useTraceStore(x=>x.enabled)
 const references=useGateReference(project.id)
 const [reason,setReason]=useState(''),[start,setStart]=useState(''),[end,setEnd]=useState(''),[centre,setCentre]=useState(''),[capex,setCapex]=useState(''),[opex,setOpex]=useState(''),[note,setNote]=useState(''),[started,setStarted]=useState(false)
 const [sections,setSections]=useState<ReturnSection[]>([...RETURN_SECTIONS])
 const [pic,setPic]=useState<Record<string,string>>({})
 const [params,setParams]=useSearchParams()
 const state=query.data?.state
 if(query.isError)return <PageMessage variant="error" title="Unable to read workflow"/>
 if(!state)return null
 const locked=state.versions[state.versions.length-1]
 const linked=params.has('approvalVersion')||params.has('approvalStep')||params.has('approvalRevision')
 const staleLink=linked&&(params.get('approvalVersion')!==String(locked?.number)||params.get('approvalStep')!==state.step||params.get('approvalRevision')!==String(state.revision))
 const disabled=readOnly||staleLink||!query.data?.allowedActions.some(name=>name!=='assign-pic')||action.isPending
 function act(name:WorkflowAction['action'],extra:Partial<WorkflowAction>={}){if(readOnly||staleLink||action.isPending||!query.data?.allowedActions.includes(name))return;action.mutate({revision:state!.revision,action:name,...extra})}
 return <section className="flex flex-col gap-3 rounded-card border border-divider-default p-4">
 <h3 className="heading-3">Project Approval &amp; Finance</h3>
 {staleLink&&<><PageMessage variant="warning" title="This approval link is outdated. No action can be recorded from it."/><Button variant="secondary" onClick={()=>setParams({project:project.id})}>Open current project separately</Button></>}
 <PageMessage variant="warning" title={query.data?.canSimulate?'Single-session synthetic workflow: decisions simulated by the development account; no official approvals or emails.':'Synthetic role-scoped workflow: actions require assigned development staff sessions; no official approvals or emails.'}/>
 {trace&&<div className="flex flex-wrap gap-2">{['BR-068','BR-069','BR-070','BR-071','BR-072','BR-073'].map(id=><Tag key={id}>{id}</Tag>)}</div>}
 <Tag>{state.step==='EA'||state.step==='EXCO'?'Pending Approval · '+state.step:state.step==='Date Confirmation'?'Pending Date Confirmation':state.step==='Finance'?'Pending Finance Action':state.step}</Tag><p>Permanent Project ID: {project.id}</p>
 {locked&&<><p>Package version {locked.number}.0 · Locked · MYR {locked.totalMyr.toLocaleString('en-MY',{minimumFractionDigits:2})}</p><p>Original dates: {locked.snapshot.start} to {locked.snapshot.end}</p><p>Submitted cost centre: {locked.snapshot.costCentre}</p>{locked.architecture&&<p>Architecture snapshot: {locked.architecture.architect} · {locked.architecture.applications.join(', ')}</p>}<details><summary>View locked package</summary><pre className="overflow-auto whitespace-pre-wrap text-sm">{JSON.stringify(locked.snapshot,null,2)}</pre></details></>}
 {state.eaSource!==null&&<p>EA decision recorded for version {state.eaSource}.0{state.eaSource!==locked?.number?' (retained prior decision; not a review of amended text)':''}</p>}
 {state.excoDate&&<p>EXCO approval date: {state.excoDate}</p>}{state.tbpAt&&<p>TBP recorded: {state.tbpAt}</p>}
 {state.step==='Returned'&&<PageMessage variant="informative" title={'Returned by '+state.returnedBy+'. Returned sections: '+(state.returnedSections.length?state.returnedSections.join(', '):'All')+'. Reopen Draft Preparation and resubmit a new version.'}/>}
 {!readOnly&&(state.step==='EA'||state.step==='EXCO')&&<><h4 className="heading-4">Current approval step: {state.step}</h4><Button disabled={disabled} onClick={()=>{if(window.confirm('Simulate '+state.step+' approval of this locked version?'))act('approve')}}>{query.data?.canSimulate?'Simulate Approve Package':'Approve Synthetic Package'}</Button><Textarea label="Return reason" value={reason} onChange={e=>setReason(e.target.value)} disabled={disabled}/><fieldset className="grid gap-2"><legend>Return sections</legend>{RETURN_SECTIONS.map(section=><label key={section} className="flex items-center gap-2"><input type="checkbox" disabled={disabled} checked={sections.includes(section)} onChange={e=>setSections(old=>e.target.checked?[...old,section]:old.filter(v=>v!==section))}/>{section}</label>)}</fieldset><Button variant="secondary" disabled={disabled||!reason.trim()||!sections.length} onClick={()=>act('return',{reason,sections})}>Return for Amendments</Button></>}
 {!readOnly&&state.step==='TBP'&&<><TextField label="Synthetic TBP evidence reference" value={reason} onChange={e=>setReason(e.target.value)} disabled={disabled}/><Button disabled={disabled||!reason.trim()} onClick={()=>act('tbp',{reason})}>Record simulated TBP approval</Button></>}
 {!readOnly&&state.step==='Date Confirmation'&&<><Textarea label="Retention justification / revision reason" value={reason} onChange={e=>setReason(e.target.value)} disabled={disabled}/><label><input type="checkbox" checked={started} disabled={disabled} onChange={e=>setStarted(e.target.checked)}/> Confirm work genuinely started before approval</label><Button disabled={disabled||!started||!reason.trim()} onClick={()=>act('retain-dates',{reason,started})}>Retain original dates</Button><TextField label="Revised start" type="date" value={start} onChange={e=>{const value=e.target.value;setStart(value);if(value&&locked){const days=Date.parse(locked.snapshot.end)-Date.parse(locked.snapshot.start);const proposed=new Date(Date.parse(value)+days);if(Number.isFinite(proposed.getTime()))setEnd(proposed.toISOString().slice(0,10))}}} disabled={disabled}/><TextField label="Revised end" type="date" value={end} onChange={e=>setEnd(e.target.value)} disabled={disabled}/><Button disabled={disabled||!start||!end||!reason.trim()} onClick={()=>act('revise-dates',{reason,start,end})}>Confirm revised dates</Button></>}
 {state.executionStart&&<p>Execution baseline: {state.executionStart} to {state.executionEnd} · {state.dateTreatment}</p>}
 {pendingPic(state).length>0&&['TBP','Date Confirmation','Finance'].includes(state.step)&&<section className="grid gap-2"><h4 className="heading-4">Pending PIC assignments ({pendingPic(state).length})</h4><p>Assign missing activity owners before Execution; approved package remains unchanged.</p>{pendingPic(state).map(row=><div key={row.id}><p>{row.activity}</p><GateReferenceSelect label="Activity PIC" value={pic[row.id]??''} items={references.data?.staff??[]} disabled={readOnly||action.isPending||!query.data?.allowedActions.includes('assign-pic')} onChange={value=>setPic(old=>({...old,[row.id]:value}))}/><Button disabled={readOnly||action.isPending||!pic[row.id]||!query.data?.allowedActions.includes('assign-pic')} onClick={()=>act('assign-pic',{activityId:row.id,pic:pic[row.id]})}>Assign PIC</Button></div>)}</section>}
 {Object.keys(state.picAssignments).length>0&&<details><summary>Post-approval activity owners</summary>{Object.entries(state.picAssignments).map(([id,owner])=><p key={id}>{locked?.snapshot.delivery.find(row=>row.id===id)?.activity??id}: {references.data?.staff.find(user=>user.id===owner)?.name??owner}</p>)}</details>}
 {!readOnly&&state.step==='Finance'&&<><Button disabled={disabled} onClick={()=>act('confirm-centre')}>Confirm Cost Centre</Button><GateReferenceSelect label="Revised synthetic Cost Centre" value={centre} items={(references.data?.centres??[]).filter(x=>x.active).map(x=>({id:x.code,name:x.name}))} codeFirst disabled={disabled||!references.isSuccess} onChange={setCentre}/><Textarea label="Reason for Finance Amendment" value={reason} onChange={e=>setReason(e.target.value)} disabled={disabled}/><Button variant="secondary" disabled={disabled||!centre.trim()||!reason.trim()} onClick={()=>act('revise-centre',{centre,reason})}>Confirm Revised Cost Centre</Button>{state.centre&&<PageMessage variant="success" title={'Confirmed by synthetic Finance · '+state.centre}/>}
 <TextField label="CAPEX Project Code" value={capex} onChange={e=>setCapex(e.target.value)} disabled={disabled}/><TextField label="OPEX Project Code" value={opex} onChange={e=>setOpex(e.target.value)} disabled={disabled}/><Textarea label="Asset Inventory Note (optional)" value={note} onChange={e=>setNote(e.target.value)} disabled={disabled}/><Button disabled={disabled||!state.centre||pendingPic(state).length>0||capex.trim().length<10||!opex.trim()} onClick={()=>{if(window.confirm('Simulate Finance completion and move the synthetic project to Execution?'))act('finance-complete',{capex,opex,assetNote:note})}}>Confirm Charge Codes</Button></>}
 {state.step==='Execution'&&<><PageMessage variant="success" title="Synthetic Finance completed · Execution"/><p>Confirmed centre: {state.centre}</p><p>CAPEX: {state.capex} · OPEX: {state.opex}</p><p>Project Charge Code: {state.chargeCode}</p><p>Asset note: {state.assetNote||'None'}</p><p>Completed at: {state.financeAt}</p></>}
 {action.isError&&<PageMessage variant="error" title={action.error instanceof Error?action.error.message:'Action failed'}/>}
 <h4 className="heading-4">Version and decision history</h4>
 {state.versions.map(v=><details key={v.number}><summary>Package {v.number}.0 · {v.submittedAt} · {v.returnTo}</summary><pre className="overflow-auto whitespace-pre-wrap text-sm">{JSON.stringify(v.snapshot,null,2)}</pre></details>)}
 {state.history.map(e=><div key={e.sequence} className="border-b border-divider-default py-2 text-sm"><strong>{e.role} · {e.action} · v{e.version}.0</strong><p>{e.at} · Actor {e.actor}</p>{e.comment&&<p>{e.comment}</p>}</div>)}
 </section>
}
