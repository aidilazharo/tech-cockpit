import { describe, it, expect } from 'vitest';
import { financeRelease } from './br70-finance-release.js';

describe('BR-070 / COC-2760, COC-2762, COC-2763, COC-2767', () => {
  it('policy case 1', () => expect(financeRelease(true, true, false, "2026-05-04", "2026-05-04", true)).toEqual("approval-pending"));
  it('policy case 2', () => expect(financeRelease(true, true, true, "2026-05-04", "2026-05-04", false)).toEqual("finance-ready"));
  it('policy case 3', () => expect(financeRelease(true, true, true, "2026-05-03", "2026-05-04", false)).toEqual("date-confirmation-pending"));
  it('policy case 4', () => expect(financeRelease(true, true, true, "2026-05-03", "2026-05-04", true)).toEqual("finance-ready"));
  it('policy case 5', () => expect(financeRelease(true, true, true, "", "2026-05-04", true)).toEqual("dates-unverified"));
});
