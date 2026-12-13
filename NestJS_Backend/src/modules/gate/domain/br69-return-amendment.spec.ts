import { describe, it, expect } from 'vitest';
import { amendmentRoute } from './br69-return-amendment.js';

describe('BR-069 / COC-2757, COC-2759, COC-2804, COC-2805', () => {
  it('policy case 1', () => expect(amendmentRoute(true, "EXCO", "  revise  ", "1.0")).toEqual({"returnTo":"EXCO","priorVersion":"1.0","reason":"revise"}));
  it('policy case 2', () => expect(amendmentRoute(true, "EA", " ", "1.0")).toEqual(null));
  it('policy case 3', () => expect(amendmentRoute(false, "EA", "revise", "1.0")).toEqual(null));
  it('policy case 4', () => expect(amendmentRoute(true, "EA", "revise", "1.0")).toEqual({"returnTo":"EA","priorVersion":"1.0","reason":"revise"}));
});
