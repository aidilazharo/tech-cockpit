import { useQuery } from '@tanstack/react-query'
import { PageMessage } from '../../components/qi'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { NoticeEnvelope } from './gate-notifications'
export function GateNotificationDiagnostics(){
 const me=useMe(),q=useQuery({queryKey:['gate','notification-diagnostics',me.user.id],queryFn:()=>api('/api/v1/dev/gate/projects/notification-diagnostics',{schema:NoticeEnvelope}),refetchInterval:60000});
 return <details className="rounded-card border border-divider-default p-3"><summary>Restricted notification diagnostics</summary><PageMessage variant="informative" title="Synthetic previews and reminders only. No message has been sent. Browser reminders reconcile while the application is open."/>
 {q.isError&&<PageMessage variant="error" title="Diagnostics unavailable or unauthorized"/>}
 {q.data?.items.length===0&&<p>No notification events yet.</p>}
 {q.data?.items.map(n=><details key={n.key}><summary>{n.subject} · {n.createdAt}</summary><p>Recipient ID: {n.recipientId} · {n.status}</p><pre className="whitespace-pre-wrap text-sm">{n.body}</pre><p>Authenticated in-app route: {n.link}</p></details>)}
 </details>
}
