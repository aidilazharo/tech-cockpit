import { describe, expect, it } from 'vitest';
import { CommentaryInputSchema, ContextSchema, LAYOUT, reportingOptions, commentaryKey } from './tct-commentary.schemas.js';
import { fixedLayoutValid } from './domain/br74-fixed-layout.js';

describe('TCT source-defined layout and reporting input', () => {
  it('keeps fixed headers and areas', () => {
    expect(LAYOUT.map(group => group.cards.length)).toEqual([4, 5, 4, 4]);
    for (const group of LAYOUT) expect(fixedLayoutValid(group.section, group.section === '4/5' ? 0 : group.cards.length, group.section === '4/5' ? group.cards.length : 0)).toBe(true);
  });
  it('rejects unknown functions, months, areas, revision and attempts to edit protected KPI cards', () => {
    const input = { year: '2026', month: '12', function: 'All', section: '1/5', card: 'investment', text: 'test', revision: 0 };
    expect(CommentaryInputSchema.safeParse(input).success).toBe(true);
    for (const patch of [{ function: 'unknown' }, { month: '13' }, { card: 'new' }, { revision: -1 }, { section: '2/5', card: 'expense' }, { section: '2/5', card: 'availability' }, { section: '2/5', card: 'investment' }, { label: 'new header' }]) {
      expect(CommentaryInputSchema.safeParse({ ...input, ...patch }).success).toBe(false);
    }
    expect(ContextSchema.safeParse({ year: '2026', month: '00', function: 'All' }).success).toBe(false);
  });
  it('accepts only the three independent performance narratives', () => {
    const input = { year: '2026', month: '12', function: 'All', section: '2/5', text: 'Narrative', revision: 0 };
    for (const card of ['innovation', 'integration', 'legacy']) {
      expect(CommentaryInputSchema.safeParse({ ...input, card }).success).toBe(true);
    }
  });
  it('sets the synthetic baseline using Malaysia time and isolates contexts', () => {
    const options = reportingOptions(new Date('2026-12-31T16:00:00Z'));
    expect(options.baseline).toEqual({ year: '2027', month: '01', function: 'All' });
    expect(commentaryKey(options.baseline, '1/5', 'investment')).not.toEqual(commentaryKey({ ...options.baseline, month: '02' }, '1/5', 'investment'));
  });
});
