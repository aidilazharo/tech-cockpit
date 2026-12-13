import { describe, it, expect } from 'vitest';
import { overwriteAllowed } from './br81-overwrite-policy.js';

describe('BR-081 / COC-2884, COC-2894, COC-2895, COC-2899', () => {
  it('policy case 1', () => expect(overwriteAllowed(true, false, "v1", "v1", true, "correction", true)).toEqual(true));
  it('policy case 2', () => expect(overwriteAllowed(true, true, "v1", "v1", true, "correction", true)).toEqual(false));
  it('policy case 3', () => expect(overwriteAllowed(true, false, "v1", "v2", true, "correction", true)).toEqual(false));
  it('policy case 4', () => expect(overwriteAllowed(true, false, "v1", "v1", false, "correction", true)).toEqual(false));
  it('policy case 5', () => expect(overwriteAllowed(true, false, "v1", "v1", true, " ", true)).toEqual(false));
  it('policy case 6', () => expect(overwriteAllowed(true, false, "v1", "v1", true, "correction", false)).toEqual(false));
});
