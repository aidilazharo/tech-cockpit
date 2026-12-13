import { useState } from 'react'
import { Button, Dropdown, Textarea } from '../../components/qi'
import { decodeNarrative, encodeNarrative, MAX_NARRATIVE, validNarrative, type Narrative } from '../../../../NestJS_Backend/src/modules/tct/narrative'
export function TctNarrativeEditor({value,onChange,disabled,label='Commentary'}:{value:string;onChange:(value:string)=>void;disabled?:boolean;label?:string}){
 const [limit,setLimit]=useState(false)
 const draft=decodeNarrative(value)??{text:value,bold:false,italic:false,underline:false,alignment:'left',bullets:false}
 function update(change:Partial<Narrative>){const next=encodeNarrative({...draft,...change});if(!validNarrative(next)){setLimit(true);return}setLimit(false);onChange(next)}
 return <div className="flex flex-col gap-2"><div role="group" aria-label="Narrative formatting" className="flex flex-wrap items-end gap-2">
 {(['bold','italic','underline','bullets'] as const).map(key=><Button key={key} variant="secondary" aria-pressed={draft[key]} disabled={disabled} onClick={()=>update({[key]:!draft[key]})}>{key==='bullets'?'Bullet list':key[0].toUpperCase()+key.slice(1)}</Button>)}
 <Dropdown label="Alignment" value={draft.alignment} disabled={disabled} options={[{value:'left',label:'Left'},{value:'center',label:'Centre'},{value:'right',label:'Right'}]} onValueChange={v=>{if(v==='left'||v==='center'||v==='right')update({alignment:v})}}/>
 </div><Textarea label={label} value={draft.text} maxLength={MAX_NARRATIVE} disabled={disabled} onChange={e=>update({text:e.target.value})}/>{(limit||!validNarrative(value))&&<p role="alert" className="text-sm text-text-error">Edit exceeds supported length or is invalid.</p>}</div>
}
export function TctNarrativeView({value}:{value:string}){
 const v=decodeNarrative(value)
 if(!v)return <p className="whitespace-pre-wrap break-words text-sm">{value}</p>
 if(!v.text)return <p className="text-sm text-text-subdued">No commentary recorded.</p>
 const css=['whitespace-pre-wrap break-words text-sm',v.bold?'font-semibold':'',v.italic?'italic':'',v.underline?'underline':'',v.alignment==='center'?'text-center':v.alignment==='right'?'text-right':'text-left'].join(' ')
 return v.bullets?<ul className={css+' list-disc ps-5'}>{v.text.split('\n').filter(line=>line.trim()).map((line,i)=><li key={i}>{line}</li>)}</ul>:<p className={css}>{v.text}</p>
}
