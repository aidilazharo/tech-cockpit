/** Provisional TCT-only PMO adapter. Input must be explicitly synthetic. */
export type SyntheticProject={id:string;title:string;function:string;period:string;sourceRef:string;enterpriseFact:string;technologyFact:string;benefit:number|null};
const bounded=(value:unknown,max:number):value is string=>typeof value==='string'&&value.trim().length>0&&value.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value);
export function parseSyntheticProjects(input:unknown,context:{year:string;month:string;function:string}):SyntheticProject[]|null{
 if(!Array.isArray(input)||input.length>500)return null;
 const ids=new Set<string>(),result:SyntheticProject[]=[];
 for(const item of input){
  if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).sort().join(',')!=='benefit,enterpriseFact,function,id,period,sourceRef,technologyFact,title')return null;
  const p=item as SyntheticProject;
  if(!bounded(p.id,100)||ids.has(p.id)||!bounded(p.title,200)||!bounded(p.function,100)||p.period!==context.year+'-'+context.month||
    (context.function!=='All'&&p.function!==context.function)||!bounded(p.sourceRef,200)||!p.sourceRef.startsWith('SYNTH-')||
    !bounded(p.enterpriseFact,1000)||!bounded(p.technologyFact,1000)||!(p.benefit===null||typeof p.benefit==='number'&&Number.isFinite(p.benefit)&&Math.abs(p.benefit)<=1e12))return null;
  ids.add(p.id);result.push({id:p.id,title:p.title,function:p.function,period:p.period,sourceRef:p.sourceRef,enterpriseFact:p.enterpriseFact,technologyFact:p.technologyFact,benefit:p.benefit});
 }
 return result;
}
