import { describe, it, expect } from 'vitest';
import { selectReportingContext } from './br53-reporting-choices.js';

describe('BR-053 / COC-2607, COC-2610, COC-2611', () => {
  it('policy case 1', () => expect(selectReportingContext("2026", "tech", ["2026"], ["tech"])).toEqual({"period":"2026","function":"tech"}));
  it('policy case 2', () => expect(selectReportingContext("tech", "2026", ["2026"], ["tech"])).toEqual(null));
  it('policy case 3', () => expect(selectReportingContext("2026", "tech", [], ["tech"])).toEqual(null));
});
