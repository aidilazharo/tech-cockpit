import {PageMessage,Button} from '../../components/qi'
import {ReportingFilters,contextAvailable} from './ReportingFilters'
import {useTctReportingContext} from './reporting-context'
import {usePublishedReporting} from './published-reporting'
import {TctSyntheticKpi} from './TctSyntheticKpi'
import type {Context,ReportingOptions} from './tct-reporting.schemas'
export function TctPublishedSummary({context,userId,section}:{context:Context;userId:string;section:'3/5'|'4/5'}){
 const data=usePublishedReporting(context,userId),summary=data.data?.summaries.find(s=>s.section===section)
 if(!summary)return <p className="text-sm text-text-subdued">No published synthetic summary.</p>
 return <section className="rounded-card border border-divider-default p-3 text-sm"><strong>Published synthetic machine summary · v{summary.version}</strong><p className="whitespace-pre-wrap">{summary.text}</p><p>Source references: {summary.sources.join(' · ')}</p><p>Review: {summary.review?.reference} · Publication: {summary.publication?.reference}</p></section>
}
export function TctPublishedView({options,userId}:{options:ReportingOptions;userId:string}){
 const [context,setContext]=useTctReportingContext(userId,options),valid=contextAvailable(context,options)
 const data=usePublishedReporting(context,userId,valid)
 return <><ReportingFilters options={options} context={context} onChange={setContext}/>{!valid&&<PageMessage variant="warning" title="Reset unavailable reporting selections"/>}
 {valid&&data.isPending&&<p role="status">Loading published reporting…</p>}{data.isError&&<PageMessage variant="error" title="Published reporting unavailable" action={<Button onClick={()=>void data.refetch()}>Retry</Button>}/>}
 {valid&&data.isSuccess&&<div className="grid gap-4 lg:grid-cols-2">{options.layout.map(group=><section key={group.section} className="flex flex-col gap-2"><h2 className="heading-3">{group.title}</h2>{(group.section==='3/5'||group.section==='4/5')&&<TctPublishedSummary context={context} userId={userId} section={group.section}/>}<div className="grid gap-2 sm:grid-cols-2">{group.cards.map(card=><article key={card.id} className="rounded-card border border-divider-default p-3"><h3 className="font-semibold">{card.label}</h3>{group.section==='2/5'&&['expense','availability'].includes(card.id)?<TctSyntheticKpi card={card.id} context={context} userId={userId}/>:<p className="text-sm text-text-subdued">No published card-level data.</p>}</article>)}</div></section>)}</div>}
 </>
}
