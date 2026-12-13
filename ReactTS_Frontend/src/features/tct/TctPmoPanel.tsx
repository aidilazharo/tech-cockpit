import {useState} from 'react'
import {Button,TextField,Textarea} from '../../components/qi'
import type {Command,Snapshot} from '../../../../NestJS_Backend/src/modules/tct/reporting-workflow'
import {parseSyntheticProjects,SYNTHETIC_PROJECT_FUNCTIONS,summarizeSyntheticProjects} from '../../../../NestJS_Backend/src/modules/tct/synthetic-pmo'
export function TctPmoPanel({snapshot,disabled,onSave}:{snapshot:Snapshot;disabled?:boolean;onSave:(command:Command)=>void}){
 const [input,setInput]=useState('[]'),[reference,setReference]=useState(''),[reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false),[notice,setNotice]=useState('')
 function save(){let projects:unknown;try{projects=JSON.parse(input)}catch{setNotice('Invalid JSON');return}if(!parseSyntheticProjects(projects,snapshot)){setNotice('Invalid project contract, source or reporting tags. No data saved.');return}setNotice('');onSave({action:'pmo',revision:snapshot.revision,projects,reference,reason,confirmed})}
 return <details className="rounded-card border border-divider-default p-3"><summary className="font-semibold">PMO reporting import — synthetic</summary>
 <p className="text-sm text-text-subdued">Live PMO readiness is unconfirmed. Import only synthetic records using the explicit contract: id, title, function, period (YYYY-MM), sourceRef (SYNTH-...), enterpriseFact, technologyFact and benefit (number or null).</p>
 <p className="text-sm">Controlled project function tags: {SYNTHETIC_PROJECT_FUNCTIONS.join(' · ')}. All is a reporting filter, not an eligible project tag. Missing or invalid tags reject the entire import.</p>
 <Textarea label="Synthetic PMO project JSON" value={input} maxLength={500000} disabled={disabled} onChange={e=>setInput(e.target.value)}/>
 <TextField label="Synthetic mapping reference" value={reference} disabled={disabled} onChange={e=>setReference(e.target.value)}/><TextField label="Import reason" value={reason} disabled={disabled} onChange={e=>setReason(e.target.value)}/>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={disabled} onChange={e=>setConfirmed(e.target.checked)}/>Confirm replacement of synthetic PMO snapshot</label>
 <Button disabled={disabled||!confirmed||!reference.startsWith('SYNTH-')||!reason.trim()} onClick={save}>Import synthetic projects</Button>
 {notice&&<p role="alert">{notice}</p>}<p className="text-sm">{snapshot.projects?.length??0} imported projects · {snapshot.pmoReference??'No mapping'}</p>
 {summarizeSyntheticProjects(snapshot.projects??[]).map(group=><p className="text-sm" key={group.function}>{group.function}: {group.count} mapped projects · {group.knownBenefitCount}/{group.count} known benefit values · known total {group.benefit??'Unavailable'} (synthetic units)</p>)}
 {(snapshot.projects??[]).map(p=><article key={p.id} className="border-b border-divider-default py-2 text-sm"><strong>{p.title}</strong><p>{p.id} · {p.function} · {p.period} · {p.sourceRef}</p><p>Enterprise fact: {p.enterpriseFact}</p><p>Technology fact: {p.technologyFact}</p><p>Declared synthetic benefit: {p.benefit??'Not available'}</p></article>)}
 </details>
}
