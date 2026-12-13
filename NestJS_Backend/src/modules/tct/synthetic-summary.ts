import type {SyntheticProject} from './synthetic-pmo.js';
export type Summary={section:'3/5'|'4/5';version:number;text:string;sources:string[];machine:true;state:'Draft'|'Reviewed'|'Published';generatedAt:string;review?:{version:number;reference:string;reason:string;actor:string;at:string};publication?:{version:number;reference:string;reason:string;actor:string;at:string}};
/** Deterministic development adapter, not a live model. Preserve the supplied facts and section boundary. */
export function generateSyntheticSummary(projects:readonly SyntheticProject[],section:'3/5'|'4/5',version:number,now:string):Summary|null{
 if(!projects.length||!['3/5','4/5'].includes(section)||!Number.isSafeInteger(version)||version<1||!Number.isFinite(Date.parse(now)))return null;
 const selected=projects.slice(0,20);
 const text=selected.map(p=>p.title+': '+(section==='3/5'?p.enterpriseFact:p.technologyFact)).join('\n');
 return {section,version,text:(projects.length>selected.length?'Showing first '+selected.length+' of '+projects.length+' synthetic projects.\n':'')+text,sources:[...new Set(selected.map(p=>p.sourceRef))],machine:true,state:'Draft',generatedAt:now};
}
