/** BR-051 / COC-2585, COC-2588, COC-2589. Gate uploads on permission and configured Excel/CSV extensions; never infer chart readiness.
 * Pure policy; trusted server facts only. Not an authorization or persistence layer.
 */
export function acceptsReportingFile(name: string, allowedExtensions: readonly string[], permitted: boolean){const extension=name.toLowerCase().split('.').pop();return permitted&&extension!==undefined&&name.includes('.')&&['csv','xls','xlsx','xlsm','xlsb'].includes(extension)&&allowedExtensions.includes(extension);}
