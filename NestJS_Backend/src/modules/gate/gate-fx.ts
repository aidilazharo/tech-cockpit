import { z } from 'zod';
export const FxRate=z.strictObject({year:z.number().int().min(1900).max(9994),currency:z.enum(['USD','RMB']),rate:z.number().finite().positive().max(10000)});
export type FxRate=z.infer<typeof FxRate>;
export const FxRates=z.array(FxRate).max(200).refine(rows=>new Set(rows.map(r=>r.year+':'+r.currency)).size===rows.length,{message:'Duplicate currency/year'});
export const FxWrite=z.strictObject({revision:z.number().int().nonnegative(),rates:FxRates});
export type FxWrite=z.infer<typeof FxWrite>;
export const FxEnvelope=FxWrite.extend({canEdit:z.boolean()});
export const FX_KEY='master:fx';
export const syntheticRates=():FxRate[]=>[{year:2027,currency:'USD',rate:4.4},{year:2027,currency:'RMB',rate:0.6436}];
export function rateFor(rates:readonly FxRate[],currency:string,year:number){return currency==='MYR'?1:rates.find(r=>r.currency===currency&&r.year===year)?.rate??0;}
export function invalidFx(rows:readonly {currency:string;year:number;fx:number}[],rates:readonly FxRate[]){return rows.some(r=>rateFor(rates,r.currency,r.year)<=0||r.fx!==rateFor(rates,r.currency,r.year));}
