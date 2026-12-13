/** BR-071 / COC-2771, COC-2773, COC-2778. Derive the charge code only after confirmed centre, both codes and resolved execution gate; short CAPEX codes held.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function deriveChargeCode(capex: string, opex: string, centreConfirmed: boolean, gateResolved: boolean, authorized: boolean){if(!authorized||!centreConfirmed||!gateResolved||!opex.trim()||capex.trim().length<10||capex!==capex.trim())return null;return capex.slice(0,10);}
