import { describe, it, expect } from 'vitest';
import { uploadReady } from './br76-upload-validation.js';

describe('BR-076 / COC-2829, COC-2831, COC-2832, COC-2833', () => {
  it('policy case 1', () => expect(uploadReady("Investment", true, true, 0, 0, false)).toEqual(true));
  it('policy case 2', () => expect(uploadReady("VONB", true, true, 1, 0, true)).toEqual(false));
  it('policy case 3', () => expect(uploadReady("Claims Savings", true, true, 0, 1, false)).toEqual(false));
  it('policy case 4', () => expect(uploadReady("OPEX Savings", true, true, 0, 1, true)).toEqual(true));
  it('policy case 5', () => expect(uploadReady("Investment", false, true, 0, 0, false)).toEqual(false));
  it('policy case 6', () => expect(uploadReady("Investment", true, false, 0, 0, false)).toEqual(false));
  it('policy case 7', () => expect(uploadReady("unknown", true, true, 0, 0, false)).toEqual(false));
});
