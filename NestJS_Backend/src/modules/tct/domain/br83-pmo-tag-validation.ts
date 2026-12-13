/** BR-083 / COC-2914, COC-2917, COC-2918, COC-2919. Require verified integration and valid controlled function and period tags alongside independent inclusion/access checks.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function pmoProjectEligible(enabled: boolean, mappingVerified: boolean, functionId: string, periodId: string, functions: readonly string[], periods: readonly string[], otherRulesSatisfied: boolean){return enabled&&mappingVerified&&otherRulesSatisfied&&!!functionId&&!!periodId&&functions.includes(functionId)&&periods.includes(periodId);}
