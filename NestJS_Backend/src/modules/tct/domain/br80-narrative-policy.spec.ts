import { describe, it, expect } from 'vitest';
import { narrativeSaveAllowed } from './br80-narrative-policy.js';

describe('BR-080 / COC-2875, COC-2877, COC-2878, COC-2879', () => {
  it('policy case 1', () => expect(narrativeSaveAllowed(true, true, true, ["bold","bullet-list"])).toEqual(true));
  it('policy case 2', () => expect(narrativeSaveAllowed(true, true, true, ["heading"])).toEqual(false));
  it('policy case 3', () => expect(narrativeSaveAllowed(true, false, true, [])).toEqual(false));
  it('policy case 4', () => expect(narrativeSaveAllowed(false, true, true, [])).toEqual(false));
  it('policy case 5', () => expect(narrativeSaveAllowed(true, true, false, [])).toEqual(false));
});
