import { Button,Dropdown,PageMessage,TextField,Textarea } from '../../components/qi'
import { GateFxAdmin,useGateFx } from './GateFxAdmin'
import { rateFor } from './gate-fx'
import { COST_CATEGORIES,type ApprovalData,type CostRow,type RecurringRow } from './gate-draft.schemas'
import { costValue,implementationTotals,monthsBetween,projections,recurringTotals,rollingLabels } from './gate-finance'
const opts=(a:readonly string[])=>a.map(value=>({value,label:value}))
const fmt=(n:number)=>n.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2})
const n=(v:string,max=1e8,min=0)=>Math.max(min,Math.min(max,Number(v)||0))
export function GateCostEditor({data,update,disabled,recurring}:{data:ApprovalData;update:(p:Partial<ApprovalData>)=>void;disabled:boolean;recurring:boolean}){
 const fx=useGateFx()
 const rates=fx.data?.rates??[]
 const totals=implementationTotals(data),rt=recurringTotals(data),labels=rollingLabels(data.end)
 const change=(id:string,p:Partial<CostRow>)=>update({implementationCosts:data.implementationCosts.map(r=>r.id===id?{...r,...p}:r)})
 const rc=(id:string,p:Partial<RecurringRow>)=>update({recurringCosts:data.recurringCosts.map(r=>r.id===id?{...r,...p}:r)})
 if(!recurring)return <section className="flex flex-col gap-3">
 <PageMessage variant="informative" title="Synthetic costing: year-specific master FX and explicit billable days. SST 8% excludes inter-company fees."/>
 <GateFxAdmin/>
 {data.implementationCosts.map((r,i)=><div key={r.id} className="grid gap-3 rounded-card border border-divider-default p-3 md:grid-cols-2">
 <TextField label={'Cost description '+(i+1)} value={r.description} disabled={disabled} onChange={e=>change(r.id,{description:e.target.value})}/>
 <Dropdown label="Category" value={r.category} options={opts(COST_CATEGORIES)} disabled={disabled} onValueChange={v=>change(r.id,{category:v as CostRow['category'],subcategory:v==='Information Technology and related'?'Others':'Not Applicable'})}/>
 <Dropdown label="Subcategory" value={r.subcategory} options={opts(r.category==='Information Technology and related'?['Software Licenses','Hosting, Infrastructure, Maintenance','Others']:['Not Applicable'])} disabled={disabled||r.category!=='Information Technology and related'} onValueChange={v=>change(r.id,{subcategory:v})}/>
 <Dropdown label="Method" value={r.method} options={opts(['Daily Rate','Monthly Rate','Annual License','Fixed Amount'])} disabled={disabled} onValueChange={v=>change(r.id,{method:v as CostRow['method']})}/>
 <Dropdown label="Classification" value={r.classification} options={opts(['CAPEX','OPEX'])} disabled={disabled} onValueChange={v=>change(r.id,{classification:v as CostRow['classification']})}/>
 <Dropdown label="Currency" value={r.currency} options={opts(['MYR','USD','RMB'])} disabled={disabled} onValueChange={v=>change(r.id,{currency:v as CostRow['currency'],fx:rateFor(rates,v,r.year)})}/>
 <TextField label="Financial / rate year" type="number" value={r.year} disabled={disabled} onChange={e=>change(r.id,{year:Math.trunc(n(e.target.value,9994,1900)),fx:rateFor(rates,r.currency,Math.trunc(n(e.target.value,9994,1900)))})}/>
 <TextField label="Exchange rate to MYR" readOnly value={r.fx}/>{rateFor(rates,r.currency,r.year)!==r.fx&&<Button variant="secondary" disabled={disabled||!fx.isSuccess} onClick={()=>change(r.id,{fx:rateFor(rates,r.currency,r.year)})}>Refresh master rate</Button>}
 {r.method!=='Fixed Amount'&&<><TextField label="Quantity" type="number" value={r.quantity} disabled={disabled} onChange={e=>change(r.id,{quantity:n(e.target.value)})}/><Dropdown label="Quantity type" value={r.quantityType} options={opts(['Headcount','License','Subscription','Instance','Server','Other'])} disabled={disabled} onValueChange={v=>change(r.id,{quantityType:v as CostRow['quantityType']})}/></>}
 <TextField label="Rate / amount" type="number" step="any" value={r.rate} disabled={disabled} onChange={e=>change(r.id,{rate:n(e.target.value)})}/>
 {['Daily Rate','Monthly Rate'].includes(r.method)&&<><TextField label="Start month" type="month" value={r.startMonth} disabled={disabled} onChange={e=>change(r.id,{startMonth:e.target.value})}/><TextField label="End month" type="month" value={r.endMonth} disabled={disabled} onChange={e=>change(r.id,{endMonth:e.target.value})}/><TextField label="Number of months" readOnly value={monthsBetween(r.startMonth,r.endMonth)}/></>}
 {r.method==='Daily Rate'&&<TextField label="Billable days" type="number" value={r.days} disabled={disabled} onChange={e=>change(r.id,{days:Math.trunc(n(e.target.value,3660))})}/>}
 {r.method==='Annual License'&&<><TextField label="Annual terms" type="number" value={r.terms} disabled={disabled} onChange={e=>change(r.id,{terms:Math.trunc(n(e.target.value,5,1))})}/><Dropdown label="Continues after implementation?" value={r.continuing?'Yes':'No'} options={opts(['Yes','No'])} disabled={disabled} onValueChange={v=>change(r.id,{continuing:v==='Yes'})}/></>}
 <Textarea label="Remark / justification" value={r.remark} disabled={disabled} onChange={e=>change(r.id,{remark:e.target.value})}/><TextField label="Evidence reference" value={r.evidence} disabled={disabled} onChange={e=>change(r.id,{evidence:e.target.value})}/>
 <p>MYR {fmt(costValue(r).base)} + SST {fmt(costValue(r).sst)} = {fmt(costValue(r).total)}</p><Button variant="secondary" disabled={disabled} onClick={()=>update({implementationCosts:data.implementationCosts.filter(x=>x.id!==r.id)})}>Delete cost</Button></div>)}
 <Button disabled={disabled||data.implementationCosts.length>=100} onClick={()=>update({implementationCosts:[...data.implementationCosts,{id:crypto.randomUUID(),description:'',category:'Information Technology and related',subcategory:'Others',method:'Fixed Amount',currency:'MYR',fx:1,classification:'OPEX',year:Number(data.start.slice(0,4))||new Date().getFullYear(),quantity:1,quantityType:'Other',rate:0,startMonth:'',endMonth:'',days:0,terms:1,continuing:false,remark:'',evidence:''}]})}>Add implementation cost</Button>
 <TextField label="Contingency (%)" type="number" min={0} max={5} value={data.contingencyPercent} disabled={disabled} onChange={e=>{const v=Number(e.target.value);if(v>=0&&v<=5)update({contingencyPercent:v})}}/>
 {data.contingencyPercent<5&&<Textarea label="Contingency justification" value={data.contingencyReason} disabled={disabled} onChange={e=>update({contingencyReason:e.target.value})}/>}
 <p>Base MYR {fmt(totals.base)} · SST {fmt(totals.sst)} · Contingency {fmt(totals.contingency)}</p><strong>Total MYR {fmt(totals.total)}</strong></section>
 return <section className="flex flex-col gap-3"><PageMessage variant="informative" title="MYR projections. Overrides affect only that year; savings = pre minus post."/>
 <Dropdown label="Pre or post-project costs?" value={data.recurringAnswer} options={opts(['Yes','No'])} disabled={disabled} onValueChange={v=>{if(v==='No'&&data.recurringCosts.length&&!window.confirm('Delete recurring costs?'))return;update({recurringAnswer:v==='Yes'?'Yes':'No',...(v==='No'?{recurringCosts:[]}:{})})}}/>
 {data.recurringAnswer==='Yes'&&<>{data.recurringCosts.map((r,i)=><div key={r.id} className="grid gap-3 rounded-card border border-divider-default p-3 md:grid-cols-2">
 <TextField label={'Recurring cost '+(i+1)} value={r.description} disabled={disabled} onChange={e=>rc(r.id,{description:e.target.value})}/>
 <Dropdown label="Pre / Post" value={r.side} options={opts(['Pre','Post'])} disabled={disabled} onValueChange={v=>rc(r.id,{side:v as RecurringRow['side']})}/>
 <Dropdown label="Method" value={r.method} options={opts(['Daily Rate','Monthly Rate','Annual Cost','Fixed Amount by Year'])} disabled={disabled} onValueChange={v=>rc(r.id,{method:v as RecurringRow['method']})}/>
 {['Daily Rate','Monthly Rate'].includes(r.method)&&<><TextField label="Quantity" type="number" value={r.quantity} disabled={disabled} onChange={e=>rc(r.id,{quantity:n(e.target.value)})}/><TextField label="Billable days / months" type="number" value={r.periods} disabled={disabled} onChange={e=>rc(r.id,{periods:n(e.target.value)})}/></>}
 <TextField label="Year 1 rate / amount (MYR)" type="number" value={r.rate} disabled={disabled} onChange={e=>rc(r.id,{rate:n(e.target.value)})}/>
 <TextField label="Annual increment (%)" type="number" value={r.increment} disabled={disabled} onChange={e=>rc(r.id,{increment:n(e.target.value,100,-100)})}/>
 {projections(r).map((amount,y)=><TextField key={y} label={labels[y]+' override'} type="number" placeholder={String(amount)} value={r.overrides[y]??''} disabled={disabled} onChange={e=>rc(r.id,{overrides:r.overrides.map((v,j)=>j===y?(e.target.value===''?null:n(e.target.value)):v)})}/>)}
 <p>Five-year total MYR {fmt(projections(r).reduce((a,b)=>a+b,0))}</p><Button variant="secondary" disabled={disabled} onClick={()=>update({recurringCosts:data.recurringCosts.filter(x=>x.id!==r.id)})}>Delete recurring cost</Button></div>)}
 <Button disabled={disabled||data.recurringCosts.length>=100} onClick={()=>update({recurringCosts:[...data.recurringCosts,{id:crypto.randomUUID(),side:'Post',description:'',method:'Fixed Amount by Year',quantity:1,rate:0,periods:1,increment:0,overrides:[null,null,null,null,null]}]})}>Add recurring cost</Button></>}
 <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th>Period</th><th>Pre MYR</th><th>Post MYR</th><th>Savings MYR</th></tr></thead><tbody>{labels.map((label,i)=><tr key={i}><td>{label}</td><td>{fmt(rt.pre[i])}</td><td>{fmt(rt.post[i])}</td><td>{fmt(rt.savings[i])}</td></tr>)}</tbody></table></div></section>
}
