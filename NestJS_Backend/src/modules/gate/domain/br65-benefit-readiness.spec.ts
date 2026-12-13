import { describe, it, expect } from 'vitest';
import { benefitReadiness } from './br65-benefit-readiness.js';

describe('BR-065 / COC-2721, COC-2723, COC-2724', () => {
  it('policy case 1', () => expect(benefitReadiness("Yes", [{"type":"Financial KPI","summary":"s"}], "", false)).toEqual(true));
  it('policy case 2', () => expect(benefitReadiness("Yes", [], "", false)).toEqual(false));
  it('policy case 3', () => expect(benefitReadiness("No", [], "", false)).toEqual(false));
  it('policy case 4', () => expect(benefitReadiness("No", [{"type":"Others","summary":"s"}], "reason", false)).toEqual(false));
  it('policy case 5', () => expect(benefitReadiness("No", [{"type":"Others","summary":"s"}], "reason", true)).toEqual(true));
  it('policy case 6', () => expect(benefitReadiness("", [], "reason", true)).toEqual(false));
});
