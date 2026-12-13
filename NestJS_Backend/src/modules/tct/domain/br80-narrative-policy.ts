/** BR-080 / COC-2875, COC-2877, COC-2878, COC-2879. Permit validated narrative saves only for authorized users and the five specified formatting categories; cancel has no write effect.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function narrativeSaveAllowed(authorized: boolean, saveRequested: boolean, valid: boolean, formats: readonly string[]){return authorized&&saveRequested&&valid&&formats.every(f=>['bold','italic','underline','alignment','bullet-list'].includes(f));}
