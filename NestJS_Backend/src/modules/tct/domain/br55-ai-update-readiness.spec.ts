import { describe, it, expect } from 'vitest';
import { canPrepareAiUpdate } from './br55-ai-update-readiness.js';

describe('BR-055 / COC-2623, COC-2626, COC-2627', () => {
  it('policy case 1', () => expect(canPrepareAiUpdate(true, true, true, "3/5")).toEqual(true));
  it('policy case 2', () => expect(canPrepareAiUpdate(true, true, true, "4/5")).toEqual(true));
  it('policy case 3', () => expect(canPrepareAiUpdate(false, true, true, "3/5")).toEqual(false));
  it('policy case 4', () => expect(canPrepareAiUpdate(true, false, true, "4/5")).toEqual(false));
  it('policy case 5', () => expect(canPrepareAiUpdate(true, true, false, "3/5")).toEqual(false));
  it('policy case 6', () => expect(canPrepareAiUpdate(true, true, true, "1/5")).toEqual(false));
});
