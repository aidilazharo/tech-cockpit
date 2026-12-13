/** BR-075 / COC-2819, COC-2821, COC-2822. Guard reporting actions using verified permission and scope; ExCo Viewer is read-only and cannot read drafts.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function reportingAccess(action: string, state: string, permitted: boolean, scopeMatches: boolean, excoViewer: boolean){if(!permitted||!scopeMatches)return false;if(excoViewer)return action==='read'&&state!=='Draft'&&['Published','Locked'].includes(state);if(action==='edit-domain')return state==='Draft';return ['read','upload','manual-entry','edit-narrative','threshold-maintain','reopen'].includes(action);}
