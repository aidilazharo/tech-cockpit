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
export type DomainReport = { domain: Domain; year: string; month: string; revision: number; status: 'Draft' | 'Submitted'; metrics: Metrics; commentary: string; actor: string; updatedAt: string };
export type ReportInput = Pick<DomainReport, 'domain' | 'year' | 'month' | 'revision' | 'metrics' | 'commentary'> & { action: 'save' | 'submit' };
export function isDomain(value: unknown): value is Domain { return typeof value === 'string' && Object.prototype.hasOwnProperty.call(DOMAIN_FIELDS, value); }
export function fields(domain: Domain): [string,string][] { return Object.values(DOMAIN_FIELDS[domain]).flatMap(group => Object.entries(group)); }
export function emptyMetrics(domain: Domain): Metrics { return Object.fromEntries(fields(domain).map(([key]) => [key, null])); }
export function validInput(value: unknown): value is ReportInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as ReportInput;
  if (Object.keys(v).sort().join(',') !== 'action,commentary,domain,metrics,month,revision,year' ||
      !isDomain(v.domain) || typeof v.year !== 'string' || !/^\d{4}$/.test(v.year) || typeof v.month !== 'string' || !/^(0[1-9]|1[0-2])$/.test(v.month) ||
      !Number.isSafeInteger(v.revision) || v.revision < 0 || typeof v.commentary !== 'string' || v.commentary.length > 10000 ||
      !['save','submit'].includes(v.action) || !v.metrics || typeof v.metrics !== 'object' || Array.isArray(v.metrics)) return false;
  const allowed = fields(v.domain);
  return Object.keys(v.metrics).length === allowed.length && allowed.every(([key,label]) => {
    if (!Object.prototype.hasOwnProperty.call(v.metrics,key)) return false;
    const n = v.metrics[key];
    if (n === null) return v.action === 'save';
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > Number.MAX_SAFE_INTEGER) return false;
    return label.endsWith('(%)') ? n <= 100 : label.endsWith('(MYR)') || Number.isSafeInteger(n);
  });
}
export function nextReport(current: DomainReport | undefined, input: ReportInput, actor: string, now: string): DomainReport | null {
  if (!validInput(input) || !actor || !Number.isFinite(Date.parse(now)) || input.revision >= Number.MAX_SAFE_INTEGER) return null;
  if (current && (current.domain !== input.domain || current.year !== input.year || current.month !== input.month || current.status !== 'Draft')) return null;
  if ((current?.revision ?? 0) !== input.revision) return null;
  return { domain: input.domain, year: input.year, month: input.month, revision: input.revision + 1, status: input.action === 'submit' ? 'Submitted' : 'Draft', metrics: {...input.metrics}, commentary: input.commentary, actor, updatedAt: now };
}
