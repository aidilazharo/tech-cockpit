/** BR-065 / COC-2721, COC-2723, COC-2724. Validate benefit declaration and require explicit confirmation before discarding existing summaries.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function benefitReadiness(answer: string, rows: readonly {type:string; summary:string}[], justification: string, discardConfirmed: boolean){if(answer==='Yes')return rows.length>0&&rows.every(r=>['Financial KPI','Operational KPI','Others'].includes(r.type)&&r.summary.trim().length>0);if(answer==='No')return justification.trim().length>0&&(rows.length===0||discardConfirmed);return false;}
