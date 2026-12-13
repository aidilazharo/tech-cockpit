import { describe, it, expect } from 'vitest';
import { rollingPeriods } from './br64-rolling-periods.js';

describe('BR-064 / COC-2714, COC-2716', () => {
  it('policy case 1', () => expect(rollingPeriods(2026, 3)).toEqual([{"startYear":2026,"startMonth":4,"endYear":2027,"endMonth":3},{"startYear":2027,"startMonth":4,"endYear":2028,"endMonth":3},{"startYear":2028,"startMonth":4,"endYear":2029,"endMonth":3},{"startYear":2029,"startMonth":4,"endYear":2030,"endMonth":3},{"startYear":2030,"startMonth":4,"endYear":2031,"endMonth":3}]));
  it('policy case 2', () => expect(rollingPeriods(2026, 13)).toEqual([]));
});
