import { describe, it, expect } from 'vitest';
import { teamAssignmentReady } from './br60-team-assignment.js';

describe('BR-060 / COC-2672, COC-2676, COC-2680', () => {
  it('policy case 1', () => expect(teamAssignmentReady("a", "b", "c", ["a","b","c"], false, "a", false)).toEqual(true));
  it('policy case 2', () => expect(teamAssignmentReady("a", "a", "c", ["a","c"], false, "a", false)).toEqual(false));
  it('policy case 3', () => expect(teamAssignmentReady("a", "a", "c", ["a","c"], true, "a", false)).toEqual(true));
  it('policy case 4', () => expect(teamAssignmentReady("b", "b", "c", ["b","c"], true, "a", false)).toEqual(false));
  it('policy case 5', () => expect(teamAssignmentReady("a", "b", "c", ["a","b"], false, "a", false)).toEqual(false));
});
