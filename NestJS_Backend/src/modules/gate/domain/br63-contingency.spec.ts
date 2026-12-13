import { describe, it, expect } from 'vitest';
import { contingencyReady } from './br63-contingency.js';

describe('BR-063 / COC-2700, COC-2709', () => {
  it('policy case 1', () => expect(contingencyReady(5, "")).toEqual(true));
  it('policy case 2', () => expect(contingencyReady(4.99, "")).toEqual(false));
  it('policy case 3', () => expect(contingencyReady(4, "documented reason")).toEqual(true));
  it('policy case 4', () => expect(contingencyReady(5.01, "reason")).toEqual(false));
  it('policy case 5', () => expect(contingencyReady(-1, "reason")).toEqual(false));
});
