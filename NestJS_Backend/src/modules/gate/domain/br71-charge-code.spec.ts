import { describe, it, expect } from 'vitest';
import { deriveChargeCode } from './br71-charge-code.js';

describe('BR-071 / COC-2771, COC-2773, COC-2778', () => {
  it('policy case 1', () => expect(deriveChargeCode("MA.0333.01.2", "OPEX", true, true, true)).toEqual("MA.0333.01"));
  it('policy case 2', () => expect(deriveChargeCode("MA.0333.01.2", "", true, true, true)).toEqual(null));
  it('policy case 3', () => expect(deriveChargeCode("MA.0333.01.2", "OPEX", false, true, true)).toEqual(null));
  it('policy case 4', () => expect(deriveChargeCode("MA.0333.01.2", "OPEX", true, false, true)).toEqual(null));
  it('policy case 5', () => expect(deriveChargeCode("short", "OPEX", true, true, true)).toEqual(null));
  it('policy case 6', () => expect(deriveChargeCode("MA.0333.01.2", "OPEX", true, true, false)).toEqual(null));
});
