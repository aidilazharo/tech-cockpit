import { useState } from 'react'
import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { Button,PageMessage,Textarea } from '../../components/qi'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { GateNotificationDiagnostics } from './GateNotificationDiagnostics'
import { GateFxAdmin,useGateFx } from './GateFxAdmin'
import { MasterWrite,MasterData,type MasterData as Data } from './gate-master'
const Admin=MasterWrite.extend({staff:z.array(z.object({id:z.string(),name:z.string()})),governance:z.unknown(),mode:z.literal('synthetic-configuration')})
const PATH='/api/v1/dev/gate/projects/administration'
function Entry({onClick}:{onClick:()=>void}){const fx=useGateFx();return fx.data?.canEdit?<Button variant="secondary" onClick={onClick}>PMO Administration</Button>:null}
function Editor({data,revision}:{data:Data;revision:number}){
 const client=useQueryClient(),[raw,setRaw]=useState(()=>JSON.stringify(data,null,2))
 let parsed:Data|null=null,error=''
 try{parsed=MasterData.parse(JSON.parse(raw))}catch(e){error=e instanceof z.ZodError?e.issues.map(i=>i.path.join('.')+': '+i.message).join('; '):'Invalid JSON'}
 const save=useMutation({mutationFn:(value:Data)=>api(PATH,{method:'PUT',schema:MasterWrite,body:{...value,revision}}),onSuccess:async()=>{await client.invalidateQueries({queryKey:['gate']})}})
 return <details className="rounded-card border border-divider-default p-3"><summary>Edit synthetic master data (bulk configuration)</summary>
 <p>Retain unique portfolio routes, initiative IDs and centre codes. Use active staff IDs below. Changes apply prospectively; existing approvals and project assignments are not rewritten.</p>
 <Textarea label="Portfolio, Strategy Plan and Cost Centre configuration" value={raw} onChange={e=>setRaw(e.target.value)} disabled={save.isPending}/>
 {error&&<PageMessage variant="error" title={error}/>}
 {save.isError&&<PageMessage variant="error" title="Master update rejected; reload before retrying."/>}
 <Button disabled={!parsed||save.isPending||JSON.stringify(parsed)===JSON.stringify(data)} onClick={()=>{if(parsed&&window.confirm('Save revised synthetic master data?'))save.mutate(parsed)}}>Save master configuration</Button>
 <Button variant="secondary" disabled={save.isPending} onClick={()=>setRaw(JSON.stringify(data,null,2))}>Reset changes</Button>
 </details>
}
function Panel(){const me=useMe(),q=useQuery({queryKey:['gate','administration',me.user.id],queryFn:()=>api(PATH,{schema:Admin})});if(q.isError)return <PageMessage variant="error" title="Administration unavailable or unauthorized"/>;if(!q.data)return <p>Loading administration…</p>;const d=q.data;
 return <section className="flex flex-col gap-3"><h2 className="heading-3">PMO Administration</h2><PageMessage variant="informative" title="Synthetic configuration only. Business approval and assignment decisions remain separately authorized."/>
 <GateFxAdmin/><GateNotificationDiagnostics/><Editor key={d.revision} data={{master:d.master,centres:d.centres}} revision={d.revision}/>
 <details><summary>Active synthetic staff IDs</summary>{d.staff.map(u=><p key={u.id}>{u.name} — {u.id}</p>)}</details>
 <details><summary>Portfolio routing</summary>{d.master.routes.map(r=><p key={r.portfolio}>{r.portfolio}: {d.staff.find(x=>x.id===r.staffId)?.name??r.staffId}</p>)}</details>
 <details><summary>Strategy Plan Y2027</summary>{d.master.initiatives.map(r=><p key={r.id}>{r.title} · {r.portfolioId} · {r.year} · {r.approved&&r.mappingVerified?'Eligible':'Not eligible'}</p>)}</details>
 <details><summary>Cost Centre master</summary>{d.centres.map(r=><p key={r.code}>{r.company} · {r.code} · {r.name} · {r.active?'Active':'Closed'}</p>)}</details>
 <details><summary>Governance configuration (read only)</summary><pre className="whitespace-pre-wrap text-sm">{JSON.stringify(d.governance,null,2)}</pre></details>
 <p>Role assignments require authorized server configuration. No administrator can overwrite an approval decision.</p></section>}
export const GateAdministration={Entry,Panel}
