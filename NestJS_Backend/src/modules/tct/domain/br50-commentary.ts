/** BR-050 / COC-2577, COC-2580, COC-2581. Update only the selected permitted commentary section; preserve fixed layout by keeping commentary separate.
 * Pure policy; trusted server facts only. Not an authorization or persistence layer.
 */
export function updateCommentary(current: Readonly<Record<string, string>>, section: string, text: string, permitted: boolean){if(!permitted||!['1/5','3/5','4/5'].includes(section))return current;return {...current,[section]:text};}
