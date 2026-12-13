import { describe, it, expect } from 'vitest';
import { thresholdVersion } from './br79-threshold-version.js';

describe('BR-079 / COC-2860, COC-2869, COC-2870, COC-2871', () => {
  it('policy case 1', () => expect(thresholdVersion(true, "v1", "v2", false, "approval", false)).toEqual("v1"));
  it('policy case 2', () => expect(thresholdVersion(true, "v1", "v2", true, "", false)).toEqual("v1"));
  it('policy case 3', () => expect(thresholdVersion(true, "v1", "v2", true, "approval", true)).toEqual("v1"));
  it('policy case 4', () => expect(thresholdVersion(true, "v1", "v2", true, "approval", false)).toEqual("v2"));
  it('policy case 5', () => expect(thresholdVersion(false, "v1", "v2", false, "", false)).toEqual("v2"));
  it('policy case 6', () => expect(thresholdVersion(true, "v1", "", true, "approval", false)).toEqual("v1"));
});
