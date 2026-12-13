import { useState } from 'react'
import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query'
import { Button,Dropdown,TextField,PageMessage } from '../../components/qi'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { FxEnvelope,type FxRate } from './gate-fx'
const PATH='/api/v1/dev/gate/projects/fx-rates'
export function useGateFx(){const me=useMe();return useQuery({queryKey:['gate','fx',me.user.id],queryFn:()=>api(PATH,{schema:FxEnvelope})});}
export function GateFxAdmin(){
 const me=useMe(),client=useQueryClient(),query=useGateFx()
 const [year,setYear]=useState('2027'),[currency,setCurrency]=useState<FxRate['currency']>('USD'),[rate,setRate]=useState('')
 const mutation=useMutation({mutationFn:(rates:FxRate[])=>api(PATH,{method:'PUT',schema:FxEnvelope,body:{revision:query.data?.revision??0,rates}}),onSuccess:result=>client.setQueryData(['gate','fx',me.user.id],result)})
 if(!query.data?.canEdit)return null
 const valid=Number.isInteger(Number(year))&&Number(year)>=1900&&Number(year)<=9994&&Number(rate)>0&&Number(rate)<=10000
 return <details className="rounded-card border border-divider-default p-3"><summary>PMO administration — yearly exchange rates (synthetic)</summary><div className="grid gap-3">
 <p>Rates apply to future submissions only. Previously locked packages retain their original values.</p>
 {query.data.rates.map(r=><p key={r.year+':'+r.currency}>{r.year} · {r.currency} → MYR {r.rate}</p>)}
 <TextField label="Financial year" type="number" value={year} onChange={e=>setYear(e.target.value)}/>
 <Dropdown label="Currency" value={currency} options={['USD','RMB'].map(value=>({value,label:value}))} onValueChange={v=>setCurrency(v==='RMB'?'RMB':'USD')}/>
 <TextField label="Exchange rate" type="number" step="any" value={rate} onChange={e=>setRate(e.target.value)}/>
 <Button disabled={!valid||mutation.isPending} onClick={()=>mutation.mutate([...query.data!.rates.filter(r=>r.year!==Number(year)||r.currency!==currency),{year:Number(year),currency,rate:Number(rate)}])}>Save yearly rate</Button>
 {mutation.isError&&<PageMessage variant="error" title="Rate update failed; reload before retrying."/>}
 </div></details>
}
