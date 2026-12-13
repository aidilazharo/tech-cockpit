import { describe, it, expect } from 'vitest';
import { aiPublicationAllowed } from './br84-ai-publication.js';

describe('BR-084 / COC-2923, COC-2925, COC-2926, COC-2927, COC-2928', () => {
  it('policy case 1', () => expect(aiPublicationAllowed(true, true, ["pmo:p1"], "v1", "v1", "review1", true)).toEqual(true));
  it('policy case 2', () => expect(aiPublicationAllowed(true, true, [], "v1", "v1", "review1", true)).toEqual(false));
  it('policy case 3', () => expect(aiPublicationAllowed(true, true, ["pmo:p1"], "v2", "v1", "review1", true)).toEqual(false));
  it('policy case 4', () => expect(aiPublicationAllowed(true, true, ["pmo:p1"], "v1", "v1", "", true)).toEqual(false));
  it('policy case 5', () => expect(aiPublicationAllowed(false, true, ["pmo:p1"], "v1", "v1", "review1", true)).toEqual(false));
  it('policy case 6', () => expect(aiPublicationAllowed(true, false, ["pmo:p1"], "v1", "v1", "review1", true)).toEqual(false));
  it('policy case 7', () => expect(aiPublicationAllowed(true, true, ["pmo:p1"], "v1", "v1", "review1", false)).toEqual(false));
});
