import { z } from 'zod';
const companies=['MY03','MY06','MY10','MY12','MY13','MY15'] as const;
export const Centre=z.strictObject({company:z.enum(companies),code:z.string().min(1).max(100),name:z.string().min(1).max(200),active:z.boolean()});
export type Centre=z.infer<typeof Centre>;
export const Centres=z.array(Centre).max(1000).refine(rows=>new Set(rows.map(r=>r.code)).size===rows.length,{message:'Duplicate centre code'});
export const Architecture=z.strictObject({ready:z.boolean(),architect:z.string(),applications:z.array(z.string()),source:z.literal('synthetic-TRM-fixture')});
export type Architecture=z.infer<typeof Architecture>;
export const ReferenceEnvelope=z.strictObject({staff:z.array(z.object({id:z.uuid(),name:z.string()})),sponsors:z.array(z.object({id:z.uuid(),name:z.string()})),centres:z.array(Centre),architecture:Architecture});
export function syntheticCentres():Centre[]{return companies.flatMap(company=>[{company,code:company+'-SYN-001',name:'Synthetic Technology Project',active:true},{company,code:company+'-SYN-002',name:'Synthetic Closed Centre',active:false}]);}
export function readCentres(raw:string|undefined):Centre[]{return raw?Centres.parse(JSON.parse(raw)):syntheticCentres();}
export function activeCentre(centres:readonly Centre[],code:string|undefined|null){return centres.find(c=>c.active&&c.code===code)??null;}
/** Explicit development-only fixture; no claim of a real TRM sync. No manual project write. */
export function syntheticArchitecture(teamAssigned:boolean):Architecture{return {ready:teamAssigned,architect:teamAssigned?'Synthetic Solution Architect':'',applications:teamAssigned?['Synthetic Application A']:[],source:'synthetic-TRM-fixture'};}
