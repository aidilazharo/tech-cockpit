import { describe, it, expect } from 'vitest';
import { canAccessDomain } from './br56-domain-scope.js';

describe('BR-056 / COC-2631, COC-2634, COC-2635, COC-2641', () => {
  it('policy case 1', () => expect(canAccessDomain("Technology Finance", "Technology Finance", true)).toEqual(true));
  it('policy case 2', () => expect(canAccessDomain("Portfolio Management Office", "Innovation", true)).toEqual(false));
  it('policy case 3', () => expect(canAccessDomain(null, "Innovation", true)).toEqual(false));
  it('policy case 4', () => expect(canAccessDomain("Innovation", "Innovation", false)).toEqual(false));
  it('policy case 5', () => expect(canAccessDomain("unknown", "unknown", true)).toEqual(false));
});
