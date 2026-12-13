import { describe, it, expect } from 'vitest';
import { fixedLayoutValid } from './br74-fixed-layout.js';

describe('BR-074 / COC-2809, COC-2811, COC-2812, COC-2813', () => {
  it('policy case 1', () => expect(fixedLayoutValid("1/5", 4, 0)).toEqual(true));
  it('policy case 2', () => expect(fixedLayoutValid("2/5", 5, 0)).toEqual(true));
  it('policy case 3', () => expect(fixedLayoutValid("3/5", 3, 0)).toEqual(false));
  it('policy case 4', () => expect(fixedLayoutValid("4/5", 0, 4)).toEqual(true));
  it('policy case 5', () => expect(fixedLayoutValid("4/5", 4, 0)).toEqual(false));
  it('policy case 6', () => expect(fixedLayoutValid("5/5", 4, 4)).toEqual(false));
});
