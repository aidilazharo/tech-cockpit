import { overwriteAllowed } from './domain/br81-overwrite-policy.js';
import { validNarrative } from './narrative.js';
/** Synthetic monthly domain reports; no authoritative enterprise grants or data. */
export const DOMAIN_FIELDS = {
  'Portfolio Management Office': {
    'Delivery Status': { ongoing: 'Ongoing', delayed: 'Delayed', atRisk: 'At Risk', notStarted: 'Not Started' },
    'Investment Status': { allocated: 'Total Allocated (MYR)', approved: 'Approved (MYR)', actual: 'Actual YTD (MYR)', forecast: 'Forecast (MYR)' },
  },
  'Technology Finance': {
    'TWPI / Expense Ratio': { goeExpense: 'Total GOE Expense (MYR)', twpi: 'TWPI (MYR)' },
    'Budget Utilisation': { goeBudget: 'Total GOE Budget (MYR)', actualGoe: 'Actual YTD GOE (MYR)' },
    'Cost Optimisation': { targetSavings: 'Target Savings (MYR)', identifiedSavings: 'Identified Savings (MYR)' },
    'Expense Request Tracker': { completedEr: 'Completed ER', wipEr: 'WIP ER', notStartedEr: 'Not Started ER' },
  },
  'System Availability': {
    'Current Period': { overall: 'Overall Average Stability (%)', critical: 'Critical BNM Stability (%)', high: 'High System Stability (%)' },
    'Year-to-Date': { ytdOverall: 'YTD Overall Average Stability (%)', ytdCritical: 'YTD Critical BNM Stability (%)', ytdHigh: 'YTD High System Stability (%)' },
  },
  'Innovation': {
    'Project / Initiative': { completed: 'Completed', inFlight: 'In Flight', planning: 'Planning', deferred: 'Deferred', dropped: 'Dropped' },
    'Ideation / Prototyping': { ideaCompleted: 'Completed', prototyping: 'Prototyping', ideaPlanning: 'Planning', cancelled: 'Cancelled' },
  },
} as const;
export type Domain = keyof typeof DOMAIN_FIELDS;
export const DOMAINS = Object.keys(DOMAIN_FIELDS) as Domain[];
export type Metrics = Record<string, number | null>;
export type RagBinding = {label:'Red'|'Amber'|'Green';driver:string;version:number;effective:string;reference:string;value:number;boundAt:string};
export type DomainReport = { domain: Domain; year: string; month: string; revision: number; status: 'Draft' | 'Submitted' | 'Published' | 'Locked'; metrics: Metrics; commentary: string; actor: string; updatedAt: string; rag?: RagBinding | null; decision?: {action: string; reason: string; approvalRef?: string} };
export type ReportInput = Pick<DomainReport, 'domain' | 'year' | 'month' | 'revision' | 'metrics' | 'commentary'> & { action: 'save' | 'submit' | 'publish' | 'lock' | 'reopen' | 'restate'; confirmed?: boolean; reason?: string; approvalRef?: string };
export function isDomain(value: unknown): value is Domain { return typeof value === 'string' && Object.prototype.hasOwnProperty.call(DOMAIN_FIELDS, value); }
export function fields(domain: Domain): [string,string][] { return Object.values(DOMAIN_FIELDS[domain]).flatMap(group => Object.entries(group)); }
export function emptyMetrics(domain: Domain): Metrics { return Object.fromEntries(fields(domain).map(([key]) => [key, null])); }
export function validInput(value: unknown): value is ReportInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as ReportInput;
  const governance = ['publish','lock','reopen','restate'].includes(v.action);
  const replacement = !governance && v.revision > 0;
  const expected = governance ? 'action,approvalRef,commentary,confirmed,domain,metrics,month,reason,revision,year' : replacement ? 'action,commentary,confirmed,domain,metrics,month,reason,revision,year' : 'action,commentary,domain,metrics,month,revision,year';
  if (Object.keys(v).sort().join(',') !== expected ||
      !isDomain(v.domain) || typeof v.year !== 'string' || !/^\d{4}$/.test(v.year) || typeof v.month !== 'string' || !/^(0[1-9]|1[0-2])$/.test(v.month) ||
      !Number.isSafeInteger(v.revision) || v.revision < 0 || typeof v.commentary !== 'string' || !validNarrative(v.commentary) ||
      !['save','submit','publish','lock','reopen','restate'].includes(v.action) || !v.metrics || typeof v.metrics !== 'object' || Array.isArray(v.metrics)) return false;
  if (governance && (v.confirmed !== true || typeof v.reason !== 'string' || !v.reason.trim() || v.reason.length > 1000 || typeof v.approvalRef !== 'string' || !/^SYNTH-[A-Za-z0-9-]{1,80}$/.test(v.approvalRef))) return false;
  if (replacement && (v.confirmed !== true || typeof v.reason !== 'string' || !v.reason.trim() || v.reason.length > 1000)) return false;
  const allowed = fields(v.domain);
  return Object.keys(v.metrics).length === allowed.length && allowed.every(([key,label]) => {
    if (!Object.prototype.hasOwnProperty.call(v.metrics,key)) return false;
    const n = v.metrics[key];
    if (n === null) return v.action === 'save';
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > Number.MAX_SAFE_INTEGER) return false;
    return label.endsWith('(%)') ? n <= 100 : label.endsWith('(MYR)') || Number.isSafeInteger(n);
  });
}
export function nextReport(current: DomainReport | undefined, input: ReportInput, actor: string, now: string, binding: RagBinding | null = null): DomainReport | null {
  if (!validInput(input) || !actor || !Number.isFinite(Date.parse(now)) || input.revision >= Number.MAX_SAFE_INTEGER) return null;
  if (current && (current.domain !== input.domain || current.year !== input.year || current.month !== input.month)) return null;
  if ((current?.revision ?? 0) !== input.revision) return null;
  if (input.action === 'publish' || input.action === 'lock' || input.action === 'reopen' || input.action === 'restate') {
    if (!current || (input.action === 'publish' && current.status !== 'Submitted') || (input.action === 'lock' && current.status !== 'Published') || (input.action === 'reopen' && !['Submitted','Published','Locked'].includes(current.status)) || (input.action === 'restate' && (current.status !== 'Published' || !binding || (current.rag?.version === binding.version && current.rag?.effective === binding.effective)))) return null;
    if (current.commentary !== input.commentary || fields(current.domain).some(([key]) => input.metrics[key] !== current.metrics[key])) return null;
    return {...current, revision:current.revision+1, status:input.action==='publish'||input.action==='restate'?'Published':input.action==='lock'?'Locked':'Draft', rag:input.action==='publish'||input.action==='restate'?binding:input.action==='reopen'?null:current.rag??null, actor, updatedAt:now, decision:{action:input.action,reason:input.reason!.trim(),approvalRef:input.approvalRef!}};
  }
  if (current && (current.status !== 'Draft' || !overwriteAllowed(true,false,String(input.revision),String(current.revision),input.confirmed===true,input.reason??'',true))) return null;
  return { domain: input.domain, year: input.year, month: input.month, revision: input.revision + 1, status: input.action === 'submit' ? 'Submitted' : 'Draft', metrics: {...input.metrics}, commentary: input.commentary, actor, updatedAt: now, ...(current?{decision:{action:'replace-draft',reason:input.reason!.trim()}}:{}) };
}
