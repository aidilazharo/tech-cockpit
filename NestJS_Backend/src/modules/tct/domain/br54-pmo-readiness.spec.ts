import { describe, it, expect } from 'vitest';
import { pmoConnectionReady } from './br54-pmo-readiness.js';

describe('BR-054 / COC-2615, COC-2618, COC-2619', () => {
  it('policy case 1', () => expect(pmoConnectionReady(true, "sync", "data", true)).toEqual(true));
  it('policy case 2', () => expect(pmoConnectionReady(false, "sync", "data", true)).toEqual(false));
  it('policy case 3', () => expect(pmoConnectionReady(true, "", "data", true)).toEqual(false));
  it('policy case 4', () => expect(pmoConnectionReady(true, "sync", "data", false)).toEqual(false));
});
