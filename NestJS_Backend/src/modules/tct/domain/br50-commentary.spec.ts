import { describe, it, expect } from 'vitest';
import { updateCommentary } from './br50-commentary.js';

describe('BR-050 / COC-2577, COC-2580, COC-2581', () => {
  it('policy case 1', () => expect(updateCommentary({"1/5":"a","3/5":"b","4/5":"c"}, "3/5", "new", true)).toEqual({"1/5":"a","3/5":"new","4/5":"c"}));
  it('policy case 2', () => expect(updateCommentary({"1/5":"a"}, "1/5", "x", false)).toEqual({"1/5":"a"}));
  it('policy case 3', () => expect(updateCommentary({"1/5":"a"}, "2/5", "x", true)).toEqual({"1/5":"a"}));
});
