import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SearchSelect,TextField,PageMessage } from '../../components/qi'
import { useMe } from '../../auth/use-me'
import { api } from '../../lib/api'
import { ReferenceEnvelope } from './gate-reference'
export function useGateReference(id:string){
 const me=useMe()
 return useQuery({queryKey:['gate','reference',me.user.id,id],queryFn:()=>api('/api/v1/dev/gate/projects/'+encodeURIComponent(id)+'/reference',{schema:ReferenceEnvelope})})
}
export function GateReferenceSelect({label,value,items,disabled,onChange,codeFirst=false,hint}:{label:string;value:string;items:readonly {id:string;name:string}[];disabled:boolean;onChange:(value:string)=>void;codeFirst?:boolean;hint?:string}){
 const [query,setQuery]=useState('')
 const selected=items.find(x=>x.id===value)??null,search=query.trim().toLowerCase()
 return <SearchSelect label={label} value={selected} items={items.filter(x=>!search||[x.id,x.name].some(v=>v.toLowerCase().includes(search)))} onQueryChange={setQuery} onValueChange={v=>onChange(v?.id??'')} itemKey={x=>x.id} itemLabel={x=>codeFirst?x.id:x.name} itemDescription={x=>codeFirst?x.name:x.id} disabled={disabled} emptyText="No matching active synthetic records" hint={selected&&codeFirst?selected.name+(hint?' · '+hint:''):hint} />
}
export function GateArchitecture({projectId}:{projectId:string}){
 const query=useGateReference(projectId)
 const a=query.data?.architecture
 return <div className="grid gap-3 md:grid-cols-2"><TextField label="Confirmed Affected Applications" readOnly value={a?.applications.join(', ')??''}/><TextField label="Solution Readiness / Solution Architect" readOnly value={a?.ready?a.architect:'Awaiting source'}/><PageMessage variant="informative" title="Read-only synthetic TRM fixture. No live TRM synchronization is claimed."/></div>
}
