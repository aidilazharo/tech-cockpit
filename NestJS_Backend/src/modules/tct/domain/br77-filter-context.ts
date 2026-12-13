/** BR-077 / COC-2842, COC-2844, COC-2845. Reject unknown reporting-year, month and function IDs; restore only a verified baseline supplied by configuration.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function reportingFilter(selection: {year:string;month:string;function:string}, options: {years:readonly string[];months:readonly string[];functions:readonly string[]}){return options.years.includes(selection.year)&&options.months.includes(selection.month)&&options.functions.includes(selection.function)?{...selection}:null;}
