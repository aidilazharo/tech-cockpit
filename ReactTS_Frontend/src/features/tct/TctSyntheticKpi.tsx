import {useQuery} from '@tanstack/react-query'
import {api} from '../../lib/api'
import {ReportsSchema} from './TctDomainsPage'
import type {Context} from './tct-reporting.schemas'
import {syntheticRag,type Snapshot} from '../../../../NestJS_Backend/src/modules/tct/reporting-workflow'
import {syntheticKpi} from '../../../../NestJS_Backend/src/modules/tct/synthetic-kpi'
export function TctSyntheticKpi({card,context,userId}:{card:string;context:Context;userId:string}){
 const {year,month}=context
 const data=useQuery({queryKey:['tct','domain-reports',userId,year,month],enabled:context.function==='All',queryFn:()=>api('/api/v1/dev/tct/domains?'+new URLSearchParams({year,month}),{schema:ReportsSchema})})
 const workflow=useQuery({queryKey:['tct','workflow',userId,context],queryFn:()=>api<Snapshot>('/api/v1/dev/tct/workflow?'+new URLSearchParams(context))})
 const value=syntheticKpi(card,data.data?.items??[],context)
 const rag=value?syntheticRag(value.value,card==='expense'?'Technology Expense':'Critical-System Availability',year+'-'+month,workflow.data?.thresholds??[]):null
 return <div className="flex flex-col gap-1 text-sm">
 <p className="text-text-subdued">Official Actual: unavailable</p>
 {value?<><strong>Synthetic preview: {value.value.toFixed(2)}{value.unit}</strong><p>{value.formula}</p><p className="text-text-subdued">{value.source} · {value.domain} · revision {value.revision} · {value.updatedAt} · {value.actor}</p></>:<p className="text-text-subdued">{context.function!=='All'?'Monthly domain values have no function mapping.':'No eligible published synthetic source.'}</p>}
 <p>Official RAG: Not assessed · No approved threshold</p>{rag&&<p>Synthetic RAG: <strong>{rag.label}</strong> · version {rag.threshold.version} · effective {rag.threshold.effective} · {rag.threshold.reference}</p>}
 </div>
}
