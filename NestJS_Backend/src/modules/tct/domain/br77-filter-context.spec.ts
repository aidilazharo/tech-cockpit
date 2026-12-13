import { describe, it, expect } from 'vitest';
import { reportingFilter } from './br77-filter-context.js';

describe('BR-077 / COC-2842, COC-2844, COC-2845', () => {
  it('policy case 1', () => expect(reportingFilter({"year":"2026","month":"12","function":"Technology"}, {"years":["2026"],"months":["12"],"functions":["Technology"]})).toEqual({"year":"2026","month":"12","function":"Technology"}));
  it('policy case 2', () => expect(reportingFilter({"year":"2026","month":"13","function":"Technology"}, {"years":["2026"],"months":["12"],"functions":["Technology"]})).toEqual(null));
  it('policy case 3', () => expect(reportingFilter({"year":"2026","month":"12","function":"x"}, {"years":["2026"],"months":["12"],"functions":["Technology"]})).toEqual(null));
});
