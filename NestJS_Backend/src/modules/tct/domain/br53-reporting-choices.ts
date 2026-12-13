/** BR-053 / COC-2607, COC-2610, COC-2611. Validate independent reporting-period and function choices against their respective configured options.
 * Pure policy; trusted server facts only. Not an authorization or persistence layer.
 */
export function selectReportingContext(period: string, fn: string, periods: readonly string[], functions: readonly string[]){return periods.includes(period)&&functions.includes(fn)?{period, function:fn}:null;}
