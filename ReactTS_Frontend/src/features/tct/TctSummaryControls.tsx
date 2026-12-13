import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {Button,TextField} from '../../components/qi'
import {api} from '../../lib/api'
import type {Snapshot,Command} from '../../../../NestJS_Backend/src/modules/tct/reporting-workflow'
import type {Context} from './tct-reporting.schemas'
export function TctSummaryControls({snapshot,disabled,onSave}:{snapshot:Snapshot;disabled?:boolean;onSave:(command:Command)=>void}){
 const [reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false)
 const enabled=snapshot.summaryEnabled===true
 const [approvalRef,setApprovalRef]=useState(''),[reviewReason,setReviewReason]=useState(''),[reviewConfirmed,setReviewConfirmed]=useState(false)
 return <details className="rounded-card border border-divider-default p-3"><summary className="font-semibold">Machine summary development controls</summary>
 <p className="text-sm text-text-subdued">Deterministic synthetic adapter, not a live AI service. Generation creates drafts only. Status: {enabled?'Enabled':'Disabled'}</p>
 <TextField label="Enablement change reason" value={reason} disabled={disabled} onChange={e=>setReason(e.target.value)}/>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={disabled} onChange={e=>setConfirmed(e.target.checked)}/>Confirm enablement change</label>
 <Button disabled={disabled||!confirmed||!reason.trim()} onClick={()=>onSave({action:'summary-enable',revision:snapshot.revision,enabled:!enabled,reason,confirmed})}>{enabled?'Disable':'Enable'} synthetic summaries</Button>
 <div className="flex flex-wrap gap-2">{(['3/5','4/5'] as const).map(section=><Button key={section} variant="secondary" disabled={disabled||!enabled||!snapshot.projects?.length} onClick={()=>onSave({action:'generate',revision:snapshot.revision,section})}>Generate {section} draft</Button>)}</div>
 <h4 className="font-semibold">Review and simulated publication</h4><p className="text-sm text-text-subdued">Synthetic administrator simulates review only. The selected machine draft version is immutable within prior snapshots.</p><TextField label="Synthetic review or publication reference" value={approvalRef} disabled={disabled} onChange={e=>setApprovalRef(e.target.value)}/><TextField label="Review or publication reason" value={reviewReason} disabled={disabled} onChange={e=>setReviewReason(e.target.value)}/><label className="flex gap-2 text-sm"><input type="checkbox" checked={reviewConfirmed} disabled={disabled} onChange={e=>setReviewConfirmed(e.target.checked)}/>Confirm this exact synthetic summary version</label>
 {(snapshot.summaries??[]).map(draft=><article key={draft.section+draft.version} className="rounded-card border border-divider-default p-2 text-sm"><strong>{draft.section} · v{draft.version} · {draft.state} · Machine-generated</strong><p className="whitespace-pre-wrap">{draft.text}</p><p>Source references: {draft.sources.join(' · ')}</p>{draft.review&&<p>Reviewed version {draft.review.version} · {draft.review.reference} · {draft.review.actor} · {draft.review.at}</p>}{draft.state!=='Published'&&<Button variant="secondary" disabled={disabled||!enabled||!reviewConfirmed||!approvalRef.startsWith('SYNTH-')||!reviewReason.trim()} onClick={()=>onSave({action:draft.state==='Draft'?'review-summary':'publish-summary',revision:snapshot.revision,section:draft.section,summaryVersion:draft.version,reference:approvalRef,reason:reviewReason,confirmed:reviewConfirmed})}>{draft.state==='Draft'?'Review this draft':'Simulate publication'}</Button>}</article>)}
 </details>
}
export function TctSummaryPreview({context,userId,section}:{context:Context;userId:string;section:'3/5'|'4/5'}){
 const query=useQuery({queryKey:['tct','workflow',userId,context],queryFn:()=>api<Snapshot>('/api/v1/dev/tct/workflow?'+new URLSearchParams(context))})
 const draft=query.data?.summaries?.find(s=>s.section===section)
 if(!draft)return null
 return <section className="rounded-card border border-divider-default p-3 text-sm"><strong>Machine-generated · synthetic {draft.state} · v{draft.version}</strong><p className="whitespace-pre-wrap">{draft.text}</p><p>Source references: {draft.sources.join(' · ')}</p>{draft.review&&<p>Reviewed version {draft.review.version} · {draft.review.reference} · {draft.review.actor}</p>}{draft.state!=='Published'&&<p>Draft/review preview only. Not published commentary.</p>}</section>
}
