import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { PageMessage } from '../../components/qi'
const History=z.object({items:z.array(z.object({action:z.string(),actorId:z.string().nullable(),occurredAt:z.string()}))})
export function GateHistory({projectId}:{projectId:string}){
 const me=useMe()
 const query=useQuery({queryKey:['gate','history',me.user.id,projectId],queryFn:()=>api('/api/v1/dev/gate/projects/'+encodeURIComponent(projectId)+'/history',{schema:History})})
 return <details className="rounded-card border border-divider-default p-3"><summary className="font-semibold">Project lifecycle history</summary>
 {query.isPending&&<p>Loading history…</p>}
 {query.isError&&<PageMessage variant="error" title="History unavailable"/>}
 {query.data?.items.length===0&&<p>No stored events for this project.</p>}
 {query.data?.items.map((e,i)=><div key={i} className="border-b border-divider-default py-2 text-sm"><strong>{e.action}</strong><p>{e.occurredAt} · Actor {e.actorId??'System'}</p></div>)}
 </details>
}
