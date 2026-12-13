/** BR-052 / COC-2598, COC-2601, COC-2602. Keep Actual sourced independently of three commentary values; missing result stays null.
 * Pure policy; trusted server facts only. Not an authorization or persistence layer.
 */
export function updateExpenseCommentary(actual: string | null, entries: readonly [string, string, string], index: number, text: string){const next=[...entries];if(Number.isInteger(index)&&index>=0&&index<3)next[index]=text;return {actual,entries:next};}
