import { describe, it, expect } from 'vitest';
import { reportingAccess } from './br75-reporting-access.js';

describe('BR-075 / COC-2819, COC-2821, COC-2822', () => {
  it('policy case 1', () => expect(reportingAccess("read", "Published", true, true, true)).toEqual(true));
  it('policy case 2', () => expect(reportingAccess("read", "Draft", true, true, true)).toEqual(false));
  it('policy case 3', () => expect(reportingAccess("upload", "Published", true, true, true)).toEqual(false));
  it('policy case 4', () => expect(reportingAccess("edit-domain", "Draft", true, true, false)).toEqual(true));
  it('policy case 5', () => expect(reportingAccess("edit-domain", "Locked", true, true, false)).toEqual(false));
  it('policy case 6', () => expect(reportingAccess("edit-domain", "Draft", true, false, false)).toEqual(false));
  it('policy case 7', () => expect(reportingAccess("read", "Published", false, true, false)).toEqual(false));
});
