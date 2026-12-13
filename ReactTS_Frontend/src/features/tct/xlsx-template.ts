/** Limited synthetic Excel template converter: one worksheet, label/value, no formulas.
 * The server validates converted rows against the same provisional CSV schema. */
const LIMIT=2_000_000
const decoder=new TextDecoder('utf-8',{fatal:true})
function fail(message:string):never{throw new Error(message)}
async function unzipEntry(bytes:Uint8Array,name:string):Promise<string|null>{
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const u16=(i:number)=>view.getUint16(i,true),u32=(i:number)=>view.getUint32(i,true)
 let e=bytes.length-22;while(e>=Math.max(0,bytes.length-65557)&&u32(e)!==0x06054b50)e--
 if(e<0||e+22>bytes.length||u32(e)!==0x06054b50||u16(e+4)||u16(e+6)||e+22+u16(e+20)!==bytes.length)fail('Unsupported Excel ZIP directory')
 const count=u16(e+10);let p=u32(e+16);if(count>500||p>e)fail('Workbook has too many entries')
 for(let i=0;i<count;i++){
  if(p+46>e||u32(p)!==0x02014b50)fail('Invalid ZIP entry')
  const flags=u16(p+8),method=u16(p+10),compressed=u32(p+20),size=u32(p+24),n=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42)
  if(p+46+n+extra+comment>e)fail('Invalid ZIP entry bounds')
  const filename=decoder.decode(bytes.subarray(p+46,p+46+n));p+=46+n+extra+comment
  if(filename!==name)continue
  if(flags&1||size>LIMIT||compressed>bytes.length||offset+30>e||u32(offset)!==0x04034b50)fail('Unsupported or oversized worksheet')
  const start=offset+30+u16(offset+26)+u16(offset+28);if(start+compressed>e)fail('Invalid compressed bounds')
  const data=bytes.slice(start,start+compressed)
  if(method===0){if(data.length!==size)fail('Invalid stored entry size');return decoder.decode(data)}
  if(method!==8)fail('Unsupported ZIP compression')
  const reader=new Blob([data.buffer]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let total=0;const parts:Uint8Array[]=[]
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>LIMIT||total>size)fail('Worksheet exceeds declared size');parts.push(value)}}finally{await reader.cancel().catch(()=>undefined)}
  if(total!==size)fail('Invalid worksheet size');const joined=new Uint8Array(total);let pos=0;for(const part of parts){joined.set(part,pos);pos+=part.length}return decoder.decode(joined)
 }
 return null
}
function xml(source:string){if(/<!DOCTYPE|<!ENTITY/i.test(source))fail('External XML definitions are forbidden');const doc=new DOMParser().parseFromString(source,'application/xml');if(doc.getElementsByTagName('parsererror').length)fail('Invalid workbook XML');return doc}
const elements=(node:Document|Element,name:string)=>Array.from(node.getElementsByTagNameNS('*',name))
const quote=(v:string)=>'"'+v.replaceAll('"','""')+'"'
export async function workbookToCsv(file:File):Promise<string>{
 if(file.size>512*1024||!file.name.toLowerCase().endsWith('.xlsx'))fail('Choose a synthetic XLSX template under 512 KiB')
 const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.length<22)fail('Invalid workbook')
 const book=await unzipEntry(bytes,'xl/workbook.xml');if(!book||elements(xml(book),'sheet').length!==1)fail('Exactly one worksheet is required')
 const source=await unzipEntry(bytes,'xl/worksheets/sheet1.xml');if(!source)fail('Expected standard sheet1.xml worksheet')
 const strings=await unzipEntry(bytes,'xl/sharedStrings.xml');const shared=strings?elements(xml(strings),'si').map(e=>elements(e,'t').map(t=>t.textContent??'').join('')):[]
 const sheet=xml(source);if(elements(sheet,'f').length)fail('Formulas are not accepted; paste static values')
 const out:string[]=[];const rows=elements(sheet,'row');if(rows.length>1001)fail('Maximum 1000 data rows')
 for(const row of rows){
  const cells=['',''];const seen=new Set<number>();
  for(const cell of elements(row,'c')){
   const ref=cell.getAttribute('r')??'',type=cell.getAttribute('t')??'n';const match=/^([AB])\d+$/.exec(ref);
   if(!match||ref.slice(1)!==row.getAttribute('r'))fail('Only columns A and B in the matching row are supported');const i=match[1]==='A'?0:1;
   if(seen.has(i))fail('Duplicate worksheet cell');seen.add(i);
   const value=elements(cell,'v')[0]?.textContent??'';
   if(type==='s'){const index=Number(value);if(!Number.isSafeInteger(index)||shared[index]===undefined)fail('Invalid shared string');cells[i]=shared[index]}
   else if(type==='inlineStr')cells[i]=elements(cell,'t').map(t=>t.textContent??'').join('');
   else if(type==='n'||type==='str')cells[i]=value;else fail('Unsupported Excel cell type')
  }
  if(row.getAttribute('r')!==String(out.length+1))fail('Template rows must be contiguous from row 1')
  if(!cells.some(Boolean))fail('Blank template row')
  out.push(cells.map(quote).join(','))
 }
 return out.join('\n')
}
