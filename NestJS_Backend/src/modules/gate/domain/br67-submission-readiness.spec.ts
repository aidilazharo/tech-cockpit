import { describe, it, expect } from 'vitest';
import { submissionReadiness } from './br67-submission-readiness.js';

describe('BR-067 / COC-2737, COC-2739, COC-2740', () => {
  it('policy case 1', () => expect(submissionReadiness({"details":["name","name"],"cost":[]}, true, false)).toEqual({"sections":[{"section":"details","count":1},{"section":"cost","count":0}],"total":1,"canSubmit":false}));
  it('policy case 2', () => expect(submissionReadiness({"details":[],"cost":[]}, true, false)).toEqual({"sections":[{"section":"details","count":0},{"section":"cost","count":0}],"total":0,"canSubmit":true}));
  it('policy case 3', () => expect(submissionReadiness({}, false, false)).toEqual({"sections":[],"total":0,"canSubmit":false}));
  it('policy case 4', () => expect(submissionReadiness({}, true, true)).toEqual({"sections":[],"total":0,"canSubmit":false}));
});
