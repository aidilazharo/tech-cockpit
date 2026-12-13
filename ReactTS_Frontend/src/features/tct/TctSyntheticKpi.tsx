import {usePublishedReporting} from './published-reporting'
import type {Context} from './tct-reporting.schemas'
export function TctSyntheticKpi({card,context,userId}:{card:string;context:Context;userId:string}){
 const data=usePublishedReporting(context,userId,context.function==='All')
 const value=data.data?.kpis.find(k=>k.card===card)?.value??null
 const rag=value?.rag??null
 return <div className="flex flex-col gap-1 text-sm">
 <p className="text-text-subdued">Official Actual: unavailable</p>
 {value?<><strong>Synthetic preview: {value.value.toFixed(2)}{value.unit}</strong><p>{value.formula}</p><p className="text-text-subdued">{value.source} · manual input · owner: {value.owner} · {value.frequency} · revision {value.revision} · {value.updatedAt} · {value.actor}</p></>:<p className="text-text-subdued">{context.function!=='All'?'Monthly domain values have no function mapping.':'No eligible published synthetic source.'}</p>}
 <p>Official RAG: Not assessed · No approved threshold</p>{!rag&&<p>Synthetic RAG: Not bound at publication</p>}{rag&&<p>Synthetic RAG: <strong>{rag.label}</strong> · version {rag.version} · effective {rag.effective} · {rag.reference} · bound {rag.boundAt}</p>}
 </div>
}
