import { describe, it, expect } from 'vitest';
import { updateExpenseCommentary } from './br52-expense-ratio.js';

describe('BR-052 / COC-2598, COC-2601, COC-2602', () => {
  it('policy case 1', () => expect(updateExpenseCommentary("12.5", ["a","b","c"], 1, "new")).toEqual({"actual":"12.5","entries":["a","new","c"]}));
  it('policy case 2', () => expect(updateExpenseCommentary(null, ["a","b","c"], 2, "x")).toEqual({"actual":null,"entries":["a","b","x"]}));
  it('policy case 3', () => expect(updateExpenseCommentary("7", ["a","b","c"], 3, "x")).toEqual({"actual":"7","entries":["a","b","c"]}));
});
