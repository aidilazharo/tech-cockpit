/** BR-058 / COC-2655, COC-2657, COC-2658. Select up to three recent authorized project IDs, without duplicates; input ordered most recent first.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function recentProjects(recent: readonly string[], visible: readonly string[]){return [...new Set(recent.filter(id=>visible.includes(id)))].slice(0,3);}
