import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { Button,PageMessage } from '../../components/qi'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { GateNotificationDiagnostics } from './GateNotificationDiagnostics'
import { GateFxAdmin,useGateFx } from './GateFxAdmin'
const Admin=z.object({staff:z.array(z.object({id:z.string(),name:z.string()})),governance:z.unknown(),master:z.object({routes:z.array(z.object({portfolio:z.string(),staffId:z.string()})),initiatives:z.array(z.object({id:z.string(),title:z.string(),portfolioId:z.string(),year:z.number(),approved:z.boolean(),mappingVerified:z.boolean()}))}),centres:z.array(z.object({company:z.string(),code:z.string(),name:z.string(),active:z.boolean()})),mode:z.literal('synthetic-configuration')})
function Entry({onClick}:{onClick:()=>void}){const fx=useGateFx();return fx.data?.canEdit?<Button variant="secondary" onClick={onClick}>PMO Administration</Button>:null}
function Panel(){const me=useMe(),q=useQuery({queryKey:['gate','administration',me.user.id],queryFn:()=>api('/api/v1/dev/gate/projects/administration',{schema:Admin})});if(q.isError)return <PageMessage variant="error" title="Administration unavailable or unauthorized"/>;if(!q.data)return <p>Loading administration…</p>;const d=q.data;
 return <section className="flex flex-col gap-3"><h2 className="heading-3">PMO Administration</h2><PageMessage variant="informative" title="Synthetic configuration only. Business approval and assignment decisions remain separately authorized."/>
 <GateFxAdmin/><GateNotificationDiagnostics/><details><summary>Portfolio routing</summary>{d.master.routes.map(r=><p key={r.portfolio}>{r.portfolio}: {d.staff.find(x=>x.id===r.staffId)?.name??r.staffId}</p>)}</details>
 <details><summary>Strategy Plan Y2027</summary>{d.master.initiatives.map(r=><p key={r.id}>{r.title} · {r.portfolioId} · {r.year} · {r.approved&&r.mappingVerified?'Eligible':'Not eligible'}</p>)}</details>
 <details><summary>Cost Centre master</summary>{d.centres.map(r=><p key={r.code}>{r.company} · {r.code} · {r.name} · {r.active?'Active':'Closed'}</p>)}</details>
 <details><summary>Governance configuration (read only)</summary><pre className="whitespace-pre-wrap text-sm">{JSON.stringify(d.governance,null,2)}</pre></details>
 <p>Routing, role and centre master changes require authorized server configuration. No administrator can overwrite an approval decision.</p></section>}
export const GateAdministration={Entry,Panel}
