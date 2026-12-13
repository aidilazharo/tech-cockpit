const PREFIX='tct-narrative:v1:';
export const MAX_NARRATIVE=10000;
export type Narrative={text:string;bold:boolean;italic:boolean;underline:boolean;alignment:'left'|'center'|'right';bullets:boolean};
const plain=(text:string):Narrative=>({text,bold:false,italic:false,underline:false,alignment:'left',bullets:false});
function valid(value:unknown):value is Narrative {
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const v=value as Narrative;
 return Object.keys(v).sort().join(',')==='alignment,bold,bullets,italic,text,underline'&&typeof v.text==='string'&&v.text.length<=MAX_NARRATIVE&&typeof v.bold==='boolean'&&typeof v.italic==='boolean'&&typeof v.underline==='boolean'&&typeof v.bullets==='boolean'&&['left','center','right'].includes(v.alignment);
}
export function decodeNarrative(value:string):Narrative|null {
 if(typeof value!=='string'||value.length>MAX_NARRATIVE)return null;
 if(!value.startsWith(PREFIX))return plain(value);
 try{const parsed:unknown=JSON.parse(value.slice(PREFIX.length));return valid(parsed)?parsed:null}catch{return null}
}
export function encodeNarrative(value:Narrative):string {
 return !value.bold&&!value.italic&&!value.underline&&!value.bullets&&value.alignment==='left'&&!value.text.startsWith(PREFIX)?value.text:PREFIX+JSON.stringify(value);
}
export function validNarrative(value:string):boolean{return decodeNarrative(value)!==null}
