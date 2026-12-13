import {useState} from 'react'
import {Button,Dropdown,TextField} from '../../components/qi'
import {DRIVERS,type Command,type Snapshot} from '../../../../NestJS_Backend/src/modules/tct/reporting-workflow'
export function TctThresholdPanel({snapshot,disabled,onSave}:{snapshot:Snapshot;disabled?:boolean;onSave:(command:Command)=>void}){
 const [driver,setDriver]=useState<string>(DRIVERS[0]),[direction,setDirection]=useState<'higher'|'lower'>('higher'),[effective,setEffective]=useState(snapshot.year+'-'+snapshot.month),[min,setMin]=useState(''),[max,setMax]=useState(''),[amber,setAmber]=useState(''),[green,setGreen]=useState(''),[reference,setReference]=useState(''),[reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false)
 const fields=[['Minimum',min,setMin],['Maximum',max,setMax],['Amber boundary',amber,setAmber],['Green boundary',green,setGreen]] as const
 return <details className="rounded-card border border-divider-default p-3"><summary className="font-semibold">Synthetic RAG thresholds</summary><p className="text-sm text-text-subdued">Development configuration for this reporting context only. No official threshold is assumed.</p>
 <Dropdown label="Technology driver" value={driver} options={DRIVERS.map(value=>({value,label:value}))} disabled={disabled} onValueChange={setDriver}/>
 <Dropdown label="Direction" value={direction} options={[{value:'higher',label:'Higher is better'},{value:'lower',label:'Lower is better'}]} disabled={disabled} onValueChange={v=>{if(v==='higher'||v==='lower')setDirection(v)}}/>
 <TextField label="Effective month" type="month" value={effective} disabled={disabled} onChange={e=>setEffective(e.target.value)}/>
 <div className="grid gap-2 sm:grid-cols-2">{fields.map(([label,value,set])=><TextField key={label} label={label} type="number" value={value} disabled={disabled} onChange={e=>set(e.target.value)}/>)}</div>
 <TextField label="Synthetic approval reference (SYNTH-...)" value={reference} disabled={disabled} onChange={e=>setReference(e.target.value)}/><TextField label="Threshold change reason" value={reason} disabled={disabled} onChange={e=>setReason(e.target.value)}/>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={disabled} onChange={e=>setConfirmed(e.target.checked)}/>Confirm synthetic threshold version</label>
 <Button disabled={disabled||!confirmed||!reference.startsWith('SYNTH-')||!reason.trim()||fields.some(([,value])=>!value.trim()||!Number.isFinite(Number(value)))} onClick={()=>onSave({action:'threshold',revision:snapshot.revision,driver,direction,effective,min:Number(min),max:Number(max),amber:Number(amber),green:Number(green),reference,reason,confirmed})}>Save threshold version</Button>
 {(snapshot.thresholds??[]).map(t=><p key={t.driver+':'+t.version} className="text-sm">{t.driver} · v{t.version} · {t.effective} · {t.min}–{t.max} · amber {t.amber} · green {t.green} · {t.reference}</p>)}</details>
}
