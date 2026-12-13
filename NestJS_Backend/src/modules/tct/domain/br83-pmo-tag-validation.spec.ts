import { describe, it, expect } from 'vitest';
import { pmoProjectEligible } from './br83-pmo-tag-validation.js';

describe('BR-083 / COC-2914, COC-2917, COC-2918, COC-2919', () => {
  it('policy case 1', () => expect(pmoProjectEligible(true, true, "tech", "2026-12", ["tech"], ["2026-12"], true)).toEqual(true));
  it('policy case 2', () => expect(pmoProjectEligible(true, true, "", "2026-12", ["tech"], ["2026-12"], true)).toEqual(false));
  it('policy case 3', () => expect(pmoProjectEligible(true, true, "tech", "2026-13", ["tech"], ["2026-12"], true)).toEqual(false));
  it('policy case 4', () => expect(pmoProjectEligible(false, true, "tech", "2026-12", ["tech"], ["2026-12"], true)).toEqual(false));
  it('policy case 5', () => expect(pmoProjectEligible(true, false, "tech", "2026-12", ["tech"], ["2026-12"], true)).toEqual(false));
  it('policy case 6', () => expect(pmoProjectEligible(true, true, "tech", "2026-12", ["tech"], ["2026-12"], false)).toEqual(false));
});
